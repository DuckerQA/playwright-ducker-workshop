# Lab 02 - 200 OK is not success

**Articles:** [Network debugging](https://ducker-website.vercel.app/blog/network-debugging), [The law of assertions](https://ducker-website.vercel.app/blog/law-of-assertions)

With the bug `order-silent-fail`, `POST /api/orders` answers `200 { "processed": false }` and stores nothing. The exercise checks `response.ok()` and is happy.

Make the test prove that an order was really created.

```bash
npm run lab -- 02
```

<details><summary>Hint</summary>What does a created resource look like? Status code, body shape, and can you read it back?</details>
