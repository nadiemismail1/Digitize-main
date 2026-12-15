import { useEffect, useState } from 'react'
import { api } from '../../api'

const statusOptions = ['available', 'reserved', 'sold', 'removed']

const formatDate = (value) => {
  try {
    return new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
  } catch {
    return value
  }
}

export default function AdminMarketplaceModeration() {
  const [items, setItems] = useState([])
  const [revenue, setRevenue] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingId, setUpdatingId] = useState(null)
  const [deletingId, setDeletingId] = useState(null)

  useEffect(() => { load() }, [])

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await api.get('/admin/marketplace/overview')
      setItems(res.data.items || [])
      setRevenue(res.data.revenue || 0)
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load marketplace data')
    } finally {
      setLoading(false)
    }
  }

  const updateStatus = async (id, status) => {
    setUpdatingId(id)
    setError('')
    try {
      await api.patch(`/admin/marketplace/items/${id}/status`, { status })
      await load()
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update status')
    } finally {
      setUpdatingId(null)
    }
  }

  const deleteItem = async (id) => {
    if (!window.confirm('Delete this listing? This cannot be undone.')) return
    setDeletingId(id)
    setError('')
    try {
      await api.delete(`/admin/marketplace/items/${id}`)
      await load()
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete listing')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-gray-500">Marketplace</p>
          <h1 className="text-2xl font-semibold text-gray-900">Moderation & Revenue</h1>
          <p className="text-gray-600 text-sm mt-1">Review all listings and track the university’s 10% share.</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl px-4 py-3 shadow-sm">
          <p className="text-xs text-gray-500 uppercase tracking-[0.15em]">Total revenue (10%)</p>
          <p className="text-2xl font-semibold text-[#0b1224]">${revenue.toFixed(2)}</p>
        </div>
      </div>

      {error && <div className="border border-red-200 bg-red-50 text-red-700 px-4 py-3 rounded-lg">{error}</div>}

      {loading ? (
        <div className="text-gray-600">Loading...</div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50 text-gray-600 uppercase text-xs tracking-wide">
                <tr>
                  <th className="text-left px-4 py-3">Item</th>
                  <th className="text-left px-4 py-3">Seller</th>
                  <th className="text-left px-4 py-3">Price</th>
                  <th className="text-left px-4 py-3">Status</th>
                  <th className="text-left px-4 py-3">Pickup</th>
                  <th className="text-left px-4 py-3">Created</th>
                  <th className="text-left px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map(item => (
                  <tr key={item._id} className="border-t border-gray-100">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-gray-900">{item.title}</div>
                      <div className="text-xs text-gray-500">{item.category || 'General'}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-gray-800">{item.sellerName || 'Student'}</div>
                      <div className="text-xs text-gray-500">{item.seller?.email}</div>
                    </td>
                    <td className="px-4 py-3 text-gray-900">${Number(item.price || 0).toFixed(2)}</td>
                    <td className="px-4 py-3">
                      <select
                        value={item.status}
                        onChange={(e) => updateStatus(item._id, e.target.value)}
                        className="border border-gray-200 rounded-lg px-2 py-1 text-sm bg-white focus:ring-2 focus:ring-[#0b1224]"
                        disabled={updatingId === item._id}
                      >
                        {statusOptions.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-gray-700">{item.pickupLocation}</td>
                    <td className="px-4 py-3 text-gray-700">{formatDate(item.createdAt)}</td>
                    <td className="px-4 py-3 text-gray-700 space-y-2">
                      {item.status === 'sold' && (
                        <span className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-full px-2 py-1">
                          Uni share: ${Number((item.price || 0) * 0.1).toFixed(2)}
                        </span>
                      )}
                      <div className="pt-1">
                        <button
                          onClick={() => deleteItem(item._id)}
                          className="text-xs px-2 py-1 rounded-lg border border-red-200 text-red-700 hover:bg-red-50 disabled:opacity-50"
                          disabled={deletingId === item._id}
                        >
                          {deletingId === item._id ? 'Deleting…' : 'Delete listing'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
