import { useEffect, useState } from 'react'
import { adminDeleteFeedback, adminListFeedback } from '../../api/feedback.js'

const PAGE_SIZE = 10

export default function AdminEventFeedbackModeration() {
  const [filters, setFilters] = useState({
    status: 'active',
    authorRole: '',
    eventId: ''
  })
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchFeedback()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, filters.status, filters.authorRole, filters.eventId])

  async function fetchFeedback() {
    setLoading(true)
    setError('')
    try {
      const params = { page, pageSize: PAGE_SIZE }
      if (filters.status) params.status = filters.status
      if (filters.authorRole) params.authorRole = filters.authorRole
      if (filters.eventId) params.eventId = filters.eventId

      const res = await adminListFeedback(params)
      setItems(res.data.items || [])
      setTotal(res.data.total || 0)
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load feedback')
    } finally {
      setLoading(false)
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }))
    setPage(1)
  }

  const handleDelete = async (feedback) => {
    const reason = window.prompt('Reason for removal (optional)', '')
    try {
      await adminDeleteFeedback(feedback._id, { reason })
      alert('Feedback removed and warning email sent (if possible).')
      fetchFeedback()
    } catch (err) {
      alert(err?.response?.data?.message || 'Unable to delete feedback')
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Feedback Moderation</h1>
        <p className="text-sm text-gray-600">Remove inappropriate comments and review attendee sentiment across events.</p>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Status</label>
            <select
              value={filters.status}
              onChange={(e) => handleFilterChange('status', e.target.value)}
              className="w-full border border-gray-300 rounded-md px-2 py-2 text-sm"
            >
              <option value="">All</option>
              <option value="active">Active</option>
              <option value="deletedByAdmin">Removed by Admin</option>
              <option value="deletedByAuthor">Self-deleted</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Author role</label>
            <select
              value={filters.authorRole}
              onChange={(e) => handleFilterChange('authorRole', e.target.value)}
              className="w-full border border-gray-300 rounded-md px-2 py-2 text-sm"
            >
              <option value="">All</option>
              <option value="student">Student</option>
              <option value="staff">Staff</option>
              <option value="ta">TA</option>
              <option value="professor">Professor</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-gray-600 mb-1">Event ID</label>
            <input
              value={filters.eventId}
              onChange={(e) => handleFilterChange('eventId', e.target.value)}
              placeholder="Paste event ObjectId"
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
            />
          </div>
        </div>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="bg-white border border-gray-200 rounded-lg overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
            <tr>
              <th className="px-4 py-3">Event</th>
              <th className="px-4 py-3">Author</th>
              <th className="px-4 py-3">Rating</th>
              <th className="px-4 py-3">Comment</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td className="px-4 py-6 text-center text-gray-500" colSpan={6}>
                  Loading...
                </td>
              </tr>
            )}
            {!loading && items.length === 0 && (
              <tr>
                <td className="px-4 py-6 text-center text-gray-500" colSpan={6}>
                  No feedback found.
                </td>
              </tr>
            )}
            {items.map((item) => (
              <tr key={item._id} className="border-t border-gray-100">
                <td className="px-4 py-3 align-top">
                  <p className="font-medium text-gray-900">{item.event?.title || '—'}</p>
                  <p className="text-xs text-gray-500">{item.event?._id}</p>
                </td>
                <td className="px-4 py-3 align-top">
                  <p className="text-gray-900">{item.authorSnapshot?.name || item.author?.email}</p>
                  <p className="text-xs text-gray-500">{item.authorSnapshot?.role || item.author?.role}</p>
                </td>
                <td className="px-4 py-3 align-top text-blue-600 font-semibold">{item.rating}/5</td>
                <td className="px-4 py-3 align-top max-w-xs">
                  <p className="text-gray-700 whitespace-pre-line">{item.comment || '—'}</p>
                </td>
                <td className="px-4 py-3 align-top">
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-700">
                    {item.status}
                  </span>
                  {item.warningEmailSent && (
                    <p className="text-[11px] text-green-600 mt-1">Email sent</p>
                  )}
                </td>
                <td className="px-4 py-3 align-top text-right">
                  {item.status === 'active' && (
                    <button
                      onClick={() => handleDelete(item)}
                      className="text-xs text-red-600 hover:text-red-700"
                    >
                      Delete
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between text-sm">
        <p className="text-gray-600">Page {page} of {totalPages}</p>
        <div className="space-x-2">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-3 py-1 border border-gray-300 rounded-md disabled:opacity-50"
          >
            Previous
          </button>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page >= totalPages}
            className="px-3 py-1 border border-gray-300 rounded-md disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  )
}
