import express from 'express'
import cors from 'cors'
import { Prisma } from '@prisma/client'
import { env } from './config/env.js'
import prisma from './config/prisma.js'
import calculatorRoutes from './routes/calculatorRoutes.js'
import authRoutes from './routes/authRoutes.js'
import { HttpError } from './services/costCalculator.js'

const app = express()

const corsOptions = {
  origin(origin, callback) {
    // Allow non-browser requests (e.g. Postman, curl, server-to-server) with no Origin header.
    if (!origin) {
      return callback(null, true)
    }

    if (env.allowedOrigins.includes(origin)) {
      return callback(null, true)
    }

    return callback(new HttpError(403, `Origin not allowed by CORS: ${origin}`))
  },
  credentials: true,
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
}

// Global middleware
app.use(cors(corsOptions))
app.use(express.json())

// Health check endpoint
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'TokenPilot API is running',
  })
})

// Feature routes
app.use('/api', authRoutes)
app.use('/api', calculatorRoutes)

// 404 handler for unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  })
})

// Centralized error handler (maps Prisma errors safely without leaking credentials)
app.use((err, _req, res, _next) => {
  // Handle malformed JSON request bodies from express.json()
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON payload.',
    })
  }

  // Handle database initialization / connectivity errors (never expose DATABASE_URL)
  if (err instanceof Prisma.PrismaClientInitializationError) {
    console.error('[DB] Initialization error:', err.errorCode || 'CONNECTION_FAILED')
    return res.status(503).json({
      success: false,
      message:
        'Database connection is currently unavailable. Please verify MySQL is running and try again.',
    })
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    console.error('[DB] Known request error:', err.code)

    if (err.code === 'P1001' || err.code === 'P1002' || err.code === 'P1017') {
      return res.status(503).json({
        success: false,
        message: 'Database connection is currently unavailable. Please try again shortly.',
      })
    }

    if (err.code === 'P2021') {
      return res.status(503).json({
        success: false,
        message: 'Database table is missing. Please run Prisma migrations.',
      })
    }

    if (err.code === 'P2002') {
      return res.status(409).json({
        success: false,
        message: 'A record with this unique value already exists.',
      })
    }

    if (err.code === 'P2025') {
      return res.status(404).json({
        success: false,
        message: 'Requested database record was not found.',
      })
    }

    return res.status(500).json({
      success: false,
      message: 'A database error occurred while processing your request.',
    })
  }

  if (err instanceof Prisma.PrismaClientValidationError) {
    console.error('[DB] Validation error')
    return res.status(400).json({
      success: false,
      message: 'Invalid database query parameters.',
    })
  }

  const statusCode = err.statusCode || 500
  const response = {
    success: false,
    message: err.message || 'Internal server error.',
  }

  if (err.details) {
    response.errors = err.details
  }

  if (statusCode === 500 && env.nodeEnv === 'development' && err.stack) {
    response.stack = err.stack
  }

  return res.status(statusCode).json(response)
})

const server = app.listen(env.port, () => {
  console.log(`TokenPilot API running on http://localhost:${env.port} (${env.nodeEnv})`)
  console.log(
    `Allowed CORS origins: ${env.allowedOrigins.length > 0 ? env.allowedOrigins.join(', ') : '(none configured)'}`,
  )
})

async function shutdown(signal) {
  console.log(`Received ${signal}. Closing HTTP server and Prisma connection...`)
  server.close(async () => {
    await prisma.$disconnect()
    process.exit(0)
  })
}

process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))

export default app
