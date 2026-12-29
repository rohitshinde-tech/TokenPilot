import {
  extractTokenFromRequest,
  getAuthenticatedUserById,
  verifyAuthToken,
} from '../services/authService.js'
import { HttpError } from '../services/costCalculator.js'

/**
 * Express middleware enforcing valid JWT authentication via Authorization
 * Bearer header or the HttpOnly session cookie.
 * Attaches the fresh safe user profile to req.user.
 */
export async function requireAuth(req, _res, next) {
  try {
    const { token } = extractTokenFromRequest(req)

    if (!token) {
      throw new HttpError(401, 'Authentication required. Please log in.')
    }

    let payload
    try {
      payload = verifyAuthToken(token)
    } catch (error) {
      if (error?.name === 'TokenExpiredError') {
        throw new HttpError(401, 'Session expired. Please log in again.')
      }
      throw new HttpError(401, 'Invalid authentication token.')
    }

    const user = await getAuthenticatedUserById(payload?.sub)
    req.user = user

    return next()
  } catch (error) {
    return next(error)
  }
}

/**
 * Reusable authorization middleware checking the authenticated user's DB role.
 * Never trusts roles sent in the request body.
 */
export function requireRole(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new HttpError(401, 'Authentication required. Please log in.'))
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(new HttpError(403, 'You do not have permission to access this resource.'))
    }

    return next()
  }
}
