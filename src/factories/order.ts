import { isoDateFromToday } from '../utils/dates'

export interface OrderInput {
  items: { productId: string; quantity: number; unitPrice?: number }[]
  shippingMethod: 'standard' | 'express'
  deliveryDate: string
  shippingAddress: { name: string; address: string }
  cardNumber: string
  currency?: string
  discountCode?: string
}

export const TEST_CARDS = {
  approved: '4242424242424242',
  declined: '4000000000000002',
  insufficientFunds: '4000000000009995',
} as const

export function buildOrder(overrides: Partial<OrderInput> = {}): OrderInput {
  return {
    items: [{ productId: 'debug', quantity: 1 }],
    shippingMethod: 'standard',
    // A week ahead: far from the "tomorrow" boundary, so timezones can't make it flaky
    deliveryDate: isoDateFromToday(7),
    shippingAddress: { name: 'Quinn Tester', address: '1 Pond Street, Duckburg' },
    cardNumber: TEST_CARDS.approved,
    currency: 'USD',
    ...overrides,
  }
}
