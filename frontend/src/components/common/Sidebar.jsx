import { NavLink } from 'react-router-dom'
import {
  Calculator,
  FileBarChart2,
  GitCompareArrows,
  Globe,
  LayoutDashboard,
  Settings,
  Sparkles,
  X,
  Zap,
} from 'lucide-react'

const PRIMARY_NAV_ITEMS = [
  { label: 'Dashboard', to: '/', icon: LayoutDashboard, end: true },
  { label: 'Calculator', to: '/calculator', icon: Calculator },
  { label: 'Model Comparison', to: '/models', icon: GitCompareArrows },
  { label: 'Optimization', to: '/optimization', icon: Sparkles },
  { label: 'Reports', to: '/reports', icon: FileBarChart2 },
]

const SECONDARY_NAV_ITEMS = [
  { label: 'Settings', to: '/settings', icon: Settings },
  { label: 'Landing Page', to: '/landing', icon: Globe },
]

/**
 * Single navigation link styled by React Router's NavLink isActive state.
 * Uses client-side routing so navigating never reloads the browser page.
 */
function SidebarLink({ item, onNavigate }) {
  const Icon = item.icon

  return (
    <NavLink
      to={item.to}
      end={item.end}
      onClick={onNavigate}
      className={({ isActive }) =>
        `group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
          isActive
            ? 'bg-blue-600/15 text-white'
            : 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-100'
        }`
      }
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <span
              className="absolute inset-y-1.5 left-0 w-1 rounded-r-full bg-blue-500"
              aria-hidden="true"
            />
          )}
          <Icon
            className={`h-4 w-4 shrink-0 ${
              isActive
                ? 'text-blue-400'
                : 'text-slate-500 group-hover:text-slate-300'
            }`}
            strokeWidth={2}
          />
          <span className="truncate">{item.label}</span>
        </>
      )}
    </NavLink>
  )
}

/**
 * Dark navy responsive sidebar:
 * - Fixed rail on desktop (lg and above)
 * - Slide-over drawer with backdrop on smaller screens
 */
function Sidebar({ isOpen, onClose }) {
  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-950/50 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col border-r border-slate-800 bg-slate-900 text-slate-100 transition-transform duration-200 lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="Sidebar navigation"
      >
        {/* TokenPilot branding */}
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-800 px-5">
          <NavLink
            to="/"
            onClick={onClose}
            className="flex items-center gap-2.5 text-white"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white shadow-xs">
              <Zap className="h-4 w-4" strokeWidth={2.5} />
            </div>
            <div className="flex flex-col leading-tight">
              <span className="text-sm font-semibold tracking-tight text-white">
                TokenPilot
              </span>
              <span className="text-[11px] font-medium text-slate-400">
                LLM Cost Manager
              </span>
            </div>
          </NavLink>

          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation sections */}
        <nav className="flex flex-1 flex-col gap-6 overflow-y-auto px-3 py-5">
          <div>
            <p className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
              Workspace
            </p>
            <div className="space-y-1">
              {PRIMARY_NAV_ITEMS.map((item) => (
                <SidebarLink key={item.to} item={item} onNavigate={onClose} />
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
              System
            </p>
            <div className="space-y-1">
              {SECONDARY_NAV_ITEMS.map((item) => (
                <SidebarLink key={item.to} item={item} onNavigate={onClose} />
              ))}
            </div>
          </div>
        </nav>

        {/* Demo mode notice */}
        <div className="border-t border-slate-800 p-4">
          <div className="rounded-lg border border-slate-700/80 bg-slate-800/60 p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-100">
                Demo Mode
              </span>
              <span className="rounded-full bg-blue-500/20 px-2 py-0.5 text-[10px] font-medium text-blue-300">
                Phase 2
              </span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              Showing static sample data. Backend API connects in a later phase.
            </p>
          </div>
        </div>
      </aside>
    </>
  )
}

export default Sidebar
