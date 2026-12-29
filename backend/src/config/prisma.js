import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis

/**
 * Reusable PrismaClient singleton so Express handlers share a single pooled
 * MySQL connection instead of opening a new connection per request.
 */
const prisma =
  globalForPrisma.__tokenPilotPrisma ||
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  })

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.__tokenPilotPrisma = prisma
}

export default prisma
