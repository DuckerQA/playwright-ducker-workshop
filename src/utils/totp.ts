import * as OTPAuth from 'otpauth'

// Same algorithm as Google Authenticator: SHA-1, 6 digits, 30 s
export function totpCode(secret: string) {
  return new OTPAuth.TOTP({ secret, digits: 6, period: 30 }).generate()
}
