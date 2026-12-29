import { Bell, LogOut, Menu, Search } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/useAuth'

function getInitials(name) {
  if (!name) return 'TP'
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('')
}

/**
 * Top navigation bar receiving page metadata and mobile menu handler via props.
 * Search input and notification button remain visual placeholders.
 */
function Navbar({ title, subtitle, onMenuClick }) {
  const { user, isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    await logout()
    navigate('/login')
  }
  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
      {/* Left side: Mobile menu toggle + Page title */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          <h1 className="truncate text-base font-semibold tracking-tight text-slate-900 sm:text-lg">
            {title}
          </h1>
          {subtitle && (
            <p className="hidden truncate text-xs text-slate-500 sm:block">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {/* Right side: Visual search, notifications, and profile */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <label className="relative hidden md:block">
          <span className="sr-only">Search workloads or models (visual only)</span>
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            placeholder="Search models, reports..."
            readOnly
            aria-label="Search (visual placeholder)"
            className="h-9 w-56 rounded-lg border border-slate-200 bg-slate-50 pr-3 pl-9 text-xs text-slate-700 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none lg:w-64"
          />
        </label>

        <span className="hidden rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-[11px] font-medium text-blue-700 sm:inline-flex">
          Demo Data
        </span>

        <button
          type="button"
          className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
          aria-label="Notifications (visual placeholder)"
          title="Notifications (demo placeholder)"
        >
          <Bell className="h-4 w-4" />
          <span
            className="absolute top-2 right-2 h-1.5 w-1.5 rounded-full bg-blue-600"
            aria-hidden="true"
          />
        </button>

        <div className="flex items-center gap-2.5 border-l border-slate-200 pl-2 sm:pl-3">
          {isAuthenticated ? (
            <>
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold text-white">
                {getInitials(user.name)}
              </div>
              <div className="hidden leading-tight xl:block">
                <p className="text-xs font-semibold text-slate-900">
                  {user.name}
                </p>
                <p className="text-[11px] text-slate-500">{user.role}</p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
                aria-label="Log out"
                title="Log out"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-blue-700"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

export default Navbar
