import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatCurrency, formatNumber } from '../../utils/calculateCost'

function BreakdownTooltip({ active, payload }) {
  if (!active || !payload || payload.length === 0) {
    return null
  }

  const entry = payload[0].payload

  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-sm">
      <p className="text-xs font-medium text-slate-500">{entry.name}</p>
      <p className="mt-0.5 text-sm font-semibold tabular-nums text-slate-900">
        {formatCurrency(entry.cost)}
      </p>
      <p className="text-[11px] tabular-nums text-slate-500">
        {formatNumber(entry.tokens)} tokens
      </p>
    </div>
  )
}

/**
 * Shows the input vs. output cost split chart and step-by-step calculation details.
 */
function CostBreakdown({ result }) {
  if (!result) {
    return null
  }

  const chartData = [
    {
      name: 'Input Cost',
      cost: result.inputCost,
      tokens: result.totalInputTokens,
      color: '#2563eb',
    },
    {
      name: 'Output Cost',
      cost: result.outputCost,
      tokens: result.totalOutputTokens,
      color: '#1e293b',
    },
  ]

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Input / Output Breakdown
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Visual comparison and step-by-step token cost calculation
          </p>
        </div>
        <span className="w-fit rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
          {result.model.name}
        </span>
      </div>

      {/* Share bar */}
      <div className="mt-5">
        <div className="mb-2 flex items-center justify-between text-xs font-medium text-slate-600">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-blue-600" />
            Input ({result.inputCostShare.toFixed(1)}%)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-slate-800" />
            Output ({result.outputCostShare.toFixed(1)}%)
          </span>
        </div>

        <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
          {result.totalCost > 0 && (
            <>
              <div
                className="h-full bg-blue-600"
                style={{ width: `${result.inputCostShare}%` }}
              />
              <div
                className="h-full bg-slate-800"
                style={{ width: `${result.outputCostShare}%` }}
              />
            </>
          )}
        </div>
      </div>

      {/* Recharts bar comparison */}
      <div className="mt-5 h-52 w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            margin={{ top: 8, right: 16, left: -8, bottom: 0 }}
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
              content={<BreakdownTooltip />}
              cursor={{ fill: '#f8fafc' }}
            />
            <Bar
              dataKey="cost"
              radius={[6, 6, 0, 0]}
              maxBarSize={72}
              isAnimationActive={false}
            >
              {chartData.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Formula breakdown table */}
      <div className="mt-5 overflow-x-auto rounded-lg border border-slate-200">
        <table className="w-full min-w-[460px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 font-semibold tracking-wide text-slate-500 uppercase">
              <th className="px-4 py-2.5">Component</th>
              <th className="px-4 py-2.5">Calculation</th>
              <th className="px-4 py-2.5 text-right">Result</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-700">
            <tr>
              <td className="px-4 py-2.5 font-medium text-slate-900">
                Total Input Tokens
              </td>
              <td className="px-4 py-2.5 font-mono text-[11px] text-slate-500">
                {formatNumber(result.monthlyRequests)} ×{' '}
                {formatNumber(result.inputTokensPerRequest)}
              </td>
              <td className="px-4 py-2.5 text-right font-semibold tabular-nums text-slate-900">
                {formatNumber(result.totalInputTokens)}
              </td>
            </tr>
            <tr>
              <td className="px-4 py-2.5 font-medium text-slate-900">
                Total Output Tokens
              </td>
              <td className="px-4 py-2.5 font-mono text-[11px] text-slate-500">
                {formatNumber(result.monthlyRequests)} ×{' '}
                {formatNumber(result.outputTokensPerRequest)}
              </td>
              <td className="px-4 py-2.5 text-right font-semibold tabular-nums text-slate-900">
                {formatNumber(result.totalOutputTokens)}
              </td>
            </tr>
            <tr>
              <td className="px-4 py-2.5 font-medium text-slate-900">
                Input Cost
              </td>
              <td className="px-4 py-2.5 font-mono text-[11px] text-slate-500">
                ({formatNumber(result.totalInputTokens)} / 1,000,000) × $
                {result.model.inputPricePerMillion.toFixed(2)}
              </td>
              <td className="px-4 py-2.5 text-right font-semibold tabular-nums text-blue-700">
                {formatCurrency(result.inputCost)}
              </td>
            </tr>
            <tr>
              <td className="px-4 py-2.5 font-medium text-slate-900">
                Output Cost
              </td>
              <td className="px-4 py-2.5 font-mono text-[11px] text-slate-500">
                ({formatNumber(result.totalOutputTokens)} / 1,000,000) × $
                {result.model.outputPricePerMillion.toFixed(2)}
              </td>
              <td className="px-4 py-2.5 text-right font-semibold tabular-nums text-slate-900">
                {formatCurrency(result.outputCost)}
              </td>
            </tr>
            <tr className="bg-slate-50/80">
              <td className="px-4 py-3 font-semibold text-slate-900">
                Total Estimated Cost
              </td>
              <td className="px-4 py-3 font-mono text-[11px] text-slate-500">
                Input Cost + Output Cost
              </td>
              <td className="px-4 py-3 text-right text-sm font-semibold tabular-nums text-slate-900">
                {formatCurrency(result.totalCost)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default CostBreakdown
