import { useState } from 'react'
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom'
import ProtectedRoute from './components/auth/ProtectedRoute'
import Navbar from './components/common/Navbar'
import Sidebar from './components/common/Sidebar'
import { AuthProvider } from './context/AuthContext'
import Calculator from './pages/Calculator'
import Dashboard from './pages/Dashboard'
import LandingPage from './pages/LandingPage'
import Login from './pages/Login'
import ModelComparison from './pages/ModelComparison'
import Optimization from './pages/Optimization'
import Register from './pages/Register'
import Reports from './pages/Reports'
import Settings from './pages/Settings'
import './App.css'

const ROUTE_METADATA = {
  '/': {
    title: 'Dashboard',
    subtitle: 'AI spending overview and demonstration metrics',
  },
  '/dashboard': {
    title: 'Dashboard',
    subtitle: 'AI spending overview and demonstration metrics',
  },
  '/calculator': {
    title: 'Workload Calculator',
    subtitle: 'Estimate token volume and monthly LLM costs',
  },
  '/models': {
    title: 'Model Comparison',
    subtitle: 'Compare pricing across LLM providers',
  },
  '/optimization': {
    title: 'Optimization',
    subtitle: 'Identify opportunities to lower token spend',
  },
  '/reports': {
    title: 'Reports',
    subtitle: 'Review and export saved cost summaries',
  },
  '/settings': {
    title: 'Settings',
    subtitle: 'Manage application preferences',
  },
  '/landing': {
    title: 'Landing Page',
    subtitle: 'Public product introduction for TokenPilot',
  },
}

/**
 * Shared application layout shell wrapping workspace page routes.
 */
function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const location = useLocation()

  const pageMeta = ROUTE_METADATA[location.pathname] || {
    title: 'TokenPilot',
    subtitle: 'LLM cost management workspace',
  }

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar
          title={pageMeta.title}
          subtitle={pageMeta.subtitle}
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/calculator" element={<Calculator />} />
            <Route path="/models" element={<ModelComparison />} />
            <Route path="/optimization" element={<Optimization />} />
            <Route path="/reports" element={<Reports />} />
            <Route
              path="/settings"
              element={
                <ProtectedRoute>
                  <Settings />
                </ProtectedRoute>
              }
            />
            <Route path="/landing" element={<LandingPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  )
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="*" element={<AppLayout />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
