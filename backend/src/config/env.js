import 'dotenv/config'

const nodeEnv = process.env.NODE_ENV || 'development'

const configuredOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)

// Allow the local Vite dev server by default only in development.
// In production, CORS_ORIGIN must list allowed origins explicitly.
const allowedOrigins =
  configuredOrigins.length > 0
    ? configuredOrigins
    : nodeEnv === 'development'
      ? ['http://localhost:5173', 'http://127.0.0.1:5173']
      : []

const jwtSecret = (process.env.JWT_SECRET || '').trim()

if (!jwtSecret) {
  throw new Error(
    'JWT_SECRET environment variable is required. Add it to backend/.env before starting the server.',
  )
}

const jwtExpiresIn = (process.env.JWT_EXPIRES_IN || '24h').trim()

function parseExpiryToMs(expiry) {
  const match = /^(\d+)([smhd])$/.exec(expiry)
  if (!match) {
    return 24 * 60 * 60 * 1000
  }

  const amount = Number(match[1])
  const unitMs = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  }[match[2]]

  return amount * unitMs
}

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv,
  allowedOrigins,
  jwtSecret,
  jwtExpiresIn,
  authCookieName: 'tokenpilot_token',
  authCookieMaxAgeMs: parseExpiryToMs(jwtExpiresIn),
}
