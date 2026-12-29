import {
  clearAuthCookie,
  loginUser,
  registerUser,
  setAuthCookie,
} from '../services/authService.js'

/**
 * POST /api/auth/register
 * Create a new user account, set an HttpOnly cookie, and return safe user + JWT.
 */
export async function register(req, res, next) {
  try {
    const { user, token } = await registerUser(req.body)
    setAuthCookie(res, token)

    return res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      token,
      user,
    })
  } catch (error) {
    return next(error)
  }
}

/**
 * POST /api/auth/login
 * Verify user credentials, set an HttpOnly cookie, and return safe user + JWT.
 */
export async function login(req, res, next) {
  try {
    const { user, token } = await loginUser(req.body)
    setAuthCookie(res, token)

    return res.status(200).json({
      success: true,
      message: 'Logged in successfully.',
      token,
      user,
    })
  } catch (error) {
    return next(error)
  }
}

/**
 * POST /api/auth/logout
 * Clear the HttpOnly authentication cookie.
 */
export function logout(_req, res) {
  clearAuthCookie(res)

  return res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  })
}

/**
 * GET /api/auth/me
 * Return the authenticated user's safe profile (populated by requireAuth).
 */
export function getMe(req, res) {
  return res.status(200).json({
    success: true,
    user: req.user,
  })
}
