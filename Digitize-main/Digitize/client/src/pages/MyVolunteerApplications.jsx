import { useEffect, useState } from 'react'
import { api } from '../api.js'
import BackButton from '../components/BackButton.jsx'

export default function MyVolunteerApplications() {
    const [applications, setApplications] = useState([])
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        fetchApplications()
    }, [])

    async function fetchApplications() {
        try {
            setLoading(true)
            const res = await api.get('/volunteers/my-applications')
            setApplications(res.data.applications || [])
        } catch (err) {
            console.error('Failed to load applications', err)
        } finally {
            setLoading(false)
        }
    }

    const getStatusColor = (status) => {
        switch (status) {
            case 'approved': return 'bg-green-100 text-green-800';
            case 'rejected': return 'bg-red-100 text-red-800';
            default: return 'bg-yellow-100 text-yellow-800';
        }
    }

    return (
        <div className="max-w-4xl mx-auto p-6">
            <BackButton className="mb-4" />
            <h1 className="text-3xl font-bold text-gray-900 mb-6">My Volunteer Applications</h1>

            {loading && <div>Loading...</div>}

            {!loading && applications.length === 0 && (
                <div className="text-center py-12 text-gray-500 bg-gray-50 rounded-lg border border-dashed">
                    You haven't applied for any volunteer positions yet.
                </div>
            )}

            <div className="space-y-4">
                {applications.map(app => (
                    <div key={app._id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex justify-between items-center">
                        <div>
                            <h3 className="text-lg font-bold text-gray-900">{app.event?.title}</h3>
                            <div className="text-sm text-gray-500 mt-1">
                                Applied on: {new Date(app.createdAt).toLocaleDateString()}
                            </div>
                            {app.requestedRole && (
                                <div className="mt-1 text-sm font-medium text-gray-700">
                                    Requested Role: {app.requestedRole}
                                </div>
                            )}
                            {app.assignedRole && (
                                <div className="mt-2 text-sm font-medium text-[#0b1224]">
                                    Assigned Role: {app.assignedRole}
                                </div>
                            )}
                            {app.notes && (
                                <div className="mt-1 text-sm text-gray-600 italic">
                                    Note: {app.notes}
                                </div>
                            )}
                            {app.statement && (
                                <div className="mt-2 text-sm text-gray-500 border-l-2 border-gray-200 pl-2">
                                    Your Statement: "{app.statement}"
                                </div>
                            )}
                        </div>
                        <div>
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase ${getStatusColor(app.status)}`}>
                                {app.status}
                            </span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
