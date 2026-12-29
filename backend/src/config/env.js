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

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv,
  allowedOrigins,
}
