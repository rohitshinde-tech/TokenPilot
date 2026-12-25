import { useNavigate } from 'react-router-dom'
import { Calculator, Info } from 'lucide-react'
import Button from '../components/common/Button'
import StatCard from '../components/common/StatCard'
import ModelUsage from '../components/dashboard/ModelUsage'
import RecentActivity from '../components/dashboard/RecentActivity'
import SpendingChart from '../components/dashboard/SpendingChart'
import {
  modelUsageData,
  recentActivityData,
  spendingData,
  statsData,
} from '../data/dashboardData'

/**
 * Main TokenPilot Dashboard page composing reusable common and dashboard components.
 * All metrics, chart points, model shares, and table rows are static demo data.
 */
function Dashboard() {
  const navigate = useNavigate()

  return (
    <div className="space-y-6">
      {/* Clear demonstration data disclaimer */}
      <div className="flex flex-col gap-3 rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-3 text-sm text-blue-900 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2.5">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
          <p className="leading-relaxed">
            <span className="font-semibold">Demonstration data:</span> All
            statistics, spending trends, model shares, and activity entries are
            static placeholders — no backend, database, or live AI API is
            connected.
          </p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => navigate('/calculator')}
          className="shrink-0"
        >
          <Calculator className="h-3.5 w-3.5" />
          Calculator (Next Task)
        </Button>
      </div>

      {/* Section header */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-slate-900">
            Overview
          </h2>
          <p className="text-sm text-slate-500">
            Illustrative summary of LLM spending, request volume, and token
            usage.
          </p>
        </div>
        <span className="text-xs font-medium text-slate-400">
          Sample Period: Jan – Jun
        </span>
      </div>

      {/* Four reusable StatCard components rendered via Array.map() */}
      <section
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        aria-label="Key spending metrics"
      >
        {statsData.map((stat) => (
          <StatCard
            key={stat.id}
            title={stat.title}
            value={stat.value}
            icon={stat.icon}
            change={stat.change}
            description={stat.description}
            iconTone={stat.iconTone}
          />
        ))}
      </section>

      {/* Spending line chart + Model usage breakdown */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="min-w-0 xl:col-span-2">
          <SpendingChart data={spendingData} />
        </div>
        <div className="min-w-0">
          <ModelUsage models={modelUsageData} />
        </div>
      </div>

      {/* Full-width responsive recent activity table */}
      <RecentActivity activities={recentActivityData} />
    </div>
  )
}

export default Dashboard
