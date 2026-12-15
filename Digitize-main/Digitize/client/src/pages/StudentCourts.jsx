import { useEffect, useState } from 'react'
import { api } from '../api.js'
import { useAuth } from '../hooks/useAuth.js'
import BackButton from '../components/BackButton.jsx'

export default function StudentCourts() {
  const { user } = useAuth()
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [court, setCourt] = useState('all')
  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchSessions()
    // ensure daily slots exist
    api.post('/courts/ensure', {}, { params: { date } }).catch(() => { })
  }, [date, court])

  async function fetchSessions() {
    try {
      setLoading(true)
      setError('')
      const res = await api.get('/courts', { params: { date, court: court === 'all' ? undefined : court } })
      setSessions(res.data.sessions || [])
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load courts')
    } finally {
      setLoading(false)
    }
  }

  const courts = ['basketball', 'football', 'tennis']
  function shiftDay(offset) {
    const d = new Date(date)
    d.setDate(d.getDate() + offset)
    setDate(d.toISOString().slice(0, 10))
  }

  function fmtTime(iso) {
    const d = new Date(iso)
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  async function book(id) {
    try {
      await api.post(`/courts/${id}/book`)
      await fetchSessions()
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to book')
    }
  }

  async function cancel(id) {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return
    try {
      await api.post(`/courts/${id}/cancel`)
      await fetchSessions()
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to cancel booking')
    }
  }

  // Group by court
  const grouped = sessions.reduce((acc, s) => {
    if (!acc[s.court]) acc[s.court] = []
    acc[s.court].push(s)
    return acc
  }, {})

  return (
    <div className="max-w-5xl mx-auto p-6">
      <BackButton className="mb-4" />
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Courts</h1>
          <p className="text-sm text-gray-600">Book hourly sessions. Booked sessions are blurred and unavailable.</p>
        </div>
        <div className="flex gap-3 items-center">
          <button onClick={() => shiftDay(-1)} className="px-3 py-2 rounded bg-gray-100 hover:bg-gray-200">Prev</button>
          <input type="date" value={date} onChange={e => setDate(e.target.value)} className="border rounded px-3 py-2" />
          <button onClick={() => setDate(new Date().toISOString().slice(0, 10))} className="px-3 py-2 rounded bg-gray-100 hover:bg-gray-200">Today</button>
          <button onClick={() => shiftDay(1)} className="px-3 py-2 rounded bg-gray-100 hover:bg-gray-200">Next</button>
          <select value={court} onChange={e => setCourt(e.target.value)} className="border rounded px-3 py-2">
            <option value="all">All Courts</option>
            {courts.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
          </select>
        </div>
      </div>

      {error && <div className="bg-red-100 text-red-700 border border-red-300 rounded p-3 mb-4">{error}</div>}
      {loading && <div>Loading...</div>}

      {!loading && courts.filter(c => court === 'all' || c === court).map(c => (
        <div key={c} className="mb-8">
          <h2 className="text-lg font-semibold text-gray-800 mb-3">{c.charAt(0).toUpperCase() + c.slice(1)}</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {(grouped[c] || []).map(s => {
              const isMyBooking = s.isBooked && s.bookedBy && user && String(s.bookedBy) === String(user.id);
              const isPast = new Date(s.start) < new Date();
              return (
                <div key={s._id} className={`border rounded p-3 text-center ${isPast ? 'opacity-30 bg-gray-100 cursor-not-allowed' :
                    s.isBooked && !isMyBooking ? 'opacity-50 bg-gray-100' : ''
                  }`}>
                  <div className="font-medium">{fmtTime(s.start)}</div>
                  <div className="text-xs text-gray-500">1 hour</div>
                  {s.isBooked ? (
                    <div className="mt-2">
                      <div className="text-xs font-semibold text-gray-700 mb-1">Booked</div>
                      {s.studentName && (
                        <div className="text-xs text-gray-600 mb-1">{s.studentName}</div>
                      )}
                      {s.studentGucId && (
                        <div className="text-xs text-gray-500">ID: {s.studentGucId}</div>
                      )}
                      {isMyBooking && (
                        <button
                          onClick={() => cancel(s._id)}
                          className="mt-2 w-full px-3 py-1 rounded text-white bg-red-600 hover:bg-red-700 text-xs"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  ) : (
                    <button
                      onClick={() => book(s._id)}
                      disabled={isPast}
                      className="mt-2 w-full px-3 py-1 rounded text-white bg-[#0b1224] hover:bg-[#151b30] disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isPast ? 'Past' : 'Book'}
                    </button>
                  )}
                </div>
              )
            })}
            {(grouped[c] || []).length === 0 && (
              <div className="text-sm text-gray-500">No sessions</div>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}


