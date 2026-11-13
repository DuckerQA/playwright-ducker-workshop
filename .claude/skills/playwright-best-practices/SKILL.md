---
name: playwright-best-practices
description: DuckerQA house standard for Playwright + TypeScript code - locators, assertions, fixtures/POM, auth, network, a11y, visual, CI, plus a catalog of known-wrong claims. Use when writing, reviewing, generating or healing tests in this repo (tests/**, src/**), and when checking whether a technical statement about Playwright is correct.
---

# Playwright best practices (DuckerQA standard)

Baseline: **Playwright 1.65** (Nov 2026). The installed types are the source of truth for API facts:
`node_modules/playwright-core/types/types.d.ts` (Page, Locator, BrowserContext, APIRequestContext...)
and `node_modules/playwright/types/test.d.ts` (test, expect, fixtures, config).
They carry the full JSDoc from playwright.dev, so grep them before trusting memory.

## How to verify a claim

1. Grep the type files above for the method/option and read its JSDoc.
2. If behaviour (not signature) is in question, fetch the matching page on https://playwright.dev/docs/ (pages are listed below).
3. Code must pass `npm run typecheck && npm run lint`.
4. Never "fix" a claim from memory alone. If you cannot verify it, say so.

## Rules

### Locators - https://playwright.dev/docs/locators, /best-practices

- Priority: `getByRole` > `getByLabel` / `getByPlaceholder` / `getByText` > `getByTestId` > CSS > XPath (last resort, never positional).
- Locators are lazy and re-resolved on every action and every `expect` retry. This is true for `page.locator('css')` as well. Nothing is "evaluated once".
- Strict mode: an action on a locator matching >1 element throws. Narrow with `filter({ hasText | has })`, chaining, or role `name`. `nth()`/`first()` only with a stated reason.
- Page-level action shortcuts (`page.click(selector)`, `page.fill`, `page.type`, `page.check`, `page.hover`...) are discouraged. Use `page.locator(...)/getBy*().click()`.
- `ElementHandle` (`page.$`, `page.$$`) and `waitForSelector` are discouraged. Use locators + web-first assertions.

### Assertions - https://playwright.dev/docs/test-assertions

- Web-first (auto-retrying) assertions on locators: `await expect(locator).toBeVisible()`, `toHaveText`, `toHaveAttribute`, `toHaveCount`...
- `expect(await locator.isVisible()).toBe(true)` and `expect(await locator.getAttribute(x)).toBe(y)` do not retry. They are the flaky version.
- Every async `expect` must be awaited. A missing `await` = assertion that never fails.
- `expect.poll(fn)` for non-DOM state (API, storage). `expect(fn).toPass()` for retrying a block.
- `expect.soft` collects failures and the test still fails at the end. No need to assert on `test.info().errors` yourself.
- A test must be able to fail: assert a business outcome, not just "something is visible".

### Waiting

- No `waitForTimeout` in real tests. No `networkidle` (docs: discouraged, "don't use this method for testing").
- Wait for a specific signal instead: a web-first assertion, `page.waitForResponse(predicate)` started **before** the triggering action, or `expect.poll`.
- `force: true` skips actionability checks and hides real bugs.

### Fixtures, POM, structure - /test-fixtures, /pom

- Prefer fixtures (`test.extend`) that inject page objects / API clients over manual `new LoginPage(page)` and over loose helper functions.
- Fixture scope: test-scoped by default. Worker-scoped fixtures go in the **second** type parameter: `base.extend<TestFixtures, WorkerFixtures>`, and need `{ scope: 'worker' }`. Worker fixtures cannot depend on `page` (test-scoped).
- `mergeTests` / `mergeExpects` to compose fixture sets.
- House convention: page objects expose capabilities (actions + locators). Assertions live in tests or in custom matchers (`expect.extend`). Components receive a `Locator` root, not a `Page`.

### Auth - https://playwright.dev/docs/auth

- Setup project + `dependencies` + `storageState` file per role. Path convention: `playwright/.auth/<role>.json`, gitignored.
- The `request` **fixture** is its own isolated `APIRequestContext`: it does **not** share cookies with `page`. `page.request` / `context.request` **do** share the browser context's cookie jar.
- `request.newContext()` (from `@playwright/test`'s `request` / `playwright.request`) needs `baseURL` to use relative URLs. It does not inherit the config's `use.baseURL` automatically.
- Tracing in setup can leak credentials into traces. Keep secrets out of traces/reports.

### Network - https://playwright.dev/docs/mock, /network

- `page.route` / `context.route` with `route.fulfill`, `route.continue`, `route.fallback`, `route.fetch` (then modify), `route.abort(errorCode)`. `times` option to limit.
- `routeFromHAR` for record/replay. `routeWebSocket` for WS (1.48+).
- Register routes **before** the navigation/action that triggers the request.

### Accessibility - https://playwright.dev/docs/accessibility-testing

- Use the official `@axe-core/playwright`: `new AxeBuilder({ page }).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze()` then `expect(results.violations).toEqual([])`. Not `axe-playwright`/`checkA11y`.
- `toMatchAriaSnapshot` for structural a11y regressions. `locator.ariaSnapshot()`.
- Automated scans catch only part of WCAG. Say so when relevant.
- WCAG references must be exact (WCAG 2.2): 2.1.1 Keyboard, 2.1.2 No Keyboard Trap (user must be able to move focus _away_: a modal's focus containment does not violate it as long as Esc/close works), 2.4.3 Focus Order (focus return after closing a dialog belongs here), 2.4.7 Focus Visible, 2.4.11 Focus Not Obscured (Minimum), 1.4.3 Contrast (Minimum) 4.5:1 / 3:1 large, 1.4.6 Contrast (Enhanced) 7:1, 1.4.11 Non-text Contrast 3:1, 1.4.1 Use of Color, 1.1.1 Non-text Content, 3.2.2 On Input, 3.3.1 Error Identification.

### Visual - https://playwright.dev/docs/test-snapshots, /docker

- Generate and compare baselines in the official image pinned to the installed version: `mcr.microsoft.com/playwright:v1.65.0-noble`.
- `toHaveScreenshot` options: `maxDiffPixels`, `maxDiffPixelRatio`, `threshold` (per-pixel color tolerance, default `0.2`). `maxDiffPixelRatio: 0` is not "zero tolerance" while `threshold` is still 0.2.
- `mask`, `animations: 'disabled'`, `caret: 'hide'`, `stylePath` to stabilise. Snapshot path follows `snapshotPathTemplate`.
- `docker compose` (v2), not `docker-compose`.

### Config, CI - /test-configuration, /ci-intro, /test-sharding, /test-retries

- `forbidOnly: !!process.env.CI`, `retries: process.env.CI ? 2 : 0`, `trace: 'on-first-retry'`, `baseURL` from env.
- Sharding: `--shard=i/n` + `blob` reporter + `npx playwright merge-reports`. Workers parallelise **test files** (and tests with `fullyParallel`), not loop iterations as such.
- Tags: `test('title', { tag: '@smoke' }, ...)`, select with `--grep`. Annotations: `test.fixme`, `test.slow`, `test.info().annotations`.
- GitHub Actions: current major versions (verified 2026-11-09: `checkout@v7`, `setup-node@v7`, `upload-artifact@v7`, `download-artifact@v8`, `cache@v6`, `gitleaks/gitleaks-action@v3`). Re-check releases before writing new ones, Node LTS.
- Don't cache `~/.cache/ms-playwright` (docs: restore time ≈ download time). Cache npm via `setup-node` `cache: 'npm'`.
- Docker in CI/compose: `ipc: host` (Chromium) and `init: true`.
- Lint: `eslint-plugin-playwright` + `@typescript-eslint/no-floating-promises`. Playwright strips types without checking. Run `tsc --noEmit`.

### Typing

- `response.json()` returns `Promise<any>`. It is not type-checked. Validate with a schema (Zod) or cast deliberately.

## Known-wrong claims (do not repeat, fix when found)

- "The `request` fixture shares the browser context." Wrong (see Auth).
- "CSS locators are evaluated once, no retry." Wrong (see Locators).
- "`scrollIntoViewIfNeeded` fixes a click intercepted by an overlay." Wrong. The overlay still receives the click.
- "Each data-driven iteration runs in its own worker." Wrong. Generated tests are distributed across workers like any other tests.
- "Focus return is WCAG 3.2.2." Wrong. It falls under 2.4.3.
- "`maxDiffPixelRatio: 0` = pixel-perfect." Incomplete (see Visual).
- "Playwright throws `ElementClickInterceptedError`." That is Selenium. Playwright retries and logs `<el> intercepts pointer events`, then times out.
- "`postDataJSON()` throws for form submissions." Wrong. It parses `application/x-www-form-urlencoded` and JSON. It throws for multipart/plain text.
- "`context.setOffline(true)` then `page.reload()` shows the offline UI." The reload throws `net::ERR_INTERNET_DISCONNECTED`. Go offline after load and trigger an in-app request.
- "`npx playwright test \"checkout flow\"` runs that test." Positional args filter **file paths**. Use `-g` for titles.
- "`isMobile` turns clicks into taps." It only honours the meta viewport and enables touch events. Use `hasTouch` + `locator.tap()`.
- "A hard refresh does not bypass the Service Worker." It does, for one load. The SW stays registered.
- "`visibility: hidden` elements can steal focus." They cannot receive focus.
- "CTRF marks flaky tests with `status: 'flaky'`." Status is passed/failed/skipped/pending/other. Flakiness is a boolean `flaky` field.
- "Workers = one per data-driven iteration" / "`request` fixture logs the page in". See above.
- Class fields like `readonly x = this.page.getByTestId(...)` with `constructor(private page: Page)` crash: field initializers run before parameter properties are assigned. Declare fields, assign in the constructor (or use getters).
- `.gitignore` has no inline comments: `auth/*.json  # comment` matches nothing.
- `locator.all()` does not wait. Assert `not.toHaveCount(0)` first or a loop over zero elements passes silently.
- axe-core does not check: CSS background images, focus visibility (2.4.7), disabled controls' contrast (exempt by WCAG).
- WCAG large text is 18pt (~24px) / 14pt bold (~18.66px), not 18px / 14px.
- Playwright's WebKit is a recent WebKit build, not your users' Safari version.
- Chrome DevTools "Disable JavaScript" lasts while DevTools is open, not until the tab closes.
- `response.json()` after the page navigated away throws ("Response body is not available..."). Capture the body with `route.fetch()` inside `page.route()`, or read it before the navigation.
- `ws.waitForEvent('framereceived')` after `goto()` misses frames the server sends on connect. Attach `page.on('websocket', ws => ws.on('framereceived', ...))` before navigating.
- Observed in 1.65 (workshop, Chromium, `javaScriptEnabled: false`): `<noscript>` content is rendered (it is in `innerText`) but `getByText` does not match it. Prefer a plain HTML fallback that JS removes; it is also more robust for users.
- `locator.fill()` / `pressSequentially()` focus the element first. To test that focus stays put (focus thieves), assert `toBeFocused()` and type with `page.keyboard`.
- `test.use({ trace })` (and other worker options) inside `test.describe()` throws "forces a new worker". Put it at the top of the file or in the config.
- Observed in 1.65 (workshop, Chromium): `request.postData()` of a `navigator.sendBeacon` request with a Blob body is `null`, so `postDataJSON()` cannot check it. Send analytics with `fetch(url, { keepalive: true, body })` or assert on the server.

## Workshop conventions

- Synced from the DuckerQA blog repo (`.claude/skills/playwright-best-practices/`). Update both when the standard changes.
- Repo specifics (aliases, fixtures, seeded bugs, fault injection) are in `CLAUDE.md`.
