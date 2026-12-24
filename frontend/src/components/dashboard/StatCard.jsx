/**
 * Reusable KPI card used in the Dashboard metrics grid.
 * Receives display data via props from Dashboard.jsx.
 */
function StatCard({ title, value, description, badge, icon: Icon, iconTone = 'indigo' }) {
  const toneClasses = {
    indigo: 'bg-indigo-50 text-indigo-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    sky: 'bg-sky-50 text-sky-600',
    violet: 'bg-violet-50 text-violet-600',
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-colors hover:border-slate-300">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
            toneClasses[iconTone] || toneClasses.indigo
          }`}
        >
          <Icon className="h-4 w-4" strokeWidth={2} />
        </div>
      </div>

      <p className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">
        {value}
      </p>

      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
        {badge && (
          <span className="rounded-full bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
            {badge}
          </span>
        )}
        <span className="text-slate-500">{description}</span>
      </div>
    </div>
  )
}

export default StatCard
