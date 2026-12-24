import { useNavigate } from 'react-router-dom'
import {
  Activity,
  ArrowDownToLine,
  ArrowUpFromLine,
  Calculator,
  DollarSign,
  Info,
} from 'lucide-react'
import Button from '../components/common/Button'
import CostChart from '../components/dashboard/CostChart'
import RecentActivity from '../components/dashboard/RecentActivity'
import StatCard from '../components/dashboard/StatCard'

// Static demonstration metrics matching the Phase 2 specification.
// These are sample values only and do not represent actual API usage.
const DASHBOARD_METRICS = [
  {
    id: 'total-spending',
    title: 'Total AI Spending',
    value: '$1,240.50',
    badge: 'Sample',
    description: 'Estimated monthly total',
    icon: DollarSign,
    iconTone: 'indigo',
  },
  {
    id: 'total-requests',
    title: 'Total Requests',
    value: '48,250',
    badge: 'Sample',
    description: 'Monthly API calls',
    icon: Activity,
    iconTone: 'emerald',
  },
  {
    id: 'input-tokens',
    title: 'Input Tokens',
    value: '2.4M',
    badge: 'Sample',
    description: 'Prompt token volume',
    icon: ArrowDownToLine,
    iconTone: 'sky',
  },
  {
    id: 'output-tokens',
    title: 'Output Tokens',
    value: '1.8M',
    badge: 'Sample',
    description: 'Completion token volume',
    icon: ArrowUpFromLine,
    iconTone: 'violet',
  },
]

function Dashboard() {
  const navigate = useNavigate()

  return (
    <div className="space-y-6">
      {/* Clear notice that all figures below are static demonstration data */}
      <div className="flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-sm text-amber-900 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2.5">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <p className="leading-relaxed">
            <span className="font-semibold">Demonstration data:</span> Metrics,
            chart values, and activity entries shown here are static sample
            placeholders — not live API usage or database records.
          </p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => navigate('/calculator')}
          className="shrink-0"
        >
          <Calculator className="h-3.5 w-3.5" />
          Open Calculator
        </Button>
      </div>

      {/* Dashboard heading row */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-slate-900">
            Overview
          </h2>
          <p className="text-sm text-slate-500">
            Snapshot of estimated LLM usage and spending for the current sample period.
          </p>
        </div>
        <span className="text-xs font-medium text-slate-400">
          Reporting period: Dec 2026 (Demo)
        </span>
      </div>

      {/* Four KPI statistics cards */}
      <section
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        aria-label="Key spending metrics"
      >
        {DASHBOARD_METRICS.map((metric) => (
          <StatCard
            key={metric.id}
            title={metric.title}
            value={metric.value}
            badge={metric.badge}
            description={metric.description}
            icon={metric.icon}
            iconTone={metric.iconTone}
          />
        ))}
      </section>

      {/* Main analytics grid: Spending chart + Recent activity */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="min-w-0 xl:col-span-2">
          <CostChart />
        </div>
        <div className="min-w-0">
          <RecentActivity />
        </div>
      </div>
    </div>
  )
}

export default Dashboard
