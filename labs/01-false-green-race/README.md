# Lab 01 - The false green

**Article:** [Flaky tests and timeouts](https://ducker-website.vercel.app/blog/flaky-tests-and-timeouts)

The deals search sends a request on every input. One-letter searches are slow. With the bug `search-race`, the slow response for `D` arrives after the response for `Debug` and overwrites the results: the user typed "Debug" and sees four ducks.

`exercise.spec.ts` passes on the clean app. It also passes with the bug on. Find out why, and fix the test so it fails with the bug and passes without it.

```bash
npm run lab -- 01              # check your test
npm run lab -- 01 --solution   # compare with the reference
BUGS=search-race npm run shop  # try the bug by hand on http://localhost:3000/deals
```

<details><summary>Hint 1</summary>A web-first assertion passes the first moment its condition is true. When is "1 card" first true?</details>
<details><summary>Hint 2</summary>Waiting for the slow response is not enough: the page still has to process it. What does the app expose while a search is in progress?</details>
