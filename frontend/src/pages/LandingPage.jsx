import { useNavigate } from 'react-router-dom'
import { ArrowRight, Globe } from 'lucide-react'
import Button from '../components/common/Button'

function LandingPage() {
  const navigate = useNavigate()

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-8 shadow-xs">
      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
        <Globe className="h-5 w-5" />
      </div>
      <h2 className="mt-4 text-xl font-semibold tracking-tight text-slate-900">
        Landing Page
      </h2>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-500">
        This placeholder route is reserved for the public TokenPilot product
        introduction page. It will be implemented in a later step of Phase 2.
      </p>
      <div className="mt-6">
        <Button variant="primary" onClick={() => navigate('/')}>
          Back to Dashboard
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </section>
  )
}

export default LandingPage
