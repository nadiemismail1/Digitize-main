import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { api } from '../api.js'
import { useAuth } from '../hooks/useAuth.js'
import EventFeedbackSummary from '../components/feedback/EventFeedbackSummary.jsx'
import EventFeedbackForm from '../components/feedback/EventFeedbackForm.jsx'
import EventFeedbackList from '../components/feedback/EventFeedbackList.jsx'
import { deleteMyFeedback, getEventFeedback, submitEventFeedback } from '../api/feedback.js'
import BackButton from '../components/BackButton.jsx'
import BusLayout from '../components/BusLayout.jsx'

const attendeeRoles = ['student', 'staff', 'ta', 'professor']
const PAGE_SIZE = 5

export default function EventDetails() {
  const { eventId } = useParams()
  const { user, refreshUser } = useAuth()
  const [eventData, setEventData] = useState(null)
  const [eventLoading, setEventLoading] = useState(true)
  const [eventError, setEventError] = useState('')

  const [feedbackItems, setFeedbackItems] = useState([])
  const [feedbackPage, setFeedbackPage] = useState(1)
  const [feedbackTotal, setFeedbackTotal] = useState(0)
  const [feedbackLoading, setFeedbackLoading] = useState(true)

  const [submitError, setSubmitError] = useState('')
  const [submitLoading, setSubmitLoading] = useState(false)
  const [regLoading, setRegLoading] = useState(false)
  const [regError, setRegError] = useState('')
  const [regMessage, setRegMessage] = useState('')
  const [selectedSeat, setSelectedSeat] = useState(null)
  const [reservationEndTime, setReservationEndTime] = useState(null)

  const eventEnded = useMemo(() => {
    if (!eventData?.event?.endDate) return false
    return new Date(eventData.event.endDate) < new Date()
  }, [eventData])

  const canSubmitFeedback = Boolean(
    user &&
    attendeeRoles.includes(user.role) &&
    eventEnded
  )

  const helperText = useMemo(() => {
    if (!eventData?.event) return ''
    if (!eventEnded) return 'Feedback will be available after this event has ended.'
    if (!user) return 'Sign in to share feedback.'
    if (!attendeeRoles.includes(user.role)) return 'Only attendees can submit event feedback.'
    return 'Your feedback helps improve future events.'
  }, [eventData, eventEnded, user])

  const hasMore = feedbackItems.length < feedbackTotal

  useEffect(() => {
    loadEventSummary()
  }, [eventId])

  async function loadEventSummary() {
    setEventLoading(true)
    setEventError('')
    try {
      const res = await api.get(`/public/events/${eventId}/summary`)
      setEventData(res.data)
    } catch (err) {
      setEventError(err?.response?.data?.message || 'Failed to load event')
    } finally {
      setEventLoading(false)
    }
  }

  useEffect(() => {
    fetchFeedback(1, false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventId])

  async function fetchFeedback(page = 1, append = false) {
    setFeedbackLoading(true)
    try {
      const res = await getEventFeedback(eventId, { page, pageSize: PAGE_SIZE })
      setFeedbackTotal(res.data.total)
      setFeedbackPage(page)
      setFeedbackItems((prev) => (append ? [...prev, ...res.data.items] : res.data.items))
    } catch (err) {
      console.error('Failed to load feedback', err)
    } finally {
      setFeedbackLoading(false)
    }
  }

  async function handleSubmitFeedback(payload) {
    if (!canSubmitFeedback) return
    setSubmitLoading(true)
    setSubmitError('')
    try {
      await submitEventFeedback(eventId, payload)
      await Promise.all([fetchFeedback(1, false), loadEventSummary()])
    } catch (err) {
      setSubmitError(err?.response?.data?.message || 'Failed to submit feedback')
    } finally {
      setSubmitLoading(false)
    }
  }

  async function handleDeleteFeedback(item) {
    if (!window.confirm('Delete your feedback?')) return
    try {
      await deleteMyFeedback(item._id)
      await Promise.all([fetchFeedback(1, false), loadEventSummary()])
    } catch (err) {
      alert(err?.response?.data?.message || 'Unable to delete feedback')
    }
  }

  const event = eventData?.event

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6">
      <BackButton className="mb-4" />
      {eventLoading && <p>Loading event...</p>}
      {eventError && <p className="text-red-600">{eventError}</p>}

      {event && (
        <>
          <div className="bg-white rounded-lg shadow-sm p-6">
            <p className="text-sm uppercase tracking-wide text-gray-500">{event.type}</p>
            <h1 className="text-3xl font-bold text-gray-900 mt-2">{event.title}</h1>
            <p className="text-gray-600 mt-4 whitespace-pre-line">{event.description || event.shortDescription}</p>
            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
              <div>
                <span className="font-medium">Dates:</span>{' '}
                {new Date(event.startDate).toLocaleString()} — {new Date(event.endDate).toLocaleString()}
              </div>
              <div>
                <span className="font-medium">Location:</span> {event.location || 'TBA'}
              </div>
              {typeof eventData.registrationCount === 'number' && (
                <div>
                  <span className="font-medium">Registrations:</span> {eventData.registrationCount}
                </div>
              )}
              {event.professorName && (
                <div>
                  <span className="font-medium">Professor:</span> {event.professorName}
                </div>
              )}
              <div>
                <span className="font-medium">Price:</span> {Number(event.price || 0).toLocaleString()} {import.meta.env.VITE_CURRENCY || 'USD'}
              </div>
            </div>
          </div>


          {event.type === 'trip' && (
            <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Select Your Seat</h2>
              <BusLayout
                capacity={event.capacity || 40}
                bookedSeats={event.bookedSeats || []}
                selectedSeat={selectedSeat}
                onSelectSeat={async (seat) => {
                  if (selectedSeat === seat) {
                    // Unselect/Release
                    try {
                      await api.post('/public/events/release', { eventId: event._id, seatNumber: seat });
                      setSelectedSeat(null);
                      setReservationEndTime(null);
                    } catch (err) {
                      console.error("Failed to release seat", err);
                    }
                    return;
                  }

                  // Reserve new seat
                  try {
                    setRegError('');
                    const res = await api.post('/public/events/reserve', { eventId: event._id, seatNumber: seat });
                    if (res.data.success) {
                      setSelectedSeat(seat);
                      setReservationEndTime(new Date(res.data.expiresAt));
                    }
                  } catch (err) {
                    setRegError(err?.response?.data?.message || 'Failed to reserve seat');
                  }
                }}
              />
              {selectedSeat && (
                <div className="mt-4 text-center">
                  <p className="text-green-600 font-medium">
                    Selected Seat: <span className="font-bold">{selectedSeat}</span>
                  </p>
                  {reservationEndTime && (
                    <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-lg inline-block animate-pulse">
                      <p className="text-red-700 font-bold text-lg">
                        Reserve in <CountdownTimer targetDate={reservationEndTime} onComplete={() => {
                          alert('Reservation expired! Seat released.');
                          setSelectedSeat(null);
                          setReservationEndTime(null);
                          loadEventSummary(); // Refresh to show it as available or taken
                        }} />
                      </p>
                      <p className="text-xs text-red-500">Seat will be released if not paid in time.</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {user && ['student', 'staff', 'ta', 'professor'].includes(user.role) && (
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-900">Register and Pay</h2>
              {regError && <p className="text-red-600 mt-2">{regError}</p>}
              {regMessage && <p className="text-[#0b1224] mt-2">{regMessage}</p>}
              <div className="mt-4 flex flex-col md:flex-row gap-3">
                <button
                  disabled={regLoading || (event.type === 'trip' && !selectedSeat)}
                  onClick={async () => {
                    if (!event?._id) return
                    setRegLoading(true)
                    setRegError('')
                    setRegMessage('')
                    if (event.type === 'trip' && !selectedSeat) {
                      setRegError('Please select a seat first')
                      setRegLoading(false)
                      return
                    }
                    try {
                      const res = await api.post('/payments/wallet', { eventId: event._id, seatNumber: selectedSeat })
                      setRegMessage('Registration successful via wallet')
                      setSelectedSeat(null); // Clear selection on success
                      setReservationEndTime(null);
                      await loadEventSummary()
                      await refreshUser()
                    } catch (err) {
                      setRegError(err?.response?.data?.message || 'Wallet payment failed')
                    } finally {
                      setRegLoading(false)
                    }
                  }}
                  className="px-4 py-2 bg-[#0b1224] text-white rounded-md hover:bg-[#151b30] disabled:opacity-50"
                >
                  Pay with Wallet
                </button>
                <button
                  disabled={regLoading || (event.type === 'trip' && !selectedSeat)}
                  onClick={async () => {
                    if (!event?._id) return
                    setRegLoading(true)
                    setRegError('')
                    setRegMessage('')
                    if (event.type === 'trip' && !selectedSeat) {
                      setRegError('Please select a seat first')
                      setRegLoading(false)
                      return
                    }
                    try {
                      const res = await api.post('/payments/checkout-session', { eventId: event._id, seatNumber: selectedSeat })
                      if (res.data?.url) {
                        window.location.href = res.data.url
                      } else {
                        setRegError('Failed to initiate card payment')
                      }
                    } catch (err) {
                      setRegError(err?.response?.data?.message || 'Failed to start card payment')
                    } finally {
                      setRegLoading(false)
                    }
                  }}
                  className="px-4 py-2 bg-[#0b1224] text-white rounded-md hover:bg-[#151b30] disabled:opacity-50"
                >
                  Pay with Card
                </button>
              </div>
            </div>
          )}
          <div className="bg-white rounded-lg shadow-sm p-4 mb-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-gray-700">Event Status</h3>
                <p className="text-lg font-medium">
                  {eventEnded ? (
                    <span className="text-green-700">✓ Event Ended - Reviews Open</span>
                  ) : (
                    <span className="text-blue-700">⏳ Upcoming/Ongoing - Reviews Read-Only</span>
                  )}
                </p>
              </div>
            </div>
          </div>

          <EventFeedbackSummary
            averageRating={event.averageRating}
            ratingCount={event.ratingCount}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <EventFeedbackForm
              onSubmit={handleSubmitFeedback}
              disabled={!canSubmitFeedback}
              loading={submitLoading}
              errorMessage={submitError}
              helperText={helperText}
            />

            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-gray-900">What attendees said</h2>
              <EventFeedbackList
                items={feedbackItems}
                loading={feedbackLoading}
                currentUserId={user?._id || user?.id}
                onDelete={user ? handleDeleteFeedback : undefined}
                onLoadMore={() => fetchFeedback(feedbackPage + 1, true)}
                hasMore={hasMore}
              />
            </div>
          </div>
        </>
      )}
    </div>
  )
}

function CountdownTimer({ targetDate, onComplete }) {
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      const diff = new Date(targetDate) - now;

      if (diff <= 0) {
        clearInterval(interval);
        setTimeLeft('00:00');
        if (onComplete) onComplete();
      } else {
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        setTimeLeft(`${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [targetDate, onComplete]);

  return <span>{timeLeft}</span>;
}
