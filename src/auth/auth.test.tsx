// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AuthProvider, useAuth } from "./AuthContext.tsx";
import LoginScreen from "./LoginScreen.tsx";

function TestApp({ withLogout = false }: { withLogout?: boolean }) {
  const { needsLogin, username, logout } = useAuth();
  if (needsLogin === null) return <div>loading</div>;
  if (needsLogin) return <LoginScreen />;
  return (
    <div>
      <span>app loaded</span>
      {username && <span>user: {username}</span>}
      {withLogout && username && (
        <button onClick={logout}>Sign out</button>
      )}
    </div>
  );
}

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn());
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function mockFetch() {
  return globalThis.fetch as unknown as { mockResolvedValueOnce: (v: unknown) => void; mockImplementationOnce: (fn: () => unknown) => void; mock: { calls: unknown[][] } };
}

describe("auth flow", () => {
  it("shows login screen when probe returns 401", async () => {
    mockFetch().mockResolvedValueOnce({ status: 401 });
    render(<AuthProvider><TestApp /></AuthProvider>);
    expect(screen.getByText("loading")).toBeDefined();
    await waitFor(() => {
      expect(screen.getByText("Sign in to continue")).toBeDefined();
    });
  });

  it("shows the app when probe succeeds (production / dev-auth)", async () => {
    mockFetch().mockResolvedValueOnce({
      status: 200,
      ok: true,
      json: () => Promise.resolve([]),
    });
    render(<AuthProvider><TestApp /></AuthProvider>);
    await waitFor(() => {
      expect(screen.getByText("app loaded")).toBeDefined();
    });
  });

  it("logs in with valid credentials", async () => {
    const user = userEvent.setup();
    mockFetch().mockResolvedValueOnce({ status: 401 });
    render(<AuthProvider><TestApp /></AuthProvider>);
    await waitFor(() => {
      expect(screen.getByText("Sign in to continue")).toBeDefined();
    });

    mockFetch().mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: () => Promise.resolve({ token: "test-token-123" }),
    });
    await user.type(screen.getByLabelText("Username"), "admin");
    await user.type(screen.getByLabelText("Password"), "secretpass");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    await waitFor(() => {
      expect(screen.getByText("app loaded")).toBeDefined();
    });

    const loginCall = mockFetch().mock.calls[1] as [string, { body: string }];
    expect(loginCall[0]).toContain("/api/auth/login");
    expect(JSON.parse(loginCall[1].body)).toEqual({
      username: "admin",
      password: "secretpass",
    });
  });

  it("shows error on wrong password", async () => {
    const user = userEvent.setup();
    mockFetch().mockResolvedValueOnce({ status: 401 });
    render(<AuthProvider><TestApp /></AuthProvider>);
    await waitFor(() => {
      expect(screen.getByText("Sign in to continue")).toBeDefined();
    });

    mockFetch().mockResolvedValueOnce({
      ok: false,
      status: 401,
      json: () => Promise.resolve({ error: "Invalid credentials" }),
    });
    await user.type(screen.getByLabelText("Username"), "admin");
    await user.type(screen.getByLabelText("Password"), "wrong");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    await waitFor(() => {
      expect(screen.getByText("Invalid credentials")).toBeDefined();
    });
    expect(screen.getByText("Sign in to continue")).toBeDefined();
  });

  it("returns to login screen after sign out", async () => {
    const user = userEvent.setup();
    mockFetch().mockResolvedValueOnce({ status: 401 });
    render(<AuthProvider><TestApp withLogout /></AuthProvider>);
    await waitFor(() => {
      expect(screen.getByText("Sign in to continue")).toBeDefined();
    });

    mockFetch().mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: () => Promise.resolve({ token: "tok" }),
    });
    await user.type(screen.getByLabelText("Username"), "booker");
    await user.type(screen.getByLabelText("Password"), "pass");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    await waitFor(() => {
      expect(screen.getByText("app loaded")).toBeDefined();
    });
    expect(screen.getByText("user: booker")).toBeDefined();

    // After sign out, probe fires again → 401 → login screen
    mockFetch().mockResolvedValueOnce({ status: 401 });
    await user.click(screen.getByRole("button", { name: "Sign out" }));

    await waitFor(() => {
      expect(screen.getByText("Sign in to continue")).toBeDefined();
    });
  });
});

describe("LoginScreen", () => {
  it("renders username and password fields", async () => {
    mockFetch().mockResolvedValueOnce({ status: 401 });
    render(<AuthProvider><TestApp /></AuthProvider>);
    await waitFor(() => {
      expect(screen.getByLabelText("Username")).toBeDefined();
      expect(screen.getByLabelText("Password")).toBeDefined();
      expect(screen.getByRole("button", { name: "Sign in" })).toBeDefined();
    });
  });

  it("disables submit button while loading", async () => {
    const user = userEvent.setup();
    mockFetch().mockResolvedValueOnce({ status: 401 });
    render(<AuthProvider><TestApp /></AuthProvider>);
    await waitFor(() => {
      expect(screen.getByLabelText("Username")).toBeDefined();
    });

    mockFetch().mockImplementationOnce(() => new Promise(() => { }));
    await user.type(screen.getByLabelText("Username"), "admin");
    await user.type(screen.getByLabelText("Password"), "pass");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    // While loading, the button shows a spinner instead of text — query by type=submit
    const submitBtn = screen.getByRole("button");
    expect(submitBtn.hasAttribute("disabled")).toBe(true);
  });
});
