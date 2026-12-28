/**
 * Displays sample usage distribution across three AI models.
 * Receives model breakdown items via props from Dashboard.jsx.
 */
function ModelUsage({ models }) {
  return (
    <section className="flex h-full flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Model Usage
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Share of total sample API requests
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
          3 Models
        </span>
      </div>

      <div className="mt-6 space-y-5">
        {models.map((model) => (
          <div key={model.id}>
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className={`h-2.5 w-2.5 shrink-0 rounded-full ${model.dotColor}`}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-900">
                    {model.name}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {model.provider} &middot; {model.requests} requests
                  </p>
                </div>
              </div>

              <div className="shrink-0 text-right">
                <p className="text-sm font-semibold text-slate-900">
                  {model.share}%
                </p>
                <p className="text-[11px] text-slate-500">{model.cost}</p>
              </div>
            </div>

            <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full ${model.barColor}`}
                style={{ width: `${model.share}%` }}
                role="progressbar"
                aria-valuenow={model.share}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`${model.name} usage share`}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-auto border-t border-slate-100 pt-4">
        <p className="text-xs text-slate-500">
          Illustrative breakdown for layout review only.
        </p>
      </div>
    </section>
  )
}

export default ModelUsage
