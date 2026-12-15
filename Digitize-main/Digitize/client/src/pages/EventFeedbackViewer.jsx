import { useEffect, useState } from 'react'
import { api } from '../api.js'
import { getEventFeedback } from '../api/feedback.js'
import { useDebouncedSearch } from '../hooks/useDebouncedSearch.js'
import EventFeedbackSummary from '../components/feedback/EventFeedbackSummary.jsx'
import EventFeedbackList from '../components/feedback/EventFeedbackList.jsx'

const PAGE_SIZE = 5

export default function EventFeedbackViewer() {
  const [search, setSearch] = useState('')
  const [events, setEvents] = useState([])
  const [eventsLoading, setEventsLoading] = useState(false)
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [summary, setSummary] = useState(null)
  const [summaryError, setSummaryError] = useState('')

  const [feedbackItems, setFeedbackItems] = useState([])
  const [feedbackLoading, setFeedbackLoading] = useState(false)
  const [feedbackTotal, setFeedbackTotal] = useState(0)
  const [feedbackPage, setFeedbackPage] = useState(1)

  const hasMore = feedbackItems.length < feedbackTotal

  const searchEvents = async (value = search) => {
    setEventsLoading(true)
    try {
      const params = new URLSearchParams()
      if (value.trim()) params.append('q', value.trim())
      const res = await api.get(`/public/events/search${params.toString() ? `?${params.toString()}` : ''}`)
      const allEvents = res.data.results || []
      // Filter to only show ended events (where endDate has passed)
      const endedEvents = allEvents.filter(event => {
        if (!event.endDate) return false
        return new Date(event.endDate) < new Date()
      })
      setEvents(endedEvents)
    } catch (err) {
      console.error('Failed to search events', err)
    } finally {
      setEventsLoading(false)
    }
  }

  useEffect(() => {
    searchEvents()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useDebouncedSearch(search, 400, searchEvents)

  const selectEvent = (event) => {
    setSelectedEvent(event)
    loadSummary(event._id)
    loadFeedback(event._id, 1, false)
  }

  async function loadSummary(eventId) {
    setSummary(null)
    setSummaryError('')
    try {
      const res = await api.get(`/public/events/${eventId}/summary`)
      setSummary(res.data)
    } catch (err) {
      setSummaryError(err?.response?.data?.message || 'Failed to load event summary')
    }
  }

  async function loadFeedback(eventId, page = 1, append = false) {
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

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Event Feedback</h1>
          <p className="text-gray-600 text-sm">Search any event to review attendee sentiment.</p>
        </div>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search events..."
          className="w-full md:w-72 border border-gray-300 rounded-md px-3 py-2 text-sm"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-1 space-y-2">
          <h2 className="text-sm font-semibold text-gray-700">Results</h2>
          {eventsLoading && <p className="text-sm text-gray-500">Searching...</p>}
          {!eventsLoading && events.length === 0 && (
            <p className="text-sm text-gray-500">No events found</p>
          )}
          <div className="space-y-2 max-h-[500px] overflow-auto">
            {events.map((event) => (
              <button
                key={event._id}
                className={`w-full text-left border rounded-md p-3 ${selectedEvent?._id === event._id ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                  }`}
                onClick={() => selectEvent(event)}
              >
                <p className="text-sm font-medium text-gray-900">{event.title}</p>
                <p className="text-xs text-gray-500">{new Date(event.startDate).toLocaleDateString()}</p>
                <p className="text-xs text-gray-500">
                  {event.ratingCount > 0
                    ? `${Number(event.averageRating).toFixed(1)} / 5 (${event.ratingCount})`
                    : 'No feedback yet'}
                </p>
              </button>
            ))}
          </div>
        </div>

        <div className="md:col-span-2 space-y-4">
          {!selectedEvent && (
            <div className="p-6 border border-dashed border-gray-300 rounded-lg text-center text-gray-500">
              Select an event to view its feedback.
            </div>
          )}

          {selectedEvent && summary && (
            <>
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <p className="text-xs uppercase text-gray-500">{selectedEvent.type}</p>
                <h3 className="text-xl font-semibold text-gray-900">{selectedEvent.title}</h3>
                <p className="text-sm text-gray-600 mt-2">
                  {new Date(selectedEvent.startDate).toLocaleString()} — {new Date(selectedEvent.endDate).toLocaleString()}
                </p>
                <p className="text-sm text-gray-600 mt-2">
                  Registrations: {summary.registrationCount}
                </p>
              </div>

              <EventFeedbackSummary
                averageRating={summary.event.averageRating}
                ratingCount={summary.event.ratingCount}
              />

              <EventFeedbackList
                items={feedbackItems}
                loading={feedbackLoading}
                hasMore={hasMore}
                onLoadMore={() => loadFeedback(selectedEvent._id, feedbackPage + 1, true)}
              />
            </>
          )}

          {summaryError && <p className="text-sm text-red-600">{summaryError}</p>}
        </div>
      </div>
    </div>
  )
}
