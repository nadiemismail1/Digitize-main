import { useEffect, useState } from 'react'
import { api } from '../api.js'
import { useAuth } from '../hooks/useAuth.js'
import BackButton from '../components/BackButton.jsx'

export default function StudyRooms() {
    const { user } = useAuth()
    const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10))
    const [selectedBuilding, setSelectedBuilding] = useState(null) // 'B', 'C', 'D'
    const [sessions, setSessions] = useState([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [adminActivity, setAdminActivity] = useState([])
    const [viewMode, setViewMode] = useState(() => user?.role === 'admin' ? 'admin' : 'student')

    useEffect(() => {
        if (viewMode === 'student') {
            fetchSessions()
            // ensure daily slots exist
            api.post('/study-rooms/ensure', { date }).catch(() => { })
        } else if (viewMode === 'admin') {
            fetchAdminActivity()
        }
    }, [date, selectedBuilding, viewMode])

    async function fetchSessions() {
        try {
            setLoading(true)
            setError('')
            const res = await api.get('/study-rooms', { params: { date, building: selectedBuilding || undefined } })
            setSessions(res.data.sessions || [])
        } catch (err) {
            setError(err?.response?.data?.message || 'Failed to load study rooms')
        } finally {
            setLoading(false)
        }
    }

    async function fetchAdminActivity() {
        try {
            setLoading(true)
            const res = await api.get('/study-rooms/activity', { params: { date } })
            setAdminActivity(res.data.sessions || [])
        } catch (err) {
            setError(err?.response?.data?.message || 'Failed to load activity')
        } finally {
            setLoading(false)
        }
    }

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
            await api.post(`/study-rooms/${id}/book`)
            await fetchSessions()
        } catch (err) {
            alert(err?.response?.data?.message || 'Failed to book')
        }
    }

    async function cancel(id) {
        if (!window.confirm('Are you sure you want to cancel this booking?')) return
        try {
            await api.post(`/study-rooms/${id}/cancel`)
            if (viewMode === 'student') await fetchSessions()
            else await fetchAdminActivity()
        } catch (err) {
            alert(err?.response?.data?.message || 'Failed to cancel booking')
        }
    }

    // Group by room
    const groupedByRoom = sessions.reduce((acc, s) => {
        if (!acc[s.room]) acc[s.room] = []
        acc[s.room].push(s)
        return acc
    }, {})

    const buildings = ['B', 'C', 'D']

    return (
        <div className="max-w-6xl mx-auto p-6">
            <BackButton className="mb-4" />

            <div className="flex flex-col md:flex-row items-center justify-between mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Study Rooms</h1>
                    <p className="text-gray-600 mt-1">
                        {user?.role === 'admin' ? 'Monitor study room usage and bookings.' : 'Book a quiet space for your studies. Open 6 AM - 9 PM.'}
                    </p>
                </div>
            </div>

            <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-8">
                <div className="flex items-center gap-2">
                    <button onClick={() => shiftDay(-1)} className="p-2 rounded-full hover:bg-gray-100 text-gray-600">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                    </button>
                    <input
                        type="date"
                        value={date}
                        onChange={e => setDate(e.target.value)}
                        className="border-none bg-gray-50 rounded-lg px-4 py-2 font-medium text-gray-700 focus:ring-2 focus:ring-[#0b1224]"
                    />
                    <button onClick={() => shiftDay(1)} className="p-2 rounded-full hover:bg-gray-100 text-gray-600">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                    </button>
                    <button onClick={() => setDate(new Date().toISOString().slice(0, 10))} className="text-sm text-[#0b1224] font-medium hover:underline ml-2">
                        Today
                    </button>
                </div>
            </div>

            {error && <div className="bg-red-50 text-red-700 border border-red-200 rounded-lg p-4 mb-6">{error}</div>}
            {loading && <div className="text-center py-12 text-gray-500">Loading...</div>}

            {!loading && viewMode === 'student' && (
                <>
                    {/* Building Selection */}
                    {!selectedBuilding ? (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {buildings.map(b => (
                                <button
                                    key={b}
                                    onClick={() => setSelectedBuilding(b)}
                                    className="group relative overflow-hidden bg-white rounded-2xl shadow-sm border border-gray-200 hover:shadow-md transition-all text-left h-64 flex flex-col justify-end p-6"
                                >
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent z-10"></div>
                                    {/* Placeholder for building image/visual */}
                                    <div className="absolute inset-0 bg-gray-100 group-hover:scale-105 transition-transform duration-500 flex items-center justify-center text-9xl font-bold text-gray-200 select-none">
                                        {b}
                                    </div>

                                    <div className="relative z-20 text-white">
                                        <h3 className="text-3xl font-bold mb-1">Building {b}</h3>
                                        <p className="text-gray-200 text-sm">Quiet study zones • 5 Rooms</p>
                                    </div>
                                </button>
                            ))}
                        </div>
                    ) : (
                        <div>
                            <button
                                onClick={() => setSelectedBuilding(null)}
                                className="mb-6 flex items-center text-sm text-gray-600 hover:text-[#0b1224] transition-colors"
                            >
                                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                                Back to Buildings
                            </button>

                            <h2 className="text-2xl font-bold text-gray-900 mb-6">Building {selectedBuilding} <span className="text-gray-400 font-normal">/ Rooms</span></h2>

                            <div className="space-y-8">
                                {Object.keys(groupedByRoom).sort().map(room => (
                                    <div key={room} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                                        <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                                            <h3 className="font-semibold text-gray-800 text-lg">Room {room}</h3>
                                            <span className="text-xs font-medium px-2 py-1 bg-white border border-gray-200 rounded text-gray-500">Capacity: 4</span>
                                        </div>
                                        <div className="p-6">
                                            <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
                                                {groupedByRoom[room].map(s => {
                                                    const isMyBooking = s.isBooked && s.bookedBy && user && String(s.bookedBy) === String(user.id);
                                                    const isPast = new Date(s.start) < new Date();
                                                    const isBookedByOther = s.isBooked && !isMyBooking;

                                                    return (
                                                        <div key={s._id} className="flex-shrink-0 w-32">
                                                            <div className={`
                                                        rounded-lg border p-3 text-center transition-all
                                                        ${isPast
                                                                    ? 'bg-gray-50 border-gray-200 text-gray-400 cursor-not-allowed'
                                                                    : isMyBooking
                                                                        ? 'bg-green-50 border-green-200 ring-1 ring-green-500'
                                                                        : isBookedByOther
                                                                            ? 'bg-gray-100 border-gray-200 opacity-60 cursor-not-allowed'
                                                                            : 'bg-white border-gray-200 hover:border-[#0b1224] hover:shadow-sm cursor-pointer'
                                                                }
                                                    `}>
                                                                <div className="text-sm font-semibold mb-1">{fmtTime(s.start)}</div>

                                                                {isMyBooking ? (
                                                                    <div className="text-xs text-green-700 font-medium mb-2">My Booking</div>
                                                                ) : isBookedByOther ? (
                                                                    <div className="text-xs text-gray-500 mb-2">Booked</div>
                                                                ) : isPast ? (
                                                                    <div className="text-xs text-gray-400 mb-2">Expired</div>
                                                                ) : (
                                                                    <div className="text-xs text-green-600 mb-2">Available</div>
                                                                )}

                                                                {isMyBooking ? (
                                                                    <button
                                                                        onClick={() => cancel(s._id)}
                                                                        className="w-full py-1 bg-white border border-red-200 text-red-600 text-xs rounded hover:bg-red-50"
                                                                    >
                                                                        Cancel
                                                                    </button>
                                                                ) : !isBookedByOther && !isPast && (
                                                                    <button
                                                                        onClick={() => book(s._id)}
                                                                        className="w-full py-1 bg-[#0b1224] text-white text-xs rounded hover:bg-[#151b30]"
                                                                    >
                                                                        Book
                                                                    </button>
                                                                )}
                                                            </div>
                                                        </div>
                                                    )
                                                })}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                {Object.keys(groupedByRoom).length === 0 && (
                                    <div className="text-center py-12 text-gray-500 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                                        No rooms available for this building on this date.
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </>
            )}

            {!loading && viewMode === 'admin' && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {adminActivity.map(s => (
                                    <tr key={s._id}>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            {new Date(s.start).toLocaleString()}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            Building {s.building} - Room {s.room}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900">{s.studentName || 'N/A'}</div>
                                            <div className="text-sm text-gray-500">{s.studentId || s.bookedBy?.universityId}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                            <button onClick={() => cancel(s._id)} className="text-red-600 hover:text-red-900">Cancel Booking</button>
                                        </td>
                                    </tr>
                                ))}
                                {adminActivity.length === 0 && (
                                    <tr>
                                        <td colSpan="4" className="px-6 py-12 text-center text-gray-500">No activity found for this date.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    )
}
