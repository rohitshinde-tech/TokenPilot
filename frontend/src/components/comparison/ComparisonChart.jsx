import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatCurrency } from '../../utils/calculateCost'

function ComparisonTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) {
    return null
  }

  const inputValue = payload.find((item) => item.dataKey === 'inputCost')?.value ?? 0
  const outputValue = payload.find((item) => item.dataKey === 'outputCost')?.value ?? 0
  const totalValue = inputValue + outputValue

  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
      <p className="text-xs font-semibold text-slate-900">{label}</p>
      <div className="mt-1.5 space-y-1 text-xs tabular-nums">
        <p className="flex items-center justify-between gap-4 text-slate-600">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-blue-600" />
            Input Cost
          </span>
          <span className="font-medium text-slate-900">
            {formatCurrency(inputValue)}
          </span>
        </p>
        <p className="flex items-center justify-between gap-4 text-slate-600">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-slate-800" />
            Output Cost
          </span>
          <span className="font-medium text-slate-900">
            {formatCurrency(outputValue)}
          </span>
        </p>
        <p className="flex items-center justify-between gap-4 border-t border-slate-100 pt-1 font-semibold text-slate-900">
          <span>Total</span>
          <span>{formatCurrency(totalValue)}</span>
        </p>
      </div>
    </div>
  )
}

/**
 * Stacked bar chart comparing input and output monthly cost across selected models.
 */
function ComparisonChart({ results }) {
  const chartData = results.map((entry) => ({
    name: entry.model.name,
    inputCost: entry.inputCost,
    outputCost: entry.outputCost,
  }))

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Cost Comparison Chart
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Stacked monthly input and output cost by selected model (USD)
          </p>
        </div>
        <span className="w-fit rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
          Illustrative pricing
        </span>
      </div>

      <div className="mt-5 h-72 w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            margin={{ top: 10, right: 16, left: -8, bottom: 4 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#e2e8f0"
              vertical={false}
            />
            <XAxis
              dataKey="name"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#64748b', fontSize: 12 }}
              dy={6}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#64748b', fontSize: 12 }}
              tickFormatter={(value) => `$${value}`}
            />
            <Tooltip
              content={<ComparisonTooltip />}
              cursor={{ fill: '#f8fafc' }}
            />
            <Legend
              wrapperStyle={{ fontSize: '12px', paddingTop: '12px' }}
              formatter={(value) =>
                value === 'inputCost' ? 'Input Cost' : 'Output Cost'
              }
            />
            <Bar
              dataKey="inputCost"
              stackId="cost"
              fill="#2563eb"
              maxBarSize={56}
              isAnimationActive={false}
            />
            <Bar
              dataKey="outputCost"
              stackId="cost"
              fill="#1e293b"
              radius={[6, 6, 0, 0]}
              maxBarSize={56}
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}

export default ComparisonChart
