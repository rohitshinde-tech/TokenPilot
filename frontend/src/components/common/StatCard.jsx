/**
 * Reusable KPI statistics card shared across TokenPilot views.
 * Receives all display content through props.
 */
const ICON_TONES = {
  blue: 'bg-blue-50 text-blue-600',
  emerald: 'bg-emerald-50 text-emerald-600',
  sky: 'bg-sky-50 text-sky-600',
  slate: 'bg-slate-100 text-slate-700',
}

function StatCard({
  title,
  value,
  icon: Icon,
  change,
  description,
  iconTone = 'blue',
}) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-colors hover:border-slate-300">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-slate-500">{title}</p>
        {Icon && (
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
              ICON_TONES[iconTone] || ICON_TONES.blue
            }`}
          >
            <Icon className="h-4 w-4" strokeWidth={2} />
          </div>
        )}
      </div>

      <p className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">
        {value}
      </p>

      {(change || description) && (
        <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs">
          {change && (
            <span className="rounded-full bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700">
              {change}
            </span>
          )}
          {description && <span className="text-slate-500">{description}</span>}
        </div>
      )}
    </article>
  )
}

export default StatCard
