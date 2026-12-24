# Handoff: every blog example as a working spec in the shop (2026-12-08)

## Goal (from the owner)

"Every code example in the blog articles must actually exist in the shop and WORK." Each Playwright example from the
30 DuckerQA posts gets a spec here that uses the same technique/API as the article (with selectors adapted to the shop).
Each spec must be able to fail, which means a seeded bug in `apps/ducker-shop/bugs.ts`: the clean run passes and the
run with `BUGS=<id>` fails. Pure Playwright demos get `@demo` instead, with the reason written down. Examples that can't
be reproduced against a web shop (DevTools UI, SSO, AWS, Git LFS) are marked N/A with a one-line reason and are never faked.

## Where things stand

Branch `fix/quality-gate-notes`. **Nothing is committed** (the owner commits; no Claude co-author line).

### Done and verified before the agents started (part of this branch)

- **Quality-gate fixes:**
  - race-condition: the route is held on a promise; the bug was caught 5/5.
  - The setup project has `trace: 'off'`.
  - orders.api: the oracle formula is removed.
  - seed: `toHaveText`.
  - sitemap: literal tables, one test per path.
  - products.api: a read-back after POST.
  - salary: `.refine` in `SalaryCase`.
- New logo and favicon: `public/logo.webp`, `favicon.ico` and `apple-touch-icon.png`, with `?v=2` links in `views/layout.ts`.
- After that: `npm run check` was green (252 tests) and fault injection caught 59/59 (card-shadow-lost runs on Linux only).

### Interrupted: 3 parallel agents hit the usage limit mid-work

They added about 38 new seeded bugs, under the `// <slug> examples` groups at the end of `bugs.ts` (around line 325).
They also changed app code, fixtures and page objects, and added some specs. `npx tsc --noEmit` passes. **Nothing has
been run as a whole.** The suite, fault injection, lint and prettier were NOT run on this state.

**Bugs registered in `bugs.ts` whose spec file does not exist yet:**

- tests/account/profile.spec.ts
- tests/auth/token-storage.spec.ts
- tests/auth/verify-session.spec.ts
- tests/cart/long-content.spec.ts
- tests/checkout/delivery-estimate.spec.ts
- tests/data-driven/salary-bands.spec.ts
- tests/debugging/network-log.spec.ts
- tests/geo/delivery.spec.ts
- tests/network/slow-api.spec.ts
- tests/progressive/markup.spec.ts
- tests/responsive/layout.spec.ts
- tests/visual/elements.visual.spec.ts

For the other `caughtBy` files that already exist, check that the spec really contains the test for the new bug. The
agents may have added only the app code and the bugs.ts entry.

New files, and whether they are wired in (check each one):

- `routes/lite.ts`, `routes/profile.ts`
- `public/lite.js`, `careers.js`, `loading-overlay.js`
- `src/pages/LitePage.ts`, `CareersPage.ts`, `ProfilePage.ts`
- `tests/a11y/use-of-color.spec.ts`, `tests/debugging/overlays.spec.ts`, `tests/flaky/animations.spec.ts`
- `tests/visual/screenshot.css`

Agent leftovers to delete: `.auth-a/`, `.auth-c/`, `test-results-a/`, `test-results-c/`.

### Re-checked in a later session (2026-12-08 evening, nothing changed in this repo)

- `npx tsc --noEmit`: still passes.
- All 12 spec files above: confirmed missing on disk. Bug id per file (from `bugs.ts`):

| Spec to write                            | Bug id                                       | Article                            |
| ---------------------------------------- | -------------------------------------------- | ---------------------------------- |
| tests/account/profile.spec.ts            | `profile-email-is-name`                      | stop-writing-helpers               |
| tests/auth/token-storage.spec.ts         | `token-dead-on-arrival`                      | advanced-authentication            |
| tests/auth/verify-session.spec.ts        | `me-ignores-expiry`                          | advanced-authentication            |
| tests/cart/long-content.spec.ts          | `cart-name-no-ellipsis`                      | document-design-mode               |
| tests/checkout/delivery-estimate.spec.ts | `delivery-estimate-stale`                    | folder-struture-automation-testing |
| tests/data-driven/salary-bands.spec.ts   | `salary-bands-drops-last`                    | data-driven-testing                |
| tests/debugging/network-log.spec.ts      | `deals-double-load`                          | ninja-debugging                    |
| tests/geo/delivery.spec.ts               | `geo-delivery-default`                       | simulating-geolocations            |
| tests/network/slow-api.spec.ts           | `deals-no-loading-state`                     | cross-browser-playwright           |
| tests/progressive/markup.spec.ts         | `register-placeholder-only`, `promo-heading` | progressive-enhancement            |
| tests/responsive/layout.spec.ts          | `hero-overflow`                              | css-xray-debug                     |
| tests/visual/elements.visual.spec.ts     | `logo-squashed` (visual, linux)              | visual-regression-playwright       |

- The other ~26 new bugs point to spec files that exist (or are new and untracked). Nobody has checked yet whether those
  specs actually contain a test for the new bug.
- Plan agreed with the owner: do **one model spec end to end first** (write, clean pass, `BUGS=<id>` fail on its own
  port, show the owner), then decide whether to do the rest serially or with parallel agents. Parallel agents hit the
  usage limit last time.
- Colima/CI image steps (fault injection for Linux-only bugs, visual baselines): do everything possible locally and
  leave the owner an exact list of commands for the rest.

## Gap list the agents worked from (coverage audit, 2026-12-08)

Check each item against the current article (posts were edited today, so line numbers drift) and the current shop state.

**A11y and visual**

- **3d-view-tool:** the three fixes are wait for a temporary overlay with `toBeHidden`, `addLocatorHandler` for a permanent one, and `route.abort` for a third-party script.
- **color-and-contrast:** `withRules` contrast scans plus attaching `results.incomplete`; AAA via axe `color-contrast-enhanced` with a bug.
- **emulate-vision-deficiencies:**
  - `withRules(['color-contrast','link-in-text-block'])`
  - a check that the error message's box height is > 1 (sr-only must fail)
  - vision.spec must assert something
  - a Linux-only `vision` project
- **missing-alt-text:** a locator plus `expect.poll` scan that accepts aria-label, labelledby, title and role=none.
- **tracking-keyboard-focus / visualizing-focus-order:**
  - register-form focus order with `tabKeyFor(browserName)` (Alt+Tab on macOS WebKit)
  - focus-visible checked on every element, with `not.toHaveCount(0)` before `.all()`
- **progressive-enhancement:** every input/textarea/select has a label with real text; no-JS navigation; one H1.
- **css-xray-debug:** a "no horizontal scroll" assertion (needs an overflow bug).
- **document-design-mode:** long title cut with an ellipsis; long name screenshot; the XSS test uses `<img onerror>` plus a dialog guard (compare with product/reviews.spec.ts).
- **visual-regression-playwright:** per-element thresholds, `stylePath`, `maxDiffPixels`. Baselines only come from the CI image (Linux).

**Auth and structure**

- **advanced-authentication:**
  - per-role UI login
  - a "verify session" setup that re-logs in only if the session is dead
  - a token in localStorage
  - `httpCredentials` with `new URL(BASE_URL).origin`
  - Fix the `article` field of login-no-error, login-ignores-next, role-escalation and editor-can-delete (they don't match this post).
- **securing-secrets-playwright:**
  - a self-healing fixture with `addLocatorHandler` for an expired session, including the "worker file newer than user.json" rule
  - annotations vs `::add-mask::`
  - `extraHTTPHeaders` in env
- **setting-up-env-playwright:** tsconfig without `baseUrl` and with `./` paths (check the repo's); husky, or N/A with a reason.
- **folder-struture:** `CheckoutPage.goto()` plus express shipping; a factory with `UserSchema.parse` and `randomUUID`; smoke/e2e projects.
- **modular-architecture:** a bug for the premium PDF (account/exports.spec.ts); `premiumPage` via storageState.
- **stop-writing-helpers:**
  - `toHaveUserRole` (data-role) and `toHaveEmailFormat` with retry (`baseExpect` plus `this.timeout`)
  - soft assertions
  - declined vs expired card
  - the editor doesn't see Delete (the row must be visible first)
- **data-driven-testing:** `mode: 'parallel'`, a `COUNTRY` filter, a faker seed from `crypto.randomInt`, a step per case, a `SalaryPage` fixture, a salary-bands API mock.
- **cross-browser-playwright:** device projects; a slow route. **skip vs fixme is BLOCKED** (see below).

**Network, flaky and debugging**

- **storage-service-workers-cache (top priority):** once a service worker controls the page, `page.route` stops seeing its requests.
- **mocking-api-playwright:**
  - `route.continue` with an injected header and a `TEST_TOKEN` guard
  - `fulfill({ response, status })`
  - a mocked 404
  - a spinner held on a promise
  - a GraphQL bug
- **flaky-tests-and-timeouts:**
  - `addStyleTag` to kill animations, and `@quarantine`
  - poll the order by the id from `waitForResponse`
  - a bug for poll-job
  - a deterministic toast (a job hold hook instead of the real 1.5-2.5 s timer)
- **law-of-assertions:**
  - `expect.configure`
  - a payload bug
  - a mocked 402
  - analytics via `page.on`
  - Fix the `article` field of order-idor, price-from-client and discount-ignored.
- **mastering-locators:** `getByPlaceholder`, `getByAltText`, `testIdAttribute`, XPath.
- **ninja-debugging:** `context.tracing` start/stop; request logging with `page.on('request')`; a `test.step` bug; a Zod-validated response.
- **optimizing-playwright-performance:** `waitUntil` variants; `request.storageState`; `route.abort` for assets; workers/maxFailures (config).
- **simulating-geolocations:** locale/timezone/delivery estimate with a literal `toHaveText`; `setGeolocation(null)`; granting permission later via `page.context()`.
- **network-debugging, chrome-recorder-panel:** mostly N/A (DevTools UI); check critical-path covers the recorder export.
- Fix the `article` field of sale-local-midnight and search-race if a better post fits.

## How to finish

1. Run `git diff` per area and review what the agents left. Finish or remove half-done changes. Don't leave a bug in bugs.ts without a spec that catches it.
2. Write the 12 missing specs (or delete the bug if the example turns out to be N/A).
3. Run each spec on its own port: `PORT=31xx npx playwright test <spec> --project=chromium`, clean and then with `BUGS=<id>`. The dev shop on :3000 is reused when `BUGS` isn't set, and it keeps state between runs (reviews, carts). Give every check run its own port or a fresh server.
4. `npm run test:catalog`, `npm run readme:bugs`, then `npm run check`, which must be green.
5. `npm run fault-injection`: every bug caught (Linux-only ones are checked in the CI image via Colima; the commands are in the owner's memory/README).
6. Generate visual baselines in the CI image and LOOK at them before committing. They changed because of the photos of all the ducks, the mobile menu, the map with buoys, the product perks, the logo and the footer.
7. Produce a final table for the owner: article -> example -> spec:line -> bug id (or N/A / @demo with the reason).

## Rules (the owner's)

- Follow `DuckerBlog/ducker-website-astro/.claude/skills/playwright-best-practices/SKILL.md`. The missing-await rule was corrected today.
- No "it is displayed" tests: visibility only when it IS the behaviour, or as a sync point.
- Literal expected values; no logic choosing the expectation; loops only over constant tables.
- No sleeps or `waitForTimeout`. Gate routes with promises. `count()` is never compared.
- Every test is proven: a seeded bug or a broken variant must make it fail.
- Held-out bench bugs never go into this repo or the blog, and are never named.

## Open decisions for the owner

- **skip vs fixme:** the cross-browser-playwright post recommends `test.fixme` with a ticket, while the shop's eslint bans fixme (`disallowFixme: true`, because AI healers "fix" red tests that way).
- **Commits:** the branch holds three things: the quality-gate fixes, the logo/favicon, and the article examples. Decide whether to split them.

## Blog side (separate repo, also uncommitted)

All 30 posts had their code fixed today. Every fix was proven by a run in tools/article-lab. The lab shows 0 errors,
`astro check` 0, there are no em dashes, and all posts render. Details and what was deliberately left are in
`ducker-website-astro/ARTICLE_CODE_ISSUES.md`, section "Status 2026-12-08".

The blog favicon is the sticker version (`public/static/favicons/`, `?v=4`).

## Status 2026-12-08 late evening: finished

- All 12 missing specs written. `slow-api` was not created: the held-route loading test already existed in `tests/mocking/fulfill.spec.ts`, so `deals-no-loading-state` points there (tagged `@cross`).
- 7 bugs that were not being caught got real tests: analytics-double-purchase, expired-card-generic, geo-unavailable-ignored, geo-denial-remembered, nav-requires-js, product-photo-mismatch, register-tabindex. `touch-hides-cart` needed a CSS specificity fix and a new `mobile-chrome` project (Pixel 7, `@mobile`).
- App fixes: on `/app` and `/careers`, the no-JS text moved to `<noscript>`. Before, `announce.js` restored it 150 ms after load and overwrote the JS status (a race that clean runs passed by luck).
- Gaps found by the audit and closed:
  - Faker seed via `randomInt`, as the article says.
  - `expect.configure`, plus `premiumPage`/`premiumAccountPage` in exports. The unused `premiumCustomer` was removed.
  - `test.step` in salary.
  - `resilientPage` demo: tests/auth/self-healing-session.spec.ts.
  - Manual tracing demo.
  - Alt scan with `expect.poll` (new bug `deal-photo-unnamed`).
  - Focus check on every element (new bug `nav-focus-hidden`).
- Verified:
  - `npm run check` green: 291 tests on macOS, plus the full suite in the CI image.
  - Fault injection 97/97: 95 local, plus card-shadow-lost and logo-squashed in the CI image.
  - Visual and vision baselines regenerated in the CI image and checked by eye.
- Left on purpose (low value or N/A):
  - XPath and `@quarantine` demos.
  - `waitUntil` variants.
  - Chart `maxDiffPixelRatio`.
  - Config-only examples: timeouts, workers/maxFailures, video, `testIdAttribute`, per-role projects.
  - `getByPlaceholder`: the shop labels every field on purpose.
- Still open for the owner: skip vs fixme (lint), commit split, the dev shop on :3000 runs stale code (restart it).
