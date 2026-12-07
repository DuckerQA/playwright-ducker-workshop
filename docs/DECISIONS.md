# Design decisions

Why the suite is built the way it is. Each entry: the decision, why, and what it costs.

## 1. A test must prove it can fail

**Decision:** every seeded bug in `apps/ducker-shop/bugs.ts` names one spec (`caughtBy`). `npm run fault-injection` starts the shop with only that bug on and requires that spec to go red. A run that fails for another reason (setup, server crash, no tests) counts as broken, not caught.

**Why:** a green suite says nothing on its own. A test that stays green with the bug switched on is worse than no test, because it looks like coverage.

**Cost:** every new bug needs a spec that owns it, and fault injection takes about 12 minutes in CI for all bugs.

## 2. One owner spec per bug

**Decision:** `caughtBy` is a single spec, even when other specs would also catch the bug.

**Why:** with several owners, one of them can quietly stop catching the bug and the run stays green, because another still catches it. A single owner makes each spec answer for its own bugs.

**Cost:** overlap between specs isn't measured. That's on purpose: overlap is not a guarantee anyone relies on.

## 3. Pull requests check only the bugs their change can affect

**Decision:** on a PR, fault injection runs the bugs whose `caughtBy` spec changed. A change to `src/`, the app, setup, test data, config or the workflow can affect every spec, so it runs all bugs (`AFFECTS_ALL` in `scripts/fault-injection.ts`). Pushes to `main` and the scheduled run every 3 days always check all bugs.

**Why:** a PR that edits one spec gets feedback in minutes, not 12. The full run still catches anything the selection misses before it reaches users of the repo.

**Cost:** a PR can pass with a gap that the next `main` run reports. The list of shared paths has to be kept up to date by hand.

## 4. Assert the business outcome, not the message

**Decision:** tests check what the user ends up with: the order is in the account, the role changed after a reload, the data is gone from the API. A toast or a status code alone isn't enough.

**Why:** UI messages can lie. The seeded bug `cart-noop` shows "Added to cart" and stores nothing; a test that checks only the toast passes. Lab 04 is built around this.

**Cost:** tests are a bit longer, and often re-read the state through the API or a reload.

## 5. Flakiness is a failure

**Decision:** CI retries twice to collect a trace, but `failOnFlakyTests` fails a test that passed only on retry. Lint bans `waitForTimeout`, `networkidle`, `force: true`, `test.skip`/`fixme`/`only` and missing `await`, and `npm run lint:selftest` proves the rules still fire.

**Why:** a retry that hides a race turns a real bug into noise. Fifty green runs don't prove there is no race; they only show it's rare.

**Cost:** an unstable test blocks the merge until someone fixes its cause.

## 6. Every test owns its data

**Decision:** tests that create or count data get a fresh customer (`customer`, `newCustomerApi` fixtures), created through the admin API and deleted afterwards. Logged-in states come from the `setup` project (`playwright/.auth/<role>.json`), the admin through the real UI with TOTP.

**Why:** with `fullyParallel`, shared accounts make exact counts unreliable and tests depend on each other's order.

**Cost:** more API calls per test. Two Playwright runs on the same machine at once share the `.auth` files and log each other out, so run one at a time locally.

## 7. Time is controlled, not waited for

**Decision:** time-dependent screens use `page.clock`. The deals visual test calls `clock.install` and then `pauseAt`, before the page loads.

**Why:** `install` alone still lets time run, so the flash-sale promo appeared in some screenshots. Pausing makes the frame identical on every run.

**Cost:** the order of `pauseAt` and `goto` differs from the Playwright docs example; it was checked empirically (10/10 repeats).

## 8. Visual baselines and Playwright upgrades go together

**Decision:** visual baselines are generated only on Linux, in the same Docker image as CI. `@playwright/test` is pinned to the image tag, and Dependabot doesn't upgrade it. GitHub Actions are pinned to commit SHAs, which Dependabot keeps current.

**Why:** a different browser build or OS changes font rendering, and every screenshot fails. A tag on an action can be moved to other code; a SHA can't.

**Cost:** a Playwright upgrade is a manual step: bump the version and the image, regenerate the baselines, review them.

## 9. Mock only what can't be produced on cue

**Decision:** the real backend is used by default. Mocks are kept for states the shop can't produce on demand: a dropped connection (`route.abort`), a 503, map tiles.

**Why:** a mocked happy path tests the mock. A dropped connection is the one case a real request can't give you reliably.

**Cost:** tests depend on the shop running, which `webServer` in `playwright.config.ts` handles.
