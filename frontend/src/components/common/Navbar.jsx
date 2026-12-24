import { useLocation } from 'react-router-dom'
import { Menu } from 'lucide-react'

const ROUTE_TITLES = {
  '/': {
    title: 'Dashboard',
    subtitle: 'AI spending overview and demonstration metrics',
  },
  '/dashboard': {
    title: 'Dashboard',
    subtitle: 'AI spending overview and demonstration metrics',
  },
  '/calculator': {
    title: 'Workload Calculator',
    subtitle: 'Estimate token volume and monthly LLM costs',
  },
  '/models': {
    title: 'Model Comparison',
    subtitle: 'Compare pricing across LLM providers',
  },
  '/optimization': {
    title: 'Optimization',
    subtitle: 'Identify opportunities to lower token spend',
  },
  '/reports': {
    title: 'Reports',
    subtitle: 'Review and export saved cost summaries',
  },
  '/settings': {
    title: 'Settings',
    subtitle: 'Manage application preferences',
  },
  '/landing': {
    title: 'Landing Page',
    subtitle: 'Public product introduction for TokenPilot',
  },
}

/**
 * Top navigation bar shared across all pages inside the application shell.
 */
function Navbar({ onMenuClick }) {
  const location = useLocation()
  const pageInfo = ROUTE_TITLES[location.pathname] || {
    title: 'TokenPilot',
    subtitle: 'LLM cost management workspace',
  }

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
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
            {pageInfo.title}
          </h1>
          <p className="hidden truncate text-xs text-slate-500 sm:block">
            {pageInfo.subtitle}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <span className="hidden rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800 sm:inline-flex">
          Sample Data
        </span>

        <div className="flex items-center gap-2.5 border-l border-slate-200 pl-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700">
            TP
          </div>
          <div className="hidden leading-tight md:block">
            <p className="text-xs font-medium text-slate-900">Personal Workspace</p>
            <p className="text-[11px] text-slate-500">Frontend Preview</p>
          </div>
        </div>
      </div>
    </header>
  )
}

export default Navbar
