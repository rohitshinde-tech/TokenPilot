import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { isRequestCanceled } from '../services/api'
import {
  fetchCurrentUser,
  loginAccount,
  logoutAccount,
  registerAccount,
} from '../services/authService'
import { AuthContext } from './useAuth'

/**
 * Shared authentication state backed by an HttpOnly session cookie set by Express.
 * No JWT is ever stored in localStorage or sessionStorage.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const controller = new AbortController()

    async function hydrateSession() {
      try {
        const data = await fetchCurrentUser({ signal: controller.signal })
        setUser(data?.user || null)
      } catch (error) {
        if (isRequestCanceled(error)) {
          return
        }
        // 401 or offline backend simply leaves the session signed out.
        setUser(null)
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      }
    }

    hydrateSession()

    return () => {
      controller.abort()
    }
  }, [])

  const register = useCallback(async (credentials) => {
    const data = await registerAccount(credentials)
    setUser(data?.user || null)
    return data
  }, [])

  const login = useCallback(async (credentials) => {
    const data = await loginAccount(credentials)
    setUser(data?.user || null)
    return data
  }, [])

  const logout = useCallback(async () => {
    try {
      await logoutAccount()
    } finally {
      setUser(null)
    }
  }, [])

  const refreshUser = useCallback(async () => {
    const data = await fetchCurrentUser()
    setUser(data?.user || null)
    return data?.user || null
  }, [])

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      register,
      login,
      logout,
      refreshUser,
    }),
    [user, isLoading, register, login, logout, refreshUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
