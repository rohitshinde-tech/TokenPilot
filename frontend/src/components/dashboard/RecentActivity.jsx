const STATUS_STYLES = {
  Completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  'Rate Limited': 'bg-rose-50 text-rose-700 border-rose-200',
}

/**
 * Responsive recent activity table displaying static demonstration records.
 */
function RecentActivity({ activities }) {
  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
      <div className="flex flex-col gap-2 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Recent Activity
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Sample API request log showing token usage and estimated costs
          </p>
        </div>
        <span className="w-fit rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
          Demonstration data
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wide text-slate-500 uppercase">
              <th className="px-5 py-3 sm:px-6">Request ID</th>
              <th className="px-5 py-3">Model Name</th>
              <th className="px-5 py-3 text-right">Input Tokens</th>
              <th className="px-5 py-3 text-right">Output Tokens</th>
              <th className="px-5 py-3 text-right">Estimated Cost</th>
              <th className="px-5 py-3 text-right sm:px-6">Status</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {activities.map((entry) => (
              <tr
                key={entry.id}
                className="transition-colors hover:bg-slate-50/80"
              >
                <td className="px-5 py-3.5 font-mono text-xs font-medium text-slate-700 sm:px-6">
                  {entry.id}
                </td>
                <td className="px-5 py-3.5 font-medium text-slate-900">
                  {entry.model}
                </td>
                <td className="px-5 py-3.5 text-right tabular-nums text-slate-600">
                  {entry.inputTokens}
                </td>
                <td className="px-5 py-3.5 text-right tabular-nums text-slate-600">
                  {entry.outputTokens}
                </td>
                <td className="px-5 py-3.5 text-right font-medium tabular-nums text-slate-900">
                  {entry.cost}
                </td>
                <td className="px-5 py-3.5 text-right sm:px-6">
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                      STATUS_STYLES[entry.status] ||
                      'border-slate-200 bg-slate-50 text-slate-700'
                    }`}
                  >
                    {entry.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="border-t border-slate-100 bg-slate-50/50 px-5 py-3 sm:px-6">
        <p className="text-xs text-slate-500">
          All rows above are static sample entries — no live backend or AI API
          is connected.
        </p>
      </div>
    </section>
  )
}

export default RecentActivity
