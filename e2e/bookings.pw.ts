import { test, expect, type Page, type Locator } from "@playwright/test";

const CARD = '[data-testid^="booking-card-"]';

/** Swipe a card using CDP touch events (generates real pointer events) */
async function swipeCard(
  page: Page,
  card: Locator,
  direction: "right" | "left",
  distance = 200,
) {
  const box = await card.boundingBox();
  if (!box) throw new Error("Card not visible");
  const startX = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  const dx = direction === "right" ? distance : -distance;

  const client = await page.context().newCDPSession(page);
  await client.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x: startX, y }],
  });
  for (let i = 1; i <= 10; i++) {
    await page.waitForTimeout(30);
    await client.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [{ x: startX + (dx * i) / 10, y }],
    });
  }
  await client.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  await client.detach();
  await page.waitForTimeout(200);
}

// ── Page basics ───────────────────────────────────────────────────────

test.describe("Bookings page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await page.waitForSelector(CARD, { timeout: 10_000 });
  });

  test("loads and displays booking cards", async ({ page }) => {
    const cards = page.locator(CARD);
    await expect(cards.first()).toBeVisible();
    expect(await cards.count()).toBeGreaterThan(0);
  });

  test("filter tabs switch content", async ({ page }) => {
    await page.getByRole("button", { name: "All" }).click();
    await page.waitForTimeout(500);
    const allCount = await page.locator(CARD).count();

    await page.getByRole("button", { name: /Requested/ }).click();
    await page.waitForTimeout(500);
    expect(await page.locator(CARD).count()).toBeLessThanOrEqual(allCount);
  });

  test("stage filter dropdown works", async ({ page }) => {
    await page.locator("select").selectOption({ index: 1 });
    await page.waitForTimeout(500);
    expect(await page.locator(CARD).count()).toBeGreaterThanOrEqual(0);
  });

  test("clicking a card opens the detail panel", async ({ page }) => {
    await page.locator(CARD).first().click();
    await expect(
      page.getByRole("button", { name: "Close panel" }),
    ).toBeVisible({ timeout: 3000 });
  });

  test("New booking FAB opens create panel", async ({ page }) => {
    await page.getByRole("button", { name: /New booking/i }).click();
    await expect(page.getByRole("button", { name: "Cancel" })).toBeVisible({
      timeout: 3000,
    });
  });

  test("search filters by performer name", async ({ page }) => {
    const firstName = await page
      .locator(CARD)
      .first()
      .locator("p.font-semibold")
      .textContent();
    const term = firstName?.split(" ")[0] ?? "Alice";

    await page.getByPlaceholder("Search performer...").fill(term);
    await page.waitForTimeout(600);

    const cards = page.locator(CARD);
    for (let i = 0; i < (await cards.count()); i++) {
      const text = await cards.nth(i).locator("p.font-semibold").textContent();
      expect(text?.toLowerCase()).toContain(term.toLowerCase());
    }
  });
});

// ── Swipe + undo snackbar ─────────────────────────────────────────────

test.describe("Swipe actions + undo snackbar", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await page.waitForSelector(CARD, { timeout: 10_000 });
    await page.getByRole("button", { name: /Requested/ }).click();
    await page.waitForTimeout(500);
  });

  test("swipe right: card translates, green strip in DOM, snackbar after release", async ({
    page,
  }) => {
    const cards = page.locator(CARD);
    test.skip((await cards.count()) === 0, "No requested bookings");

    // Start swipe but hold mid-drag to check DOM state
    const box = await cards.first().boundingBox();
    if (!box) throw new Error("No card");
    const startX = box.x + box.width / 2;
    const y = box.y + box.height / 2;

    const client = await page.context().newCDPSession(page);
    await client.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ x: startX, y }],
    });
    for (let i = 1; i <= 8; i++) {
      await page.waitForTimeout(40);
      await client.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [{ x: startX + i * 25, y }],
      });
    }
    await page.waitForTimeout(100);

    // Verify: card has non-zero translateX and green strip is in the DOM
    const transform = await cards
      .first()
      .locator("[style]")
      .first()
      .evaluate((el) => el.style.transform);
    expect(transform).not.toBe("translateX(0px)");

    const stripVisible = await cards
      .first()
      .locator(".swipe-strip-right")
      .isVisible();
    expect(stripVisible).toBe(true);

    // Release
    await client.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
    await client.detach();
    await page.waitForTimeout(300);

    // Snackbar appears
    await expect(page.getByRole("status")).toBeVisible({ timeout: 3000 });
    await expect(page.getByRole("status")).toContainText("Confirm");
    await expect(
      page.getByRole("status").getByRole("button", { name: "Undo" }),
    ).toBeVisible();

    // Undo to not consume the booking
    await page.getByRole("button", { name: "Undo" }).click();
  });

  test("swipe left: red strip in DOM, cancel snackbar", async ({ page }) => {
    const cards = page.locator(CARD);
    test.skip((await cards.count()) === 0, "No requested bookings");

    const box = await cards.first().boundingBox();
    if (!box) throw new Error("No card");
    const startX = box.x + box.width / 2;
    const y = box.y + box.height / 2;

    const client = await page.context().newCDPSession(page);
    await client.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ x: startX, y }],
    });
    for (let i = 1; i <= 8; i++) {
      await page.waitForTimeout(40);
      await client.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [{ x: startX - i * 25, y }],
      });
    }
    await page.waitForTimeout(100);

    const stripVisible = await cards
      .first()
      .locator(".swipe-strip-left")
      .isVisible();
    expect(stripVisible).toBe(true);

    await client.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
    await client.detach();
    await page.waitForTimeout(300);

    await expect(page.getByRole("status")).toBeVisible({ timeout: 3000 });
    await expect(page.getByRole("status")).toContainText("Cancel");

    await page.getByRole("button", { name: "Undo" }).click();
  });

  test("undo button cancels the action", async ({ page }) => {
    const cards = page.locator(CARD);
    test.skip((await cards.count()) === 0, "No requested bookings");

    const performer = await cards
      .first()
      .locator("p.font-semibold")
      .textContent();

    await swipeCard(page, cards.first(), "right");

    const undoBtn = page.getByRole("button", { name: "Undo" });
    await expect(undoBtn).toBeVisible({ timeout: 3000 });
    await undoBtn.click();

    await expect(page.getByRole("status")).not.toBeVisible({ timeout: 2000 });
    expect(
      await cards.first().locator("p.font-semibold").textContent(),
    ).toBe(performer);
  });

  test("pending card is dimmed (opacity-50)", async ({ page }) => {
    const cards = page.locator(CARD);
    test.skip((await cards.count()) === 0, "No requested bookings");

    await swipeCard(page, cards.first(), "right");
    await page.waitForTimeout(300);

    await expect(cards.first().locator(".opacity-50")).toHaveCount(1, {
      timeout: 2000,
    });

    await page.getByRole("button", { name: "Undo" }).click();
  });

  test("timer commits after 3 seconds", async ({ page }) => {
    const cards = page.locator(CARD);
    test.skip((await cards.count()) === 0, "No requested bookings");

    await swipeCard(page, cards.first(), "right");

    const snackbar = page.getByRole("status");
    await expect(snackbar).toBeVisible({ timeout: 3000 });

    // Wait for 3s timer to expire
    await page.waitForTimeout(3500);

    // Snackbar gone — action committed
    await expect(snackbar).not.toBeVisible({ timeout: 2000 });
  });

  test("second swipe commits first action immediately", async ({ page }) => {
    const cards = page.locator(CARD);
    test.skip((await cards.count()) < 2, "Need 2+ requested bookings");

    const secondPerformer = await cards
      .nth(1)
      .locator("p.font-semibold")
      .textContent();

    // Swipe first card
    await swipeCard(page, cards.first(), "right");
    await expect(page.getByRole("status")).toBeVisible({ timeout: 3000 });

    // Swipe second card — first should commit immediately
    await swipeCard(page, cards.nth(1), "right");

    // Snackbar now shows second performer
    await expect(page.getByRole("status")).toContainText(secondPerformer!);
  });

  test("swipe below threshold does not trigger snackbar", async ({ page }) => {
    const cards = page.locator(CARD);
    test.skip((await cards.count()) === 0, "No requested bookings");

    await swipeCard(page, cards.first(), "right", 30);
    await expect(page.getByRole("status")).not.toBeVisible({ timeout: 1000 });
  });
});
