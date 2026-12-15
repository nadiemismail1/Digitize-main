import { useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { useNavigate } from 'react-router-dom'
import { Link } from 'react-router-dom'
import BackButton from '../components/BackButton.jsx'

export default function Login() {
  const { login } = useAuth()
  const nav = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    try {
      const user = await login(email, password)
      const role = user?.role
      if (role === 'vendor') nav('/dashboard/vendor')
      else if (role === 'student') nav('/dashboard/student')
      else if (role === 'staff') nav('/dashboard/staff')
      else if (role === 'ta') nav('/dashboard/ta')
      else if (role === 'professor') nav('/dashboard/professor')
      else if (role === 'admin') nav('/admin')
      else if (role === 'eventOffice') nav('/events-office')
      else nav('/')
    } catch (err) {
      setError(err?.response?.data?.message || 'Login failed')
    }
  }

  return (
    <div className="w-full">
      <div className="grid lg:grid-cols-2 min-h-[75vh] bg-white overflow-hidden rounded-2xl shadow-2xl border border-gray-200">
        <div className="hidden lg:block bg-gradient-to-br from-blue-600 via-purple-600 to-blue-800 text-white p-10 relative">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.15),transparent_35%),radial-gradient(circle_at_80%_0%,rgba(255,255,255,0.12),transparent_30%)]" />
          <div className="relative space-y-8">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-white/70">Welcome back</p>
              <h2 className="text-3xl font-semibold mt-2">Campus Events Hub</h2>
              <p className="mt-3 text-white/80 max-w-lg">Sign in to manage events, registrations, vendors, and feedback across the campus community.</p>
            </div>
            <div className="space-y-3">
              {['Multi-role dashboards', 'Instant notifications', 'Event analytics', 'Secure payments'].map(item => (
                <div key={item} className="flex items-center gap-3 text-sm text-white/90">
                  <span className="h-2 w-2 rounded-full bg-white/80" />
                  {item}
                </div>
              ))}
            </div>
            <div className="rounded-xl bg-white/10 border border-white/15 p-4">
              <p className="text-sm text-white/80">Need an account?</p>
              <Link to="/register" className="text-white font-semibold hover:underline">Create one here</Link>
            </div>
          </div>
        </div>

        <div className="p-8 sm:p-10 flex flex-col justify-center bg-white">
          <div className="max-w-md w-full mx-auto">
            <div className="mb-6">
              <BackButton className="mb-4" />
              <p className="text-sm uppercase tracking-[0.25em] text-gray-500">Login</p>
              <h1 className="text-2xl font-semibold text-gray-900 mt-2">Welcome back</h1>
              <p className="text-sm text-gray-600 mt-1">Access your dashboard to manage events, registrations, and more.</p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm text-gray-700">Email</label>
                <input className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 placeholder-gray-500 bg-white" placeholder="you@guc.edu.eg" value={email} onChange={e => setEmail(e.target.value)} />
              </div>
              <div className="space-y-2">
                <label className="text-sm text-gray-700">Password</label>
                <input className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 placeholder-gray-500 bg-white" type="password" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} />
              </div>
              {error && <div className="text-red-600 text-sm">{error}</div>}
              <button className="w-full py-3 rounded-lg bg-[#0b1224] hover:bg-[#151b30] text-white font-semibold transition-colors shadow-lg shadow-blue-900/20" type="submit">Login</button>
            </form>
            <p className="text-sm text-gray-600 mt-4">New to Campus Events? <Link to="/register" className="text-[#0b1224] font-semibold hover:underline">Create an account</Link></p>
          </div>
        </div>
      </div>
    </div>
  )
}
