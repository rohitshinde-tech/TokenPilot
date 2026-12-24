import { useNavigate } from 'react-router-dom'
import { ArrowLeft, FileBarChart2 } from 'lucide-react'
import Button from '../components/common/Button'

function Reports() {
  const navigate = useNavigate()

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-8 shadow-xs">
      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
        <FileBarChart2 className="h-5 w-5" />
      </div>
      <h2 className="mt-4 text-xl font-semibold tracking-tight text-slate-900">
        Reports
      </h2>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-500">
        Placeholder page for reviewing saved cost reports once report views and
        backend persistence are implemented.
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

export default Reports
