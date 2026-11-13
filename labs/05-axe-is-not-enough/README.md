# Lab 05 - axe is green, the alt text is useless

**Article:** [Missing alt text](https://ducker-website.vercel.app/blog/missing-alt-text)

With the bug `alt-filename`, every product image has an alt text: its file name, `debug.svg`. A screen reader says "debug dot s v g". axe only checks that an alt exists, so the scan stays green.

Extend the test so a file name (or any meaningless alt) fails it.

```bash
npm run lab -- 05
```

<details><summary>Hint</summary><code>toHaveAccessibleName()</code> on each product image, or check the alt against the product name.</details>
