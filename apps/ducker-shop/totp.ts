// RFC 6238 TOTP (SHA-1, 6 digits, 30 s), the algorithm used by authenticator apps.
import { createHmac, timingSafeEqual } from 'node:crypto'

function base32Decode(input: string) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
  let bits = ''
  for (const char of input.replace(/=+$/, '').toUpperCase()) {
    const value = alphabet.indexOf(char)
    if (value < 0) throw new Error('Invalid base32 secret')
    bits += value.toString(2).padStart(5, '0')
  }
  const bytes = bits.match(/.{8}/g) ?? []
  return Buffer.from(bytes.map((b) => parseInt(b, 2)))
}

function codeAt(secret: string, counter: number) {
  const message = Buffer.alloc(8)
  message.writeBigUInt64BE(BigInt(counter))
  const hmac = createHmac('sha1', base32Decode(secret)).update(message).digest()
  const offset = hmac[hmac.length - 1]! & 0xf
  const binary = hmac.readUInt32BE(offset) & 0x7fffffff
  return String(binary % 1_000_000).padStart(6, '0')
}

// Accepts the previous, current and next period to tolerate clock drift
export function verifyTotp(secret: string, code: unknown, now = Date.now()) {
  if (typeof code !== 'string' || !/^\d{6}$/.test(code)) return false
  const counter = Math.floor(now / 1000 / 30)
  return [-1, 0, 1].some((drift) => timingSafeEqual(Buffer.from(codeAt(secret, counter + drift)), Buffer.from(code)))
}
