import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'
import prisma from '../config/prisma.js'
import { HttpError } from './costCalculator.js'

const BCRYPT_SALT_ROUNDS = 12
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MIN_PASSWORD_LENGTH = 8
const MAX_PASSWORD_LENGTH = 128

const SAFE_USER_SELECT = {
  id: true,
  name: true,
  email: true,
  role: true,
  createdAt: true,
  updatedAt: true,
}

/**
 * Normalize an email address for consistent uniqueness checks and lookups.
 */
export function normalizeEmail(email) {
  return String(email ?? '').trim().toLowerCase()
}

/**
 * Explicit allowlist serializer ensuring password hashes are never returned.
 */
export function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  }
}

/**
 * Validate registration request payload.
 * Never trusts role or id fields supplied by the client.
 */
export function validateRegisterInput(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new HttpError(400, 'Request body must be a valid JSON object.')
  }

  const errors = {}
  const name = typeof payload.name === 'string' ? payload.name.trim() : ''
  const email =
    typeof payload.email === 'string' ? normalizeEmail(payload.email) : ''
  const password = typeof payload.password === 'string' ? payload.password : ''

  if (!name) {
    errors.name = 'Name is required.'
  } else if (name.length < 2 || name.length > 120) {
    errors.name = 'Name must be between 2 and 120 characters.'
  }

  if (!email) {
    errors.email = 'Email is required.'
  } else if (email.length > 255 || !EMAIL_PATTERN.test(email)) {
    errors.email = 'Enter a valid email address.'
  }

  if (!password) {
    errors.password = 'Password is required.'
  } else if (password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`
  } else if (password.length > MAX_PASSWORD_LENGTH) {
    errors.password = `Password cannot exceed ${MAX_PASSWORD_LENGTH} characters.`
  }

  if (Object.keys(errors).length > 0) {
    throw new HttpError(400, 'Validation failed.', errors)
  }

  return { name, email, password }
}

/**
 * Validate login request payload.
 */
export function validateLoginInput(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new HttpError(400, 'Request body must be a valid JSON object.')
  }

  const errors = {}
  const email =
    typeof payload.email === 'string' ? normalizeEmail(payload.email) : ''
  const password = typeof payload.password === 'string' ? payload.password : ''

  if (!email) {
    errors.email = 'Email is required.'
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = 'Enter a valid email address.'
  }

  if (!password) {
    errors.password = 'Password is required.'
  }

  if (Object.keys(errors).length > 0) {
    throw new HttpError(400, 'Validation failed.', errors)
  }

  return { email, password }
}

/**
 * Create a minimal signed JWT containing only subject (user ID) and role.
 */
export function signAuthToken(user) {
  return jwt.sign({ sub: user.id, role: user.role }, env.jwtSecret, {
    algorithm: 'HS256',
    expiresIn: env.jwtExpiresIn,
  })
}

/**
 * Verify JWT signature and expiration using the pinned HS256 algorithm.
 */
export function verifyAuthToken(token) {
  return jwt.verify(token, env.jwtSecret, {
    algorithms: ['HS256'],
  })
}

/**
 * Attach the JWT in an HttpOnly cookie to protect browser sessions from XSS theft.
 */
export function setAuthCookie(res, token) {
  res.cookie(env.authCookieName, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.nodeEnv === 'production',
    path: '/',
    maxAge: env.authCookieMaxAgeMs,
  })
}

/**
 * Clear the authentication cookie with matching attributes.
 */
export function clearAuthCookie(res) {
  res.clearCookie(env.authCookieName, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.nodeEnv === 'production',
    path: '/',
  })
}

/**
 * Parse a specific cookie value from the raw Cookie header without extra packages.
 */
function readCookie(cookieHeader, name) {
  if (!cookieHeader || typeof cookieHeader !== 'string') {
    return null
  }

  const pairs = cookieHeader.split(';')

  for (const pair of pairs) {
    const separatorIndex = pair.indexOf('=')
    if (separatorIndex === -1) {
      continue
    }

    const key = pair.slice(0, separatorIndex).trim()
    if (key === name) {
      const value = pair.slice(separatorIndex + 1).trim()
      try {
        return decodeURIComponent(value)
      } catch {
        return null
      }
    }
  }

  return null
}

/**
 * Extract a JWT from either the Authorization Bearer header or the HttpOnly cookie.
 */
export function extractTokenFromRequest(req) {
  const authHeader = req.headers?.authorization

  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    const bearerToken = authHeader.slice(7).trim()
    if (bearerToken) {
      return { token: bearerToken, source: 'bearer' }
    }
  }

  const cookieToken = readCookie(req.headers?.cookie, env.authCookieName)
  if (cookieToken) {
    return { token: cookieToken, source: 'cookie' }
  }

  return { token: null, source: null }
}

/**
 * Register a new user account in MySQL with a bcrypt-hashed password.
 */
export async function registerUser(payload) {
  const { name, email, password } = validateRegisterInput(payload)

  const existingUser = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  })

  if (existingUser) {
    throw new HttpError(409, 'An account with this email already exists.', {
      email: 'An account with this email already exists.',
    })
  }

  const hashedPassword = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS)

  try {
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: 'USER',
      },
      select: SAFE_USER_SELECT,
    })

    const token = signAuthToken(user)
    return { user, token }
  } catch (error) {
    if (error?.code === 'P2002') {
      throw new HttpError(409, 'An account with this email already exists.', {
        email: 'An account with this email already exists.',
      })
    }
    throw error
  }
}

/**
 * Authenticate an existing user by email and password.
 * Returns the same generic error for unknown email and wrong password.
 */
export async function loginUser(payload) {
  const { email, password } = validateLoginInput(payload)

  const user = await prisma.user.findUnique({
    where: { email },
  })

  if (!user) {
    throw new HttpError(401, 'Invalid email or password.')
  }

  const passwordMatches = await bcrypt.compare(password, user.password)

  if (!passwordMatches) {
    throw new HttpError(401, 'Invalid email or password.')
  }

  const safeUser = sanitizeUser(user)
  const token = signAuthToken(safeUser)

  return { user: safeUser, token }
}

/**
 * Look up a safe user profile by ID from MySQL.
 */
export async function getAuthenticatedUserById(userId) {
  if (!userId || typeof userId !== 'string') {
    throw new HttpError(401, 'Invalid authentication token.')
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: SAFE_USER_SELECT,
  })

  if (!user) {
    throw new HttpError(401, 'Account associated with this session no longer exists.')
  }

  return user
}
