import { useState, useEffect } from 'react'
import { api } from '../../api.js'
import BackButton from '../../components/BackButton.jsx'

export default function AdminWorkshopProposals() {
    const [proposals, setProposals] = useState([])
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        fetchProposals()
    }, [])

    async function fetchProposals() {
        try {
            setLoading(true)
            const res = await api.get('/workshops/pending')
            setProposals(res.data)
        } catch (err) {
            console.error('Failed to fetch proposals', err)
        } finally {
            setLoading(false)
        }
    }

    async function handleApprove(id) {
        if (!confirm('Are you sure you want to approve this workshop? It will be published immediately.')) return
        try {
            await api.patch(`/workshops/${id}/approve`)
            alert('Workshop approved and published!')
            fetchProposals()
        } catch (err) {
            alert('Failed to approve workshop')
        }
    }

    async function handleReject(id) {
        const reason = prompt('Please enter a reason for rejection:')
        if (!reason) return
        try {
            await api.patch(`/workshops/${id}/reject`, { reason })
            alert('Workshop rejected.')
            fetchProposals()
        } catch (err) {
            alert('Failed to reject workshop')
        }
    }

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-900">Skill Swap Proposals</h1>
                <button onClick={fetchProposals} className="text-sm text-blue-600 hover:underline">Refresh</button>
            </div>

            {loading && <div>Loading...</div>}

            {!loading && proposals.length === 0 && (
                <div className="text-center py-12 text-gray-500 bg-gray-50 rounded-lg border border-dashed">
                    No pending proposals found.
                </div>
            )}

            <div className="grid gap-6">
                {proposals.map(p => (
                    <div key={p._id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                        <div className="flex justify-between items-start">
                            <div>
                                <h2 className="text-xl font-bold text-gray-900">{p.title}</h2>
                                <p className="text-gray-600 mt-1">{p.description}</p>
                                <div className="mt-4 grid grid-cols-2 gap-x-8 gap-y-2 text-sm text-gray-600">
                                    <div><span className="font-semibold">Proposer:</span> {p.proposer?.name} ({p.proposer?.email})</div>
                                    <div><span className="font-semibold">Suggested Proctor:</span> {p.suggestedProctor?.name}</div>
                                    <div><span className="font-semibold">Dates:</span> {new Date(p.startDate).toLocaleString()} - {new Date(p.endDate).toLocaleString()}</div>
                                    <div>
                                        <span className="font-semibold">Certificate:</span>{' '}
                                        <a
                                            href={`http://localhost:4000${p.certificateUrl}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-blue-600 hover:underline"
                                        >
                                            View Document
                                        </a>
                                    </div>
                                </div>
                            </div>
                            <div className="flex flex-col gap-2">
                                <button
                                    onClick={() => handleApprove(p._id)}
                                    className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 text-sm font-medium"
                                >
                                    Approve
                                </button>
                                <button
                                    onClick={() => handleReject(p._id)}
                                    className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 text-sm font-medium"
                                >
                                    Reject
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
