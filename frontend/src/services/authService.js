import api from './api'

/**
 * POST /api/auth/register
 * Register a new user account. Backend sets an HttpOnly session cookie.
 */
export async function registerAccount({ name, email, password }) {
  const response = await api.post('/auth/register', { name, email, password })
  return response.data
}

/**
 * POST /api/auth/login
 * Authenticate with email and password. Backend sets an HttpOnly session cookie.
 */
export async function loginAccount({ email, password }) {
  const response = await api.post('/auth/login', { email, password })
  return response.data
}

/**
 * POST /api/auth/logout
 * Clear the HttpOnly authentication cookie on the backend.
 */
export async function logoutAccount() {
  const response = await api.post('/auth/logout')
  return response.data
}

/**
 * GET /api/auth/me
 * Restore the authenticated user's safe profile from the active cookie session.
 */
export async function fetchCurrentUser({ signal } = {}) {
  const response = await api.get('/auth/me', { signal })
  return response.data
}
