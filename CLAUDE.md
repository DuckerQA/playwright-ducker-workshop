# Playwright Ducker Workshop - Claude Rules

Test framework (`src/`, `tests/`) plus the demo app it tests (`apps/ducker-shop/`). Companion repo for the DuckerQA blog.

## Standard

- Technical standard: `.claude/skills/playwright-best-practices/SKILL.md` (Playwright 1.65, WCAG 2.2). It is synced from the blog repo; keep both copies identical apart from the repo-specific lines.
- Verify API facts in `node_modules/playwright-core/types/types.d.ts` and `node_modules/playwright/types/test.d.ts`, not from memory.

## Commands

- `npm run check`: typecheck, lint, lint self-test, format check, full suite. Must pass before you say you're done.
- `npx playwright test <file> --project=chromium`: one spec (setup runs automatically as a dependency).
- `npm run fault-injection [-- <bug>]`: each seeded bug must make its spec fail.
- `npm run shop`: the app alone on :3000. `BUGS=a,b npm run shop` for seeded bugs.
- `npm run lab -- <n>` / `npm run labs:verify`: the labs in `labs/` (exercise = weak test that must miss its bug, solution must catch it). Don't "fix" exercises: they are weak on purpose.

## Writing tests

- Import `test`, `expect`, `authFile`, `env` from `@fixtures`. Never from `@playwright/test` in specs.
- Locators live in page objects (`src/pages`) or components (`src/components`, constructor takes a `Locator`). Page objects never call `expect`.
- No class parameter properties (`constructor(private page: Page)`): `erasableSyntaxOnly` is on. Declare fields and assign them in the constructor.
- Logged-in tests: `test.use({ storageState: authFile('user') })` for the shared seeded account. The `request` fixture is never logged in.
- Tests that create data or count things use a fresh account: `customer` (logged in on `page`), `newCustomerApi()` (own API context), `createUser()`. All are deleted after the test through `adminApi`.
- API tests: raw `APIRequestContext` (`request`, `newApiContext(role?)`, `customer.api.request`) and assert status + body with Zod schemas (`toMatchSchema`). Use `ShopApi` methods only for preconditions.
- Test data comes from `@factories/*` (`buildUser`, `buildOrder`); delivery dates from `isoDateFromToday` with a safe margin.
- UI strings that change with the locale come from the `strings` fixture (`src/locales`), never hard-coded in the page objects.
- Every test asserts a business outcome. If you add behaviour to the app, consider a seeded bug in `apps/ducker-shop/bugs.ts` with `caughtBy` pointing to the spec, and run `npm run fault-injection -- <bug>`.
- New or changed specs: `--repeat-each=10` must pass.
- Every test that uses `page` fails on uncaught page errors (guard fixture in `src/fixtures/guards.ts`). Opt out only on purpose: `test.use({ allowPageErrors: true })`.
- Wait on the app's own signals (`aria-busy`, a status text, a response you registered for before the action), never on time. If a bug "survives" fault injection, the test asserted too early: find the signal.

## Never

- Make a red test green by skipping it, adding `fixme`, loosening an assertion, raising a timeout or changing an expected value to what the app currently does. A red test may have found a bug: report it.
- Touch seeded bugs to "fix" fault injection; fix the test so it catches the bug.

## Hooks

`.claude/settings.json` runs eslint + tsc after each edit in `tests|src|apps|scripts` and a typecheck + lint gate on Stop. If a hook blocks you, fix the reported problem; don't work around it.
