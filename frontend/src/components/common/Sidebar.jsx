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
 * Navigation item styled dynamically by React Router's NavLink isActive state.
 */
function SidebarLink({ item, onNavigate }) {
  const Icon = item.icon

  return (
    <NavLink
      to={item.to}
      end={item.end}
      onClick={onNavigate}
      className={({ isActive }) =>
        `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
          isActive
            ? 'bg-indigo-50 text-indigo-700'
            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
        }`
      }
    >
      {({ isActive }) => (
        <>
          <Icon
            className={`h-4 w-4 shrink-0 ${
              isActive ? 'text-indigo-600' : 'text-slate-400'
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
 * Responsive sidebar navigation:
 * - Fixed rail on desktop (lg and above)
 * - Slide-over drawer with backdrop on smaller screens
 */
function Sidebar({ isOpen, onClose }) {
  return (
    <>
      {/* Mobile backdrop overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/30 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="Sidebar navigation"
      >
        {/* TokenPilot branding */}
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 px-5">
          <NavLink
            to="/"
            onClick={onClose}
            className="flex items-center gap-2.5 text-slate-900"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-xs">
              <Zap className="h-4 w-4" strokeWidth={2.5} />
            </div>
            <div className="flex flex-col leading-tight">
              <span className="text-sm font-semibold tracking-tight text-slate-900">
                TokenPilot
              </span>
              <span className="text-[11px] font-medium text-slate-500">
                LLM Cost Manager
              </span>
            </div>
          </NavLink>

          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation groups */}
        <nav className="flex flex-1 flex-col gap-6 overflow-y-auto px-3 py-5">
          <div>
            <p className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
              Workspace
            </p>
            <div className="space-y-1">
              {PRIMARY_NAV_ITEMS.map((item) => (
                <SidebarLink key={item.to} item={item} onNavigate={onClose} />
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
              System
            </p>
            <div className="space-y-1">
              {SECONDARY_NAV_ITEMS.map((item) => (
                <SidebarLink key={item.to} item={item} onNavigate={onClose} />
              ))}
            </div>
          </div>
        </nav>

        {/* Footer note indicating Phase 2 frontend-only status */}
        <div className="border-t border-slate-200 p-4">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-800">
                Demo Mode
              </span>
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-medium text-amber-700">
                Phase 2
              </span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              Showing static sample data. Backend API connects in a later phase.
            </p>
          </div>
        </div>
      </aside>
    </>
  )
}

export default Sidebar
