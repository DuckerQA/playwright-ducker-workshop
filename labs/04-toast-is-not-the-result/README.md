# Lab 04 - The toast is not the result

**Article:** [Flaky tests and timeouts](https://ducker-website.vercel.app/blog/flaky-tests-and-timeouts) (Synchronization vs. Assertion)

Exporting orders runs as a background job. The UI says "Export requested", then shows a download link. With the bug `export-empty`, the CSV contains only the header row.

The exercise checks the messages. Make it check what the customer actually gets.

```bash
npm run lab -- 04
```

<details><summary>Hint</summary><code>page.waitForEvent('download')</code>, then <code>download.path()</code>.</details>
