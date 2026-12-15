import { useEffect, useState } from 'react'
import { api } from '../../api.js'
import BackButton from '../../components/BackButton.jsx'

export default function AdminVolunteerManager() {
    const [events, setEvents] = useState([]) // Events accepting volunteers
    const [selectedEventIds, setSelectedEventIds] = useState([])
    const [applications, setApplications] = useState([])
    const [loading, setLoading] = useState(false)

    const [newRole, setNewRole] = useState({ title: '', description: '' })

    useEffect(() => {
        // Fetch events that accept volunteers
        fetchEvents()
    }, [])

    useEffect(() => {
        if (selectedEventIds.length > 0) {
            fetchAllApplications(selectedEventIds)
        } else {
            setApplications([])
        }
    }, [selectedEventIds])

    async function fetchEvents() {
        try {
            // Fetch all events to allow adding opportunities to any event
            console.log('Fetching events...')
            const res = await api.get('/public/events/search?q=')
            console.log('Events response:', res.data)
            setEvents(res.data.results || [])
        } catch (err) {
            console.error("Failed to fetch events", err)
        }
    }

    async function fetchAllApplications(eventIds) {
        try {
            setLoading(true)
            const promises = eventIds.map(id => api.get(`/volunteers/event/${id}`))
            const results = await Promise.all(promises)
            const allApps = results.flatMap(r => r.data.applications || [])
            setApplications(allApps)
        } catch (err) {
            // alert('Failed to fetch applications')
        } finally {
            setLoading(false)
        }
    }

    async function updateStatus(appId, status, role = '') {
        try {
            await api.patch(`/volunteers/${appId}`, { status, assignedRole: role })
            // Refresh
            fetchAllApplications(selectedEventIds)
        } catch (err) {
            alert('Failed to update status')
        }
    }

    async function addRole() {
        if (selectedEventIds.length === 0 || !newRole.title) return alert('Please select at least one event and enter role title')
        try {
            const promises = selectedEventIds.map(eventId =>
                api.post('/volunteers/role', {
                    eventId,
                    title: newRole.title,
                    description: newRole.description
                })
            )
            await Promise.all(promises)
            alert('Role added successfully to selected events!')
            setNewRole({ title: '', description: '' })
            fetchEvents() // Refresh to show new roles
        } catch (err) {
            alert('Failed to add role')
        }
    }

    async function toggleRole(eventId, roleId) {
        try {
            await api.patch('/volunteers/role/toggle', { eventId, roleId })
            fetchEvents() // Refresh to update status
        } catch (err) {
            alert('Failed to update role status')
        }
    }

    const toggleEvent = (eventId) => {
        setSelectedEventIds(prev =>
            prev.includes(eventId)
                ? prev.filter(id => id !== eventId)
                : [...prev, eventId]
        )
    }

    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold mb-6">Volunteer Management</h1>

            <div className="mb-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1 bg-white p-4 rounded-lg border border-gray-200 h-96 overflow-y-auto">
                    <h3 className="font-bold text-gray-900 mb-3 sticky top-0 bg-white pb-2 border-b">Select Events</h3>
                    <div className="space-y-2">
                        {events.map(e => (
                            <label key={e._id} className="flex items-start gap-3 p-2 hover:bg-gray-50 rounded cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={selectedEventIds.includes(e._id)}
                                    onChange={() => toggleEvent(e._id)}
                                    className="mt-1"
                                />
                                <div>
                                    <div className="text-sm font-medium text-gray-900">
                                        {e.title}
                                        <span className="ml-2 text-xs px-1.5 py-0.5 rounded bg-gray-100 text-gray-600 capitalize border border-gray-200">
                                            {e.type}
                                        </span>
                                    </div>
                                    <div className="text-xs text-gray-500">{new Date(e.startDate).toLocaleDateString()}</div>
                                </div>
                            </label>
                        ))}
                        {events.length === 0 && <div className="text-sm text-gray-500">No events found.</div>}
                    </div>
                </div>

                <div className="lg:col-span-2">
                    {selectedEventIds.length > 0 && (
                        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 mb-6">
                            <h3 className="text-sm font-bold text-gray-900 mb-3">Manage Opportunities</h3>

                            {/* List existing roles for selected events */}
                            <div className="mb-4 space-y-2">
                                {selectedEventIds.map(eventId => {
                                    const event = events.find(e => e._id === eventId)
                                    if (!event || !event.volunteerRoles?.length) return null
                                    return (
                                        <div key={eventId} className="bg-white p-3 rounded border border-gray-200">
                                            <div className="font-medium text-sm text-gray-900 mb-2">{event.title}</div>
                                            <div className="space-y-2">
                                                {event.volunteerRoles.map(role => (
                                                    <div key={role._id} className="flex items-center justify-between text-sm">
                                                        <div>
                                                            <span className="font-medium">{role.title}</span>
                                                            <span className={`ml-2 text-xs px-1.5 py-0.5 rounded ${role.isOpen ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                                                {role.isOpen ? 'Open' : 'Closed'}
                                                            </span>
                                                        </div>
                                                        <button
                                                            onClick={() => toggleRole(eventId, role._id)}
                                                            className="text-xs text-blue-600 hover:underline"
                                                        >
                                                            {role.isOpen ? 'Close' : 'Re-open'}
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>

                            <div className="border-t border-gray-200 pt-4">
                                <h4 className="text-xs font-bold text-gray-700 mb-2 uppercase">Add New Role</h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <input
                                        type="text"
                                        placeholder="Role Title (e.g. Usher)"
                                        value={newRole.title}
                                        onChange={e => setNewRole({ ...newRole, title: e.target.value })}
                                        className="w-full border rounded px-3 py-2 text-sm"
                                    />
                                    <input
                                        type="text"
                                        placeholder="Description (Optional)"
                                        value={newRole.description}
                                        onChange={e => setNewRole({ ...newRole, description: e.target.value })}
                                        className="w-full border rounded px-3 py-2 text-sm"
                                    />
                                </div>
                                <button
                                    onClick={addRole}
                                    className="mt-3 w-full bg-[#0b1224] text-white py-2 rounded text-sm hover:bg-[#151b30]"
                                >
                                    Add Opportunity
                                </button>
                            </div>
                        </div>
                    )}
                    {selectedEventIds.length === 0 && (
                        <div className="bg-gray-50 p-8 rounded-lg border border-dashed text-center text-gray-500 mb-6">
                            Select events from the list to manage opportunities.
                        </div>
                    )}

                    {selectedEventIds.length > 0 && (
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
                                <h3 className="font-bold text-gray-900">Applications</h3>
                            </div>
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Event</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Student</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Role</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {applications.map(app => (
                                        <tr key={app._id}>
                                            <td className="px-6 py-4">
                                                <div className="text-sm font-medium text-gray-900">{events.find(e => e._id === app.event)?.title || 'Unknown Event'}</div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="text-sm font-medium text-gray-900">{app.student?.name}</div>
                                                <div className="text-sm text-gray-500">{app.student?.email}</div>
                                                {app.statement && (
                                                    <div className="mt-1 text-xs text-gray-600 italic border-l-2 border-gray-300 pl-2">
                                                        "{app.statement}"
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2 py-1 text-xs rounded-full font-semibold capitalize
                                                    ${app.status === 'approved' ? 'bg-green-100 text-green-800' :
                                                        app.status === 'rejected' ? 'bg-red-100 text-red-800' :
                                                            'bg-yellow-100 text-yellow-800'}`}>
                                                    {app.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="text-sm text-gray-900">{app.assignedRole || '-'}</div>
                                                {app.requestedRole && <div className="text-xs text-gray-500">Req: {app.requestedRole}</div>}
                                            </td>
                                            <td className="px-6 py-4">
                                                {app.status === 'pending' && (
                                                    <div className="flex gap-2">
                                                        <button
                                                            onClick={() => {
                                                                const role = prompt("Enter role:", app.requestedRole || "Volunteer");
                                                                if (role) updateStatus(app._id, 'approved', role);
                                                            }}
                                                            className="text-green-600 hover:text-green-900 text-sm font-medium"
                                                        >
                                                            Approve
                                                        </button>
                                                        <button
                                                            onClick={() => updateStatus(app._id, 'rejected')}
                                                            className="text-red-600 hover:text-red-900 text-sm font-medium"
                                                        >
                                                            Reject
                                                        </button>
                                                    </div>
                                                )}
                                                {app.status === 'approved' && (
                                                    <button
                                                        onClick={() => {
                                                            const role = prompt("Update role:", app.assignedRole);
                                                            if (role) updateStatus(app._id, 'approved', role);
                                                        }}
                                                        className="text-blue-600 hover:text-blue-900 text-sm"
                                                    >
                                                        Edit
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                    {applications.length === 0 && (
                                        <tr>
                                            <td colSpan="5" className="px-6 py-12 text-center text-gray-500">No applications found for selected events.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
