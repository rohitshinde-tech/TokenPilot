import { Activity } from 'lucide-react'

// Static demonstration records (not fetched from an API or database).
const DEMO_ACTIVITIES = [
  {
    id: 'act-1',
    workload: 'Customer Support Chatbot',
    model: 'GPT-4o mini',
    tokens: '620K tokens',
    cost: '$142.30',
    status: 'Sample',
    updatedAt: 'Dec 24',
  },
  {
    id: 'act-2',
    workload: 'Document Summarizer',
    model: 'Claude 3.5 Sonnet',
    tokens: '480K tokens',
    cost: '$318.90',
    status: 'Sample',
    updatedAt: 'Dec 22',
  },
  {
    id: 'act-3',
    workload: 'Code Review Assistant',
    model: 'GPT-4o',
    tokens: '510K tokens',
    cost: '$485.00',
    status: 'Sample',
    updatedAt: 'Dec 20',
  },
  {
    id: 'act-4',
    workload: 'Search Query Classifier',
    model: 'Gemini 2.0 Flash',
    tokens: '340K tokens',
    cost: '$64.20',
    status: 'Sample',
    updatedAt: 'Dec 18',
  },
]

/**
 * Displays a compact list of recent workload estimates using static sample data.
 */
function RecentActivity() {
  return (
    <section className="flex flex-col rounded-xl border border-slate-200 bg-white shadow-xs">
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-slate-400" />
          <h2 className="text-base font-semibold text-slate-900">
            Recent Activity
          </h2>
        </div>
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
          Demo entries
        </span>
      </div>

      <ul className="divide-y divide-slate-100">
        {DEMO_ACTIVITIES.map((entry) => (
          <li
            key={entry.id}
            className="flex items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-slate-50"
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-slate-900">
                {entry.workload}
              </p>
              <p className="mt-0.5 truncate text-xs text-slate-500">
                {entry.model} &middot; {entry.tokens}
              </p>
            </div>

            <div className="shrink-0 text-right">
              <p className="text-sm font-semibold text-slate-900">{entry.cost}</p>
              <p className="mt-0.5 text-xs text-slate-400">{entry.updatedAt}</p>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-auto border-t border-slate-100 px-5 py-3">
        <p className="text-xs text-slate-500">
          Placeholder records shown until live estimates are connected.
        </p>
      </div>
    </section>
  )
}

export default RecentActivity
