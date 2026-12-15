import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api.js'

const statusStyles = {
  pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  approved: 'bg-blue-100 text-blue-800 border-blue-200',
  rejected: 'bg-red-100 text-red-700 border-red-200',
  applied: 'bg-green-100 text-green-700 border-green-200'
}

const formatDateTime = (value) => {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const formatFieldValue = (key, value) => {
  if (Array.isArray(value)) return value.join(', ')
  if (typeof value === 'number') return value.toLocaleString()
  if (value === null || value === undefined || value === '') return '—'
  if (key.toLowerCase().includes('date')) {
    return formatDateTime(value)
  }
  return String(value)
}

const fieldLabels = {
  title: 'Workshop Title',
  description: 'Short Description',
  shortDescription: 'Short Description',
  fullAgenda: 'Full Agenda',
  location: 'Location',
  facultyResponsible: 'Faculty Responsible',
  participatingProfessors: 'Participating Professors',
  requiredBudget: 'Required Budget (EGP)',
  fundingSource: 'Funding Source',
  extraResources: 'Extra Resources',
  capacity: 'Capacity',
  startDate: 'Start Date & Time',
  endDate: 'End Date & Time',
  registrationDeadline: 'Registration Deadline'
}

export default function ProfessorWorkshopEditRequests() {
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadRequests = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await api.get('/public/events/workshop-edit-requests/my')
      setRequests(res.data?.requests || [])
    } catch (err) {
      console.error('Failed to load edit requests', err)
      const message = err?.response?.data?.message || 'Failed to load edit requests. Please try again later.'
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadRequests()
  }, [])

  const groupedRequests = useMemo(() => {
    const grouped = requests.reduce((acc, req) => {
      const eventId = req?.event?._id ?? 'unknown'
      if (!acc[eventId]) {
        acc[eventId] = {
          event: req.event,
          items: []
        }
      }
      acc[eventId].items.push(req)
      return acc
    }, {})

    return Object.values(grouped).map((group) => ({
      event: group.event,
      items: group.items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    }))
  }, [requests])

  if (loading) {
    return <div className="p-6">Loading edit requests...</div>
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">{error}</div>
        <button
          onClick={loadRequests}
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
        >
          Retry
        </button>
      </div>
    )
  }

  if (groupedRequests.length === 0) {
    return (
      <div className="max-w-5xl mx-auto p-6">
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-8 text-center">
          <h1 className="text-2xl font-semibold text-gray-900 mb-2">No Edit Requests Yet</h1>
          <p className="text-gray-600">Events Office hasn&apos;t requested any changes for your workshops.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Workshop Edit Requests</h1>
        <p className="text-gray-600 mt-1">Review the change requests submitted by the Events Office and decide whether to update your workshops.</p>
      </div>

      <div className="space-y-8">
        {groupedRequests.map(({ event, items }) => (
          <div key={event?._id || items[0]?._id} className="bg-white border border-gray-200 rounded-xl shadow-sm">
            <div className="border-b border-gray-200 px-6 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">{event?.title || 'Workshop'}</h2>
                <p className="text-sm text-gray-500">Current status: <span className="font-medium text-blue-600">{event?.workshopStatus || '—'}</span></p>
                <p className="text-xs text-gray-500 mt-1">Last updated: {formatDateTime(event?.updatedAt || event?.createdAt)}</p>
              </div>
              {event?._id && (
                <div className="flex gap-2">
                  <Link
                    to={`/dashboard/professor/edit-workshop/${event._id}`}
                    className="px-4 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700"
                  >
                    Open Workshop Editor
                  </Link>
                  <Link
                    to={`/dashboard/professor/workshops`}
                    className="px-4 py-2 text-sm border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                  >
                    View My Workshops
                  </Link>
                </div>
              )}
            </div>

            <div className="px-6 py-5 space-y-6">
              {items.map((request) => {
                const badge = statusStyles[request.status] || 'bg-gray-100 text-gray-700 border-gray-200'
                const changeEntries = Object.entries(request.proposedChanges || {})
                  .filter(([key]) => fieldLabels[key])

                return (
                  <div key={request._id} className="border border-gray-100 rounded-lg p-4">
                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-3">
                          <span className={`px-2 py-1 text-xs font-semibold rounded-full border ${badge}`}>
                            {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                          </span>
                          <span className="text-xs text-gray-500">Requested on {formatDateTime(request.createdAt)}</span>
                        </div>
                        {request.reason && (
                          <p className="mt-3 text-sm text-gray-700">
                            <span className="font-medium text-gray-900">Reason:</span> {request.reason}
                          </p>
                        )}
                        {request.requestedBy && (
                          <p className="mt-2 text-xs text-gray-500">
                            Requested by {request.requestedBy.firstName} {request.requestedBy.lastName} ({request.requestedBy.email})
                          </p>
                        )}
                      </div>
                      {request.status === 'approved' && (
                        <div className="bg-green-50 text-green-700 text-xs px-3 py-2 rounded-md border border-green-200">
                          Approved by admin on {formatDateTime(request.decidedAt)}
                        </div>
                      )}
                      {request.status === 'rejected' && (
                        <div className="bg-red-50 text-red-600 text-xs px-3 py-2 rounded-md border border-red-200">
                          Rejected on {formatDateTime(request.decidedAt)}
                        </div>
                      )}
                      {request.status === 'applied' && (
                        <div className="bg-blue-50 text-blue-600 text-xs px-3 py-2 rounded-md border border-blue-200">
                          Applied on {formatDateTime(request.decidedAt)}
                        </div>
                      )}
                    </div>

                    {changeEntries.length > 0 && (
                      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                        {changeEntries.map(([key, value]) => (
                          <div key={key} className="bg-gray-50 border border-gray-200 rounded-md p-3">
                            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{fieldLabels[key]}</p>
                            <p className="text-sm text-gray-900 mt-1">{formatFieldValue(key, value)}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    {event && changeEntries.length > 0 && (
                      <div className="mt-4 text-xs text-gray-500">
                        Current start: {formatDateTime(event.startDate)} · Current end: {formatDateTime(event.endDate)}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

