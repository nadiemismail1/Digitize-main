import { useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { useNavigate, Link } from 'react-router-dom'
import BackButton from '../components/BackButton.jsx'

export default function Register() {
  const { register } = useAuth()
  const nav = useNavigate()
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('student')
  const [studentOrStaffId, setStudentOrStaffId] = useState('')
  const [companyName, setCompanyName] = useState('')
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    try {
      const payload = { email, password, role }
      if (role === 'vendor') {
        payload.companyName = companyName
      } else {
        payload.firstName = firstName
        payload.lastName = lastName
        payload.studentOrStaffId = studentOrStaffId
      }
      const user = await register(payload)
      // If vendor registers successfully, redirect to pending approval page
      if (role === 'vendor') {
        nav('/vendor-pending-approval')
      } else {
        nav('/login')
      }
    } catch (err) {
      setError(err?.response?.data?.message || 'Register failed')
    }
  }

  return (
    <div className="w-full">
      <div className="grid lg:grid-cols-2 min-h-[75vh] bg-white overflow-hidden rounded-2xl shadow-2xl border border-gray-200">
        <div className="hidden lg:block bg-gradient-to-br from-emerald-500 via-blue-600 to-purple-700 text-white p-10 relative">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.15),transparent_35%),radial-gradient(circle_at_80%_0%,rgba(255,255,255,0.12),transparent_30%)]" />
          <div className="relative space-y-8">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-white/70">Join the platform</p>
              <h2 className="text-3xl font-semibold mt-2">Campus Events Community</h2>
              <p className="mt-3 text-white/80 max-w-lg">Create an account tailored to your role: student, staff, faculty, vendors, or events office partners.</p>
            </div>
            <div className="space-y-3">
              {['Role-based permissions', 'Vendor onboarding', 'Wallet + payments', 'Feedback & analytics'].map(item => (
                <div key={item} className="flex items-center gap-3 text-sm text-white/90">
                  <span className="h-2 w-2 rounded-full bg-white/80" />
                  {item}
                </div>
              ))}
            </div>
            <div className="rounded-xl bg-white/10 border border-white/15 p-4">
              <p className="text-sm text-white/80">Already have an account?</p>
              <Link to="/login" className="text-white font-semibold hover:underline">Log in here</Link>
            </div>
          </div>
        </div>

        <div className="p-8 sm:p-10 flex flex-col justify-center bg-white">
          <div className="max-w-md w-full mx-auto">
            <div className="mb-6">
              <BackButton className="mb-4" />
              <p className="text-sm uppercase tracking-[0.25em] text-gray-500">Register</p>
              <h1 className="text-2xl font-semibold text-gray-900 mt-2">Create your account</h1>
              <p className="text-sm text-gray-600 mt-1">Pick your role to personalize your campus events experience.</p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm text-gray-700">Role</label>
                <select className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white" value={role} onChange={e => setRole(e.target.value)}>
                  <option value="student">Student</option>
                  <option value="staff">Staff</option>
                  <option value="ta">TA</option>
                  <option value="professor">Professor</option>
                  <option value="vendor">Vendor</option>
                </select>
              </div>

              {role === 'vendor' ? (
                <div className="space-y-2">
                  <label className="text-sm text-gray-700">Company name</label>
                  <input className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 placeholder-gray-500 bg-white" placeholder="Your company" value={companyName} onChange={e => setCompanyName(e.target.value)} />
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm text-gray-700">First name</label>
                    <input className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 placeholder-gray-500 bg-white" placeholder="First name" value={firstName} onChange={e => setFirstName(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm text-gray-700">Last name</label>
                    <input className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 placeholder-gray-500 bg-white" placeholder="Last name" value={lastName} onChange={e => setLastName(e.target.value)} />
                  </div>
                  <div className="sm:col-span-2 space-y-2">
                    <label className="text-sm text-gray-700">Student/Staff ID</label>
                    <input className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 placeholder-gray-500 bg-white" placeholder="ID number" value={studentOrStaffId} onChange={e => setStudentOrStaffId(e.target.value)} />
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <label className="text-sm text-gray-700">Email</label>
                <input className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 placeholder-gray-500 bg-white" placeholder="email" value={email} onChange={e => setEmail(e.target.value)} />
              </div>
              <div className="space-y-2">
                <label className="text-sm text-gray-700">Password</label>
                <input className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 placeholder-gray-500 bg-white" type="password" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} />
              </div>
              {error && <div className="text-red-600 text-sm">{error}</div>}
              <button className="w-full py-3 rounded-lg bg-[#0b1224] hover:bg-[#151b30] text-white font-semibold transition-colors shadow-lg shadow-blue-900/20" type="submit">Create account</button>
            </form>
            <p className="text-sm text-gray-600 mt-4">Already registered? <Link to="/login" className="text-[#0b1224] font-semibold hover:underline">Log in</Link></p>
          </div>
        </div>
      </div>
    </div>
  )
}
