import { mergeTests } from '@playwright/test'
import { test as authTest } from './auth'
import { test as dataTest } from './data'
import { test as guardsTest } from './guards'
import { test as pagesTest } from './pages'

// One import for every spec: `import { test, expect } from '@fixtures'`
export const test = mergeTests(guardsTest, pagesTest, authTest, dataTest)
export { expect } from '@matchers'
export { authFile, verifySession, type ResilientAccount } from './auth'
export type { CreatedUser } from './data'
export { env } from '@env'
export type { Locator, Page } from '@playwright/test'
