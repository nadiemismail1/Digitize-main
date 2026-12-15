import React, { useEffect, useState } from 'react'
import { getPendingLoyaltyApplications, activateVendorLoyalty, rejectVendorLoyalty } from '../lib/api.js'
import BackButton from '../components/BackButton.jsx'

export default function LoyaltyRequests() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [actionLoading, setActionLoading] = useState(null)

  const fetch = async () => {
    setLoading(true)
    try {
      const res = await getPendingLoyaltyApplications()
      setItems(res.data || [])
    } catch (e) {
      console.error('Failed to load pending loyalty applications', e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetch() }, [])

  const onApprove = async (id) => {
    if (!window.confirm('Approve this loyalty application?')) return
    setActionLoading(id)
    try {
      await activateVendorLoyalty(id)
      await fetch()
    } catch (e) {
      console.error('Approve failed', e)
      alert('Approve failed')
    } finally {
      setActionLoading(null)
    }
  }

  const onReject = async (id) => {
    if (!window.confirm('Reject this loyalty application?')) return
    setActionLoading(id)
    try {
      await rejectVendorLoyalty(id)
      await fetch()
    } catch (e) {
      console.error('Reject failed', e)
      alert('Reject failed')
    } finally {
      setActionLoading(null)
    }
  }

  return (
    <div className="p-6">
      <BackButton className="mb-4" />
      <h1 className="text-2xl font-semibold mb-4">Loyalty Partners Requests</h1>

      {loading ? (
        <div>Loading...</div>
      ) : (
        <div className="space-y-4">
          {items.length === 0 && <div className="text-gray-600">No pending applications.</div>}
          {items.map(item => (
            <div key={item._id} className="flex items-start justify-between p-4 border rounded-md">
              <div>
                <div className="font-semibold">{item.vendor?.companyName || `${item.vendor?.firstName || ''} ${item.vendor?.lastName || ''}`.trim() || item.vendor?.email}</div>
                <div className="text-sm text-gray-600">Applied: {new Date(item.createdAt).toLocaleString()}</div>
                <div className="mt-2 text-sm">Discount: <b>{item.discountRate || 'N/A'}</b></div>
                {item.promoCode && <div className="text-sm">Promo Code: <b>{item.promoCode}</b></div>}
                {item.termsAndConditions && <div className="mt-2 text-sm text-gray-800">Terms: {item.termsAndConditions}</div>}
              </div>

              <div className="flex-shrink-0 flex items-center gap-2">
                <button
                  onClick={() => onApprove(item._id)}
                  disabled={actionLoading === item._id}
                  className="px-3 py-1 bg-[#0b1224] text-white rounded-md hover:bg-[#151b30] disabled:opacity-50"
                >{actionLoading === item._id ? 'Working...' : 'Approve'}</button>
                <button
                  onClick={() => onReject(item._id)}
                  disabled={actionLoading === item._id}
                  className="px-3 py-1 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50"
                >{actionLoading === item._id ? 'Working...' : 'Reject'}</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
