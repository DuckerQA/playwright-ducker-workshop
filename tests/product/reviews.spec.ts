import { test, expect } from '@fixtures'

// Reviews live in the shop's memory and other tests add theirs in parallel:
// every test finds its own review by a unique text instead of counting.
test.describe('Product reviews', () => {
  test('a customer writes a review and sees it on the page', async ({ customer, productPage }, testInfo) => {
    const text = `Squeaks on every commit (${testInfo.testId})`
    await productPage.goto('astronaut')
    await productPage.writeReview(4, text)

    const review = productPage.review(text)
    await expect(review).toContainText('Rated 4 out of 5')
    await expect(review).toContainText(customer.user.name)
  })

  test('review text is shown as text, never run as HTML', async ({
    customer: _customer,
    page,
    productPage,
  }, testInfo) => {
    const payload = `<img src="x" data-testid="injected" onerror="window.pwned = true">Nice duck ${testInfo.testId}`
    await productPage.goto('hotfix')
    await productPage.writeReview(5, payload)

    // The visitor sees the markup as typed...
    await expect(productPage.review(testInfo.testId)).toContainText(payload)
    // ...and the page gained no element and ran no script from it
    await expect(productPage.injectedFromReview).toHaveCount(0)
    expect(await page.evaluate(() => 'pwned' in window)).toBe(false)
  })

  test('a review without a rating is refused with a message', async ({ customer: _customer, productPage }) => {
    await productPage.goto('pirate')
    await productPage.writeReview(undefined, 'Forgot the stars')

    await expect(productPage.reviewErrors).toContainText('Rating: Pick 1 to 5 stars')
    // The text is kept, so the customer doesn't type it again
    await expect(productPage.reviewText).toHaveValue('Forgot the stars')
  })

  test('a guest is sent to log in and comes back to the reviews', async ({
    page,
    productPage,
    loginPage,
    createUser,
  }) => {
    const user = await createUser()
    await productPage.goto('debug')
    await productPage.loginToReview.click()

    await expect(page).toHaveURL(/\/login\?/)
    await loginPage.login(user.email, user.password)

    // After logging in, the customer lands back on the reviews of the same duck, ready to write one
    await expect(page).toHaveURL('/products/debug#reviews')
    await expect(productPage.reviewText).toBeVisible()
  })
})
