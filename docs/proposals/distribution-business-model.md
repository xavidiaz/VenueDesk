# VenueDesk: distribution and business model

**Status:** for review, Monday 21 December 2026. Author: Javier. Reviewer: Mikael.
**Asks for:** a yes, a no or a change on the eight decisions in section 6, by Wednesday 23 December.
**Not covered:** API details, UI design and prices. The owner rules on prices (OR-22, D110).

## In short

- **Business model:** the software stays free. A venue pays for a hosted obop instance with VenueDesk, at obop's hosting prices.
- **Now:** a landing page and a free demo that anyone can open. The demo asks visitors to join a waitlist. No sign-up or payment until obop's hosting is ready.
- **The demo runs in the visitor's browser:** obop compiled to WebAssembly, with its SQLite backend. We serve static files only, so visitors cost us almost nothing.
- **First step:** a one-to-two-day spike to see whether obop's command layer builds for the browser.

## 1. Problem

VenueDesk is a demo today. It is one shared instance on my home server, and most of its data lives in memory. Everyone who opens it sees the same bookings. So a venue cannot sign up, get its own data, or come back to it tomorrow.

We have no answer yet to "how does a venue start using VenueDesk, and who pays for what?" That blocks the next decisions: what the landing page says, whether we need a login or a waitlist, and where each venue's data lives.

## 2. Goals

1. **People:** a venue's booker goes from the first visit to a working VenueDesk with their own data in a few minutes, without our help.
2. **AI agents:** once the venue has its instance, its assistant (for example Claude) connects through MCP and can do every booking and event action. Paying and accepting the terms stay a person's step.
3. **Reuse obop:** no second hosting system, no new framework, and a low running cost for each venue.
4. **Learn first:** find out if real venues want this before we build anything for payment. No real venue has tried it yet (`docs/spec/venue-bookings.md`).

## 3. What already exists

- **The software is free.** obop is Apache-2.0 and anyone can self-host it (OR-1, OR-2). So VenueDesk features can never be held back behind a payment.
- **The venue packages ship today.** `venue_bookings` and `events` are bundled in every obop binary. An admin installs them with one click in Customize → Modules.
- **obop already has one-click hosting code.** Its control plane handles sign-up and creates one instance for each customer: its own service, its own PostgreSQL database, and the first admin account. The hosting provider sits behind one interface (the `Provisioner` trait). Today it has two implementations: a local process and one provider. With Stripe set up, the customer pays before the instance is created (D110, proposed on 19 December).
- **Hosting is planned, not offered.** There are two proposals. The first is dedicated servers from 29 EUR a month (OR-22, ratified). The second is three AI plans at 19, 49 and 129 EUR a month (D110, not ruled). The hosted beta is not live, and obop.dev is paused (OR-40).
- **A free sandbox with sample data is planned** for the public beta, 0.5 (OR-20).
- **Each instance already supports agents.** It is its own sign-in server for MCP, so a venue's Claude connects without a pasted token (D64).
- **Rule: obop's core stays generic.** The core repository holds no customer, industry or brand names (`docs/HANDOFF.md`). So the VenueDesk brand, landing page and frontend live in a VenueDesk repository, while the packages stay in obop.

## 4. Approach

### 4.1 Business model

**A venue pays for hosting, not for features.** obop's software is always free (OR-2), so every VenueDesk feature is free too. What a venue pays for is a hosted instance: its own obop with the venue packages installed and the VenueDesk frontend.

**Why a venue would pay.** The browser version is only a demo. A hosted instance gives what the demo can't:

- **Several staff on the same data.** A venue has more than one booker.
- **An AI assistant.** MCP needs a server, so agents work only on a hosted instance.
- **Access from any device,** with backups.

**Price:** obop's planned hosting prices (OR-22, D110). The owner rules on them. VenueDesk has no price list of its own.

**Why this approach:** it reuses obop's sign-up, provisioning and billing code. There is one set of terms and one price list, and it fits the one-click direction of D110.

**Depends on:** obop's hosting being ready (billing, terms, privacy notice), and two small generic changes (section 5).

**Free option in the MVP: the demo only.** The browser demo with sample data costs us almost nothing. To use VenueDesk for real, a venue pays for hosting or self-hosts.

**After the MVP: a free trial of hosting?** Most digital products have a free option. Ours would be a hosted obop instance with VenueDesk for a limited time. It needs a host for the trial instances (one per trial user while the trial runs) and abuse controls. Whether and when is decision 2 in section 6. Self-hosting stays free either way.

### 4.2 How venues reach VenueDesk

**Landing page with the demo and a waitlist now, sign-up later.** Anyone can open the demo from the landing page, with no e-mail. While they try it, the demo asks if they want to join the waitlist. The waitlist collects interested venues and gives us people to talk to. Sign-up opens when obop's hosting can take real customers. Until then we can't take money or real data: there are no terms, privacy notice, processing agreement or VAT handling, and no e-mail check or password reset (D110 O4 to O6).

- **How:** one obop instance with the Website package serves the landing page and receives the waitlist form, and each entry is a form submission with a consent box. This needs no new tool, and we test obop on ourselves.
- **What the form asks:** e-mail, venue name, and how the venue books performers today. The answers make a short list of venues to interview.
- **A "Try it" button on the landing page:** it opens the browser demo (section 5) at once. The visitor gets a real VenueDesk of their own.
- **The waitlist question in the demo:** after the visitor has tried a few things, for example after their first booking, a small panel asks "Want to hear when VenueDesk opens? Join the waitlist." It's easy to close, and it doesn't come back once closed. The form is sent to our obop instance, because the demo itself has no server.

### 4.3 From the landing page into the app

The product is still in development, so the only way in is the demo:

1. The visitor opens the landing page and clicks **Try it**.
2. They get their own demo (section 5.1) and choose sample data or empty. There is no e-mail, no password, no plan and no payment.
3. They switch between the four test accounts to try each role.
4. While they try it, the demo asks if they want to join the waitlist. Saying no doesn't limit the demo.

Sign-up, plans and payment come later, when obop's hosting can take real customers (section 4.2).

## 5. Hosting decisions

**Now: everything runs in the visitor's browser.** obop's backend and the VenueDesk frontend both run on the visitor's own computer. The data is saved in the browser's storage. We host only static files, so each visitor costs us almost nothing, however many come.

| Phase | Where it runs | Data |
|---|---|---|
| **Now** | The visitor's browser: obop compiled to WebAssembly, plus the VenueDesk frontend. We serve static files only. | In the browser's storage, on that one device. Sample data or the visitor's own test data. |
| **Later, when sign-up opens** | obop's control plane on any hosting provider: one instance per venue (section 4.1). A dedicated server for a large venue (OR-22). | Real venue data on a server, with backups |

**Any hosting provider.** VenueDesk is tied to no provider. The demo is static files, which any web server or CDN can serve. A self-hoster runs obop's public container image (OR-24) on any server that runs containers. For one-click hosting, each new provider needs its own implementation of the `Provisioner` trait.

**For the later phase, two small generic changes in obop** (issues to draft when sign-up gets close; no venue names in core):

1. **Packages at setup:** the control plane can install a list of packages when it creates an instance. Today it creates the database, the admin and the service, but installs no packages.
2. **The frontend's address:** each instance lets the shared VenueDesk frontend call its API (the allowed-origins setting, D68). The setting has not been tried in a real browser yet.

The waitlist still needs a small server, because the e-mail addresses must reach us. It runs on our obop instance with the Website package (section 4.2).

### 5.1 New capability in obop: run in the browser

**Problem:** a demo that only fakes obop in the browser would have to be rebuilt later, and a real obop on a server for each visitor costs us memory and money for every visitor. So obop itself should run in the browser.

**What the repository shows today (21 December):**

- **The command layer has no server code of its own.** `obop-types`, `obop-values`, `obop-pkg`, `obop-masking` and `obop-commands` don't depend directly on tokio, axum, PostgreSQL or SQLite.
- **Storage is the main blocker.** `obop-commands` depends on `obop-storage`, and `obop-storage` always links PostgreSQL, SQLite, tokio and TLS. They can't be switched off today.
- **SQLite can run in the browser.** obop uses rusqlite 0.41. For the `wasm32-unknown-unknown` target, rusqlite uses the `sqlite-wasm-rs` crate, a feature that is on by default (rusqlite README, v0.41.1). So obop's own SQLite backend can be the demo's database. PostgreSQL can't, because it needs network sockets.
- **More to check:** `obop-auth` uses `ring` for cryptography, and `obop-commands` also uses `obop-blob-gdrive`, `obop-keys` and `obop-media`. Whether each of these builds for WebAssembly is not checked yet.
- **The HTTP server and MCP don't belong in the browser.** The frontend calls obop's command layer directly in the page, not over HTTP.

**Design:**

1. **Leave PostgreSQL out of the browser build (required):** put PostgreSQL (and tokio and TLS, if only PostgreSQL needs them) behind a cargo feature in `obop-storage`. The browser build leaves it out, and the server build keeps everything. It's required because a browser can't open the network sockets PostgreSQL needs.
2. **SQLite in the browser:** the demo uses obop's own SQLite backend, the same code a self-hoster can run. The data has to stay between visits. How `sqlite-wasm-rs` keeps a database in the browser's storage is to check in its docs (docs.rs/sqlite-wasm-rs). If it can't, a fallback works: rusqlite's `serialize` feature turns the whole database into bytes, which the page saves to IndexedDB after each change and loads at the next visit.
3. **A WebAssembly package:** a thin crate builds the command layer for `wasm32` and gives the frontend one function: run this command as this account.
4. **First run:** the visitor chooses "Start with sample data" or "Start empty". Sample data is a seed SQLite database that ships with the page. **Reset** deletes the browser's database and starts again.
5. **Switch roles like accounts in Gmail:** every demo has four test accounts, and a menu by the account icon switches between them with one click. Nobody types a password. This lets a visitor see the same booking as a manager, a booker and a viewer.

   | Account | Can do | obop groups |
   |---|---|---|
   | admin | Everything | the admin group |
   | manager | Stages and events, plus everything a booker can do | `venue_bookings.manager`, `venue_bookings.booker`, `events.manager`, `events.door` |
   | booker | Bookings | `venue_bookings.booker` (and `events.door`, to see events) |
   | viewer | Read only | needs a new group, see below |

   - **The gap:** `venue_bookings` has no read-only role. People holding the booker group can both read and change bookings. A viewer needs a new `venue_bookings.viewer` group as the read group. A booker and a manager would then hold it too, because obop's groups are flat. This is a small, generic package change in obop.
   - **Demo only:** the shared password `passwordpass` and the one-click switch exist only in the demo. A real venue's instance has real accounts and its own passwords.

**The visitor sees:** "Your demo runs in this browser and is saved only here. Clearing the browser's data deletes it. Don't enter real personal data."

**What we give up:**

- **Agents can't reach it.** A chat client connects to obop through MCP on a server, and a browser tab has no address it can reach. Agents test with a server instance until sign-up opens. This goes against "agentic first" (OR-4) for the demo only.
- **One device only.** The data stays in one browser. It doesn't follow the visitor to another device.
- **Server-only features are off:** outbound e-mail, connectors and file storage on Google Drive.

**First step, a spike:** put PostgreSQL behind a feature in `obop-storage` and try to build `obop-commands` for `wasm32-unknown-unknown`. The build errors list the real work, and from them we estimate the effort. One to two days.

## 6. Decisions asked

1. **Business model:** a venue pays for a hosted instance, not for features, at obop's hosting prices (section 4.1).
2. **Free option:** the demo only in the MVP. Is a free trial of hosting wanted after the MVP? (section 4.1)
3. **Entry:** landing page with the demo now, open to anyone. The demo asks visitors to join the waitlist. Sign-up when obop's hosting is ready.
4. **Waitlist:** built with obop's Website package on our own instance.
5. **Demo hosting:** everything runs in the visitor's browser, and we serve static files only (section 5).
6. **New obop capability:** obop's command layer builds for WebAssembly, with SQLite in the browser and PostgreSQL left out (section 5.1). This changes obop's architecture, so the owner rules. Is a one-to-two-day spike approved first?
7. **Later hosting:** obop's control plane on any hosting provider, with one instance per venue, when sign-up opens.
8. **Repository:** the brand, landing page and frontend live in a VenueDesk repository. The WebAssembly build, the PostgreSQL feature and the viewer group go to obop, with no venue names in core.

## 7. Open questions and risks

- **Effort:** the browser build may need more than the storage changes (`ring`, the file and key crates). The spike answers this before we commit.
- **Size and speed:** the WebAssembly file must be small enough for the page to load fast. We measure it in the spike.
- **Demand:** will venues pay? We don't know yet. I'll interview three to five venues from the waitlist.
- **Legal (owner and counsel):** terms, privacy notice, processing agreement, VAT and who the seller is (OR-22, D110 O4 and O5). These block paid sign-up, not the waitlist or the browser demo. The waitlist still needs a short privacy notice, because it stores e-mail addresses.
- **Agents:** the browser demo has no MCP. MCP sign-in on a server has not been tested against the real Claude apps either (`docs/ISSUES.md` E1).
- **Lost data:** a visitor who clears the browser loses their demo. The notice says so.

## 8. Next steps

| When | What |
|---|---|
| Wednesday 23 Dec | Mikael reviews this plan. |
| After a yes | Spike: a PostgreSQL feature in `obop-storage` and a `wasm32` build of `obop-commands`. Report the errors and an estimate. |
| After the spike | Build SQLite in the browser and the WebAssembly package, then connect the VenueDesk frontend to it. |
| After a yes | Build the landing page and waitlist on an obop instance. |
| After a yes | Draft an obop issue for a read-only `venue_bookings.viewer` group, and show it before creating it. |
| After a yes | Build the role switcher in the VenueDesk frontend, with the four demo accounts. |

Friday 25 December is Christmas Day, so we should agree on a new date for the demo.

*Sources: the obop repository on 21 December 2026 (`docs/DECISIONS.md` OR-1, OR-2, OR-4, OR-20, OR-22, OR-40 and D110; `docs/spec/hosted-ai.md`; `docs/spec/venue-bookings.md`; `docs/DEPLOY.md`; `docs/HANDOFF.md`; the `Cargo.toml` files of the kernel crates), and the notes of the weekly meeting on 21 December.*
