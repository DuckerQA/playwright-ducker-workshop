import type { APIRequestContext } from '@playwright/test'
import type { NewUser } from '../factories/user'
import type { OrderInput } from '../factories/order'
import { Order, ProductList, User, UserList } from './schemas'

// Typed client for preconditions and cleanup. It throws on unexpected statuses, so a broken
// precondition fails loudly at the line that caused it. Tests that check the API itself
// call `request` directly and assert on the raw response.
export class ShopApi {
  readonly request: APIRequestContext

  constructor(request: APIRequestContext) {
    this.request = request
  }

  private async ok(response: Awaited<ReturnType<APIRequestContext['get']>>, action: string) {
    if (!response.ok()) throw new Error(`${action} failed: ${response.status()} ${await response.text()}`)
    return response
  }

  async products() {
    const response = await this.ok(await this.request.get('/api/products'), 'GET /api/products')
    return ProductList.parse(await response.json())
  }

  async login(email: string, password: string, totp?: string) {
    const response = await this.request.post('/api/auth/login', { data: { email, password, totp } })
    await this.ok(response, `Login as ${email}`)
    return User.parse(await response.json())
  }

  async createUser(user: NewUser) {
    const response = await this.ok(await this.request.post('/api/users', { data: user }), 'POST /api/users')
    return User.parse(await response.json())
  }

  // ?q= is a substring search over name and email: keep only the exact email. Emails are stored lowercase.
  async findUserByEmail(email: string) {
    const query = encodeURIComponent(email.toLowerCase())
    const response = await this.ok(await this.request.get(`/api/users?q=${query}`), 'GET /api/users')
    return UserList.parse(await response.json()).find((u) => u.email === email.toLowerCase())
  }

  async deleteUser(id: string) {
    const response = await this.request.delete(`/api/users/${id}`)
    // Already gone is fine for cleanup
    if (response.status() !== 404) await this.ok(response, `DELETE /api/users/${id}`)
  }

  async createOrder(order: OrderInput) {
    const response = await this.ok(await this.request.post('/api/orders', { data: order }), 'POST /api/orders')
    return Order.parse(await response.json())
  }
}
