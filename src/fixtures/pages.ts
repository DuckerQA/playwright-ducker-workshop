import { test as base } from '@playwright/test'
import { AccountPage } from '@pages/AccountPage'
import { AdminUsersPage } from '@pages/AdminUsersPage'
import { CartPage } from '@pages/CartPage'
import { CareersPage } from '@pages/CareersPage'
import { CheckoutPage } from '@pages/CheckoutPage'
import { DealsPage } from '@pages/DealsPage'
import { HomePage } from '@pages/HomePage'
import { LoginPage } from '@pages/LoginPage'
import { OrderPage } from '@pages/OrderPage'
import { PickupPage } from '@pages/PickupPage'
import { ProductPage } from '@pages/ProductPage'
import { ProfilePage } from '@pages/ProfilePage'
import { RegisterPage } from '@pages/RegisterPage'
import { SalaryPage } from '@pages/SalaryPage'
import { SitemapPage } from '@pages/SitemapPage'
import { WishlistPage } from '@pages/WishlistPage'
import { stringsFor, type Strings } from '../locales'

interface PageFixtures {
  strings: Strings
  homePage: HomePage
  loginPage: LoginPage
  cartPage: CartPage
  accountPage: AccountPage
  checkoutPage: CheckoutPage
  orderPage: OrderPage
  pickupPage: PickupPage
  productPage: ProductPage
  adminUsersPage: AdminUsersPage
  dealsPage: DealsPage
  registerPage: RegisterPage
  salaryPage: SalaryPage
  sitemapPage: SitemapPage
  wishlistPage: WishlistPage
  careersPage: CareersPage
  profilePage: ProfilePage
}

export const test = base.extend<PageFixtures>({
  // UI strings follow the project's / test's `locale` option
  strings: async ({ locale }, use) => use(stringsFor(locale)),
  homePage: async ({ page, strings }, use) => use(new HomePage(page, strings)),
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  accountPage: async ({ page }, use) => use(new AccountPage(page)),
  checkoutPage: async ({ page }, use) => use(new CheckoutPage(page)),
  orderPage: async ({ page }, use) => use(new OrderPage(page)),
  pickupPage: async ({ page }, use) => use(new PickupPage(page)),
  productPage: async ({ page, strings }, use) => use(new ProductPage(page, strings)),
  adminUsersPage: async ({ page }, use) => use(new AdminUsersPage(page)),
  dealsPage: async ({ page }, use) => use(new DealsPage(page)),
  registerPage: async ({ page }, use) => use(new RegisterPage(page)),
  salaryPage: async ({ page }, use) => use(new SalaryPage(page)),
  sitemapPage: async ({ page }, use) => use(new SitemapPage(page)),
  wishlistPage: async ({ page }, use) => use(new WishlistPage(page)),
  careersPage: async ({ page }, use) => use(new CareersPage(page)),
  profilePage: async ({ page }, use) => use(new ProfilePage(page)),
})
