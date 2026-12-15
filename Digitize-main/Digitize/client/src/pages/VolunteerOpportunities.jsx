import { useEffect, useState } from 'react'
import { api } from '../api.js'
import BackButton from '../components/BackButton.jsx'
import { Link } from 'react-router-dom'

export default function VolunteerOpportunities() {
    const [events, setEvents] = useState([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [applying, setApplying] = useState(null) // eventId being applied to

    useEffect(() => {
        fetchOpportunities()
    }, [])

    async function fetchOpportunities() {
        try {
            setLoading(true)
            const res = await api.get('/volunteers/opportunities')
            setEvents(res.data.events || [])
        } catch (err) {
            setError('Failed to load opportunities')
        } finally {
            setLoading(false)
        }
    }

    async function apply(eventId, role = '') {
        if (!confirm('Are you sure you want to apply?')) return

        const statement = prompt("Please write a brief statement about why we should choose you (optional):")

        try {
            setApplying(role ? `${eventId}-${role}` : eventId)
            await api.post('/volunteers/apply', {
                eventId,
                requestedRole: role,
                statement: statement || ''
            })
            alert('Application submitted successfully!')
            // Refresh logic if needed, or just disable button locally
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to apply')
        } finally {
            setApplying(null)
        }
    }

    return (
        <div className="max-w-4xl mx-auto p-6">
            <BackButton className="mb-4" />
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-900">Volunteer Opportunities</h1>
                <Link to="/my-volunteer-applications" className="text-[#0b1224] hover:underline font-medium">
                    My Applications
                </Link>
            </div>

            {error && <div className="bg-red-50 text-red-700 p-4 rounded mb-4">{error}</div>}
            {loading && <div>Loading...</div>}

            {!loading && events.length === 0 && (
                <div className="text-center py-12 text-gray-500 bg-gray-50 rounded-lg border border-dashed">
                    No volunteer opportunities available at the moment.
                </div>
            )}

            <div className="grid gap-6">
                {events.map(event => (
                    <div key={event._id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                        <div className="mb-4">
                            <h2 className="text-xl font-bold text-gray-900 mb-2">{event.title}</h2>
                            <p className="text-gray-600 mb-4">{event.description}</p>
                            <div className="flex gap-4 text-sm text-gray-500">
                                <span>📅 {new Date(event.startDate).toLocaleDateString()}</span>
                                <span>📍 {event.location}</span>
                                <span className="capitalize">🏷️ {event.type}</span>
                            </div>
                        </div>

                        {event.volunteerRoles && event.volunteerRoles.length > 0 ? (
                            <div className="space-y-3">
                                <h3 className="text-sm font-semibold text-gray-900">Available Roles:</h3>
                                {event.volunteerRoles.map((role, idx) => (
                                    <div key={idx} className={`flex justify-between items-center p-3 rounded-lg border ${role.isOpen ? 'bg-gray-50 border-gray-100' : 'bg-gray-100 border-gray-200 opacity-60'}`}>
                                        <div>
                                            <div className="font-medium text-gray-900">{role.title}</div>
                                            {role.description && <div className="text-sm text-gray-500">{role.description}</div>}
                                        </div>
                                        {role.isOpen ? (
                                            <button
                                                onClick={() => apply(event._id, role.title)}
                                                disabled={applying === `${event._id}-${role.title}`}
                                                className="px-3 py-1.5 bg-white border border-[#0b1224] text-[#0b1224] text-sm rounded hover:bg-gray-50 disabled:opacity-50"
                                            >
                                                {applying === `${event._id}-${role.title}` ? 'Applying...' : 'Apply'}
                                            </button>
                                        ) : (
                                            <span className="px-3 py-1.5 bg-gray-200 text-gray-500 text-sm rounded cursor-not-allowed">
                                                Closed
                                            </span>
                                        )}
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="flex justify-end">
                                <button
                                    onClick={() => apply(event._id)}
                                    disabled={applying === event._id}
                                    className="px-4 py-2 bg-[#0b1224] text-white rounded-lg hover:bg-[#151b30] disabled:opacity-50"
                                >
                                    {applying === event._id ? 'Applying...' : 'Apply General'}
                                </button>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    )
}
