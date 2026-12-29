import express from 'express'
import cors from 'cors'
import { env } from './config/env.js'
import calculatorRoutes from './routes/calculatorRoutes.js'

const app = express()

// Global middleware
app.use(cors({ origin: env.corsOrigin }))
app.use(express.json())

// Health check endpoint
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'TokenPilot API is running',
  })
})

// Feature routes
app.use('/api', calculatorRoutes)

// 404 handler for unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  })
})

// Centralized error handler
app.use((err, _req, res, _next) => {
  // Handle malformed JSON request bodies from express.json()
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON payload.',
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

app.listen(env.port, () => {
  console.log(`TokenPilot API running on http://localhost:${env.port} (${env.nodeEnv})`)
})

export default app
