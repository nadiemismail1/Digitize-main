import { useEffect, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { api } from '../api.js'
import { useAuth } from '../hooks/useAuth.js'

export default function PaymentSuccess() {
  const [searchParams] = useSearchParams()
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const sessionId = searchParams.get('session_id')
  const { refreshUser } = useAuth()
  const vendorFlag = searchParams.get('vendor')
  const vendorType = searchParams.get('type')
  const vendorId = searchParams.get('id')

  useEffect(() => {
    const complete = async () => {
      if (!sessionId) return
      try {
        if (vendorFlag) {
          await api.post('/payments/vendor/complete-checkout', { type: vendorType, id: vendorId, sessionId })
          setMessage('Vendor payment completed successfully')
        } else {
          await api.post('/payments/complete-checkout', { sessionId })
          setMessage('Registration completed successfully')
        }
        await refreshUser()
      } catch (err) {
        setError(err?.response?.data?.message || 'Unable to complete payment')
      }
    }
    complete()
  }, [sessionId])

  return (
    <div className="max-w-xl mx-auto p-6">
      <h1 className="text-2xl font-bold">Payment Success</h1>
      {message && <p className="text-green-600 mt-3">{message}</p>}
      {error && <p className="text-red-600 mt-3">{error}</p>}
      <div className="mt-6">
        {vendorFlag ? (
          <Link to="/vendor/participations" className="px-4 py-2 bg-blue-600 text-white rounded-md">View My Participations</Link>
        ) : (
          <Link to="/my-registrations" className="px-4 py-2 bg-blue-600 text-white rounded-md">View My Registrations</Link>
        )}
      </div>
    </div>
  )
}