import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Calculator as CalculatorIcon } from 'lucide-react'
import Button from '../components/common/Button'

function Calculator() {
  const navigate = useNavigate()

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-8 shadow-xs">
      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
        <CalculatorIcon className="h-5 w-5" />
      </div>
      <h2 className="mt-4 text-xl font-semibold tracking-tight text-slate-900">
        Workload Calculator
      </h2>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-500">
        Placeholder page confirming that routing works. The interactive workload
        cost calculator will be built in the next task after you review and test
        the Dashboard.
      </p>
      <div className="mt-6">
        <Button variant="secondary" onClick={() => navigate('/')}>
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Button>
      </div>
    </section>
  )
}

export default Calculator
