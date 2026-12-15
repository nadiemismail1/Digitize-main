import { useEffect, useState } from 'react'
import { api } from '../api'
import { useAuth } from '../hooks/useAuth.js'
import BackButton from '../components/BackButton.jsx'

export default function MyRegistrations() {
  const { user, refreshUser } = useAuth()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [regs, setRegs] = useState([])
  const [hasFetched, setHasFetched] = useState(false)
  const totalRefunded = regs.reduce((sum, r) => sum + Number(r.refundAmount || 0), 0)

  const fetchRegs = async () => {
    if (!user?.email && !user?.universityId) {
      setError('Unable to load registrations: missing email or university ID on your account')
      return
    }
    setLoading(true)
    setError('')
    setMessage('')
    try {
      const params = new URLSearchParams()
      if (user?.email) params.append('email', user.email)
      if (user?.universityId) params.append('universityId', user.universityId)
      const res = await api.get(`/public/events/my-registrations?${params.toString()}`)
      setRegs(res.data.registrations || [])
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load registrations')
    } finally {
      setLoading(false)
      setHasFetched(true)
    }
  }

  useEffect(() => {
    if (user?.email || user?.universityId) {
      fetchRegs()
    }
  }, [user])

  const formatDate = (d) => new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })

  return (
    <div className="max-w-4xl mx-auto p-6">
      <BackButton className="mb-4" />
      <h1 className="text-2xl font-semibold mb-4">My Workshop/Trip Registrations</h1>
      {user && ['student', 'staff', 'ta', 'professor'].includes(user.role) && (
        <div className="mb-4 text-sm text-gray-700">Wallet Balance: <b className="text-green-700">{Number(user.walletBalance || 0).toLocaleString()} {import.meta.env.VITE_CURRENCY || 'USD'}</b></div>
      )}
      {(['student', 'staff', 'ta', 'professor'].includes(user?.role)) && (
        <div className="bg-white p-4 rounded-md shadow mb-6 text-sm">
          <div className="flex items-center gap-6">
            <div>Current Wallet: <b className="text-green-700">{Number(user?.walletBalance || 0).toLocaleString()} {import.meta.env.VITE_CURRENCY || 'USD'}</b></div>
            <div>Total Refunded: <b className="text-green-700">{Number(totalRefunded || 0).toLocaleString()} {import.meta.env.VITE_CURRENCY || 'USD'}</b></div>
          </div>
        </div>
      )}

      <div className="bg-white p-4 rounded-md shadow mb-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <p className="text-sm text-gray-700">Registrations are automatically loaded for your account.</p>
            <p className="text-xs text-gray-500">
              {user?.email && <span className="mr-2">Email: {user.email}</span>}
              {user?.universityId && <span>ID: {user.universityId}</span>}
            </p>
          </div>
          <button
            onClick={fetchRegs}
            disabled={loading}
            className="bg-[#0b1224] text-white px-4 py-2 rounded disabled:opacity-50"
          >
            {loading ? 'Loading...' : 'Refresh'}
          </button>
        </div>
      </div>

      {error && <div className="text-red-600 mb-4">{error}</div>}
      {message && <div className="text-green-600 mb-4">{message}</div>}

      {!loading && regs.length > 0 && (
        <div className="grid grid-cols-1 gap-4">
          {regs.map(r => (
            <div key={r._id} className="bg-white p-4 rounded shadow">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium">{r.event?.title}</div>
                  <div className="text-xs text-gray-600">
                    {r.event?.type} • {r.event?.location || 'TBD'} • {r.event?.startDate && formatDate(r.event?.startDate)}
                    {r.seatNumber && <span className="ml-2 font-semibold text-blue-600">Seat: {r.seatNumber}</span>}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-700">{r.role?.toUpperCase()}</span>
                  {r.refundedAt && (
                    <span className="text-xs text-green-700">Refunded {Number(r.refundAmount || 0).toLocaleString()} {import.meta.env.VITE_CURRENCY || 'USD'} on {new Date(r.refundedAt).toLocaleDateString()}</span>
                  )}
                  {(() => {
                    const start = r.event?.startDate ? new Date(r.event.startDate) : null
                    const twoWeeksMs = 14 * 24 * 60 * 60 * 1000
                    const canCancel = start && (start.getTime() - Date.now() >= twoWeeksMs) && r.paymentStatus === 'paid' && Number(r.amount || 0) > 0 && !r.refundedAt
                    return canCancel ? (
                      <button
                        className="text-xs px-2 py-1 bg-red-600 text-white rounded"
                        onClick={async () => {
                          try {
                            setError('')
                            setMessage('')
                            await api.post(`/payments/registrations/${r._id}/cancel`)
                            setMessage('Registration cancelled and refunded to wallet')
                            await fetchRegs()
                            await refreshUser()
                          } catch (err) {
                            setError(err?.response?.data?.message || 'Unable to cancel registration')
                          }
                        }}
                      >
                        Cancel & Refund
                      </button>
                    ) : null
                  })()}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && regs.length === 0 && hasFetched && !error && (
        <div className="text-gray-600">No registrations found.</div>
      )}
    </div>
  )
}



