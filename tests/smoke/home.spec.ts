import { test, expect } from '@fixtures'

test.describe('Home page', () => {
  test(
    'lists every product from the API with its price',
    { tag: ['@smoke', '@cross'] },
    async ({ homePage, shopApi }) => {
      const products = await shopApi.products()

      await homePage.goto()

      await expect(homePage.productCards).toHaveCount(products.length)
      for (const product of products) {
        await expect(homePage.product(product.name).price).toHaveText(`$${product.price.toFixed(2)}`)
      }
    },
  )
})
