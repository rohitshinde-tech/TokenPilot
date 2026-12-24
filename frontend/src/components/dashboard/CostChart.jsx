import { useState } from 'react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

// Static demonstration data for UI layout only (not live API usage).
const MONTHLY_SPEND_DATA = [
  { month: 'Jul', spending: 680 },
  { month: 'Aug', spending: 820 },
  { month: 'Sep', spending: 790 },
  { month: 'Oct', spending: 960 },
  { month: 'Nov', spending: 1125 },
  { month: 'Dec', spending: 1240.5 },
]

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) {
    return null
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-sm">
      <p className="text-xs font-medium text-slate-500">{label} (Demo)</p>
      <p className="mt-0.5 text-sm font-semibold text-slate-900">
        ${Number(payload[0].value).toLocaleString('en-US', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}
      </p>
    </div>
  )
}

/**
 * Monthly estimated AI spending chart built with Recharts.
 * Demonstrates React useState by toggling between Area and Bar views.
 */
function CostChart() {
  const [chartType, setChartType] = useState('area')

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Monthly Estimated Spending
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Sample 6-month cost trend across all LLM workloads (USD)
          </p>
        </div>

        <div
          className="inline-flex w-fit rounded-lg border border-slate-200 bg-slate-50 p-1"
          role="group"
          aria-label="Chart view selector"
        >
          <button
            type="button"
            onClick={() => setChartType('area')}
            className={`rounded-md px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
              chartType === 'area'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Area
          </button>
          <button
            type="button"
            onClick={() => setChartType('bar')}
            className={`rounded-md px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
              chartType === 'bar'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Bar
          </button>
        </div>
      </div>

      {/* Explicit pixel height is required so ResponsiveContainer measures reliably */}
      <div className="mt-6 h-72 w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          {chartType === 'area' ? (
            <AreaChart
              data={MONTHLY_SPEND_DATA}
              margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
            >
              <defs>
                <linearGradient id="tokenPilotSpendFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.18} />
                  <stop offset="95%" stopColor="#4f46e5" stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#64748b', fontSize: 12 }}
                dy={8}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#64748b', fontSize: 12 }}
                tickFormatter={(value) => `$${value}`}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="spending"
                stroke="#4f46e5"
                strokeWidth={2}
                fill="url(#tokenPilotSpendFill)"
                isAnimationActive={false}
              />
            </AreaChart>
          ) : (
            <BarChart
              data={MONTHLY_SPEND_DATA}
              margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#64748b', fontSize: 12 }}
                dy={8}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#64748b', fontSize: 12 }}
                tickFormatter={(value) => `$${value}`}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f1f5f9' }} />
              <Bar
                dataKey="spending"
                fill="#4f46e5"
                radius={[6, 6, 0, 0]}
                maxBarSize={48}
                isAnimationActive={false}
              />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
    </section>
  )
}

export default CostChart
