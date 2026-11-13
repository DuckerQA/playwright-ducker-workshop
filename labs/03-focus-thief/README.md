# Lab 03 - The focus thief

**Article:** [Tracking keyboard focus](https://ducker-website.vercel.app/blog/tracking-keyboard-focus)

On the deals page a promo banner appears a moment after load. With the bug `focus-thief` it calls `focus()` on itself: a user typing in the search box suddenly types into nothing.

The exercise waits for the banner, then types, and the search box gets the text. So where did the bug go?

```bash
npm run lab -- 03
```

<details><summary>Hint</summary>Read the docs of <code>locator.pressSequentially()</code>: what does it do before it types?</details>
