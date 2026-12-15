
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api.js'
import { useDebouncedSearch } from '../hooks/useDebouncedSearch.js'
import { useAuth } from '../hooks/useAuth.js' // Import useAuth to check role
import BackButton from '../components/BackButton.jsx'

export default function SearchEvents() {
  const { user } = useAuth() // Get user object to check role
  const isEventOffice = user?.role === 'eventOffice' || user?.role === 'admin' // Admins don't register either
  const canFavoriteEvents = ['student', 'staff', 'ta', 'professor'].includes(user?.role)

  const [searchQuery, setSearchQuery] = useState('')
  const [eventType, setEventType] = useState('')
  const [professorName, setProfessorName] = useState('')
  const [location, setLocation] = useState('')
  const [eventDate, setEventDate] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [activeRegisterEventId, setActiveRegisterEventId] = useState('')
  const [regSubmitting, setRegSubmitting] = useState(false)
  const [regForm, setRegForm] = useState({ role: 'student', name: '', email: '', universityId: '' })
  const [regMessage, setRegMessage] = useState('')
  const [sortOrder, setSortOrder] = useState('asc')
  const [favoriteIds, setFavoriteIds] = useState(new Set())
  const [favoritesLoading, setFavoritesLoading] = useState(false)
  const [favoritesError, setFavoritesError] = useState('')
  const [favoriteSubmittingId, setFavoriteSubmittingId] = useState('')

  const isVendor = user?.role === 'vendor'

  const eventTypes = isVendor ? [
    { value: '', label: 'All Types' },
    { value: 'bazaar', label: 'Bazaar' },
    { value: 'booth', label: 'Booth' }
  ] : [
    { value: '', label: 'All Types' },
    { value: 'workshop', label: 'Workshop' },
    { value: 'conference', label: 'Conference' },
    { value: 'bazaar', label: 'Bazaar' },
    { value: 'booth', label: 'Booth' },
    { value: 'trip', label: 'Trip' }
  ]

  const sortEventsByDate = (events, order) => {
    return [...events].sort((a, b) => {
      const aDate = new Date(a.startDate).getTime()
      const bDate = new Date(b.startDate).getTime()

      if (Number.isNaN(aDate) || Number.isNaN(bDate)) return 0

      return order === 'desc' ? bDate - aDate : aDate - bDate
    })
  }

  const searchEvents = async (query = searchQuery) => {
    setLoading(true)
    setError('')

    try {
      const params = new URLSearchParams()
      if (query.trim()) params.append('q', query.trim())
      if (eventType) params.append('type', eventType)
      if (professorName.trim()) params.append('professorName', professorName.trim())
      if (location.trim()) params.append('location', location.trim())
      if (eventDate) params.append('date', eventDate)

      const queryString = params.toString()
      const response = await api.get(`/public/events/search${queryString ? `?${queryString}` : ''}`)
      const fetchedResults = response.data.results || []
      // Filter results for vendors to only show booth and bazaar events
      const filteredResults = isVendor
        ? fetchedResults.filter(event => event.type === 'booth' || event.type === 'bazaar')
        : fetchedResults
      setResults(sortEventsByDate(filteredResults, sortOrder))
    } catch (err) {
      setError('Failed to search events. Please try again.')
      console.error('Search error:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let ignore = false
    if (!canFavoriteEvents) {
      setFavoriteIds(new Set())
      setFavoritesError('')
      return
    }

    const fetchFavorites = async () => {
      setFavoritesLoading(true)
      setFavoritesError('')
      try {
        const res = await api.get('/favorites')
        if (ignore) return
        const ids = new Set((res.data.favorites || []).map(event => event._id))
        setFavoriteIds(ids)
      } catch (err) {
        if (ignore) return
        setFavoritesError('Failed to load your favorite events.')
      } finally {
        if (!ignore) setFavoritesLoading(false)
      }
    }

    fetchFavorites()
    return () => { ignore = true }
  }, [canFavoriteEvents])

  const toggleFavorite = async (eventId) => {
    if (!canFavoriteEvents || !eventId) return
    setFavoritesError('')
    setFavoriteSubmittingId(eventId)
    const currentlyFavorite = favoriteIds.has(eventId)
    try {
      if (currentlyFavorite) {
        await api.delete(`/favorites/${eventId}`)
        setFavoriteIds(prev => {
          const next = new Set(prev)
          next.delete(eventId)
          return next
        })
      } else {
        await api.post('/favorites', { eventId })
        setFavoriteIds(prev => {
          const next = new Set(prev)
          next.add(eventId)
          return next
        })
      }
    } catch (err) {
      setFavoritesError('Unable to update favorites. Please try again.')
    } finally {
      setFavoriteSubmittingId('')
    }
  }

  // Use debounced search for the search input
  const debounceKey = [searchQuery, professorName, location, eventDate].join('|')
  useDebouncedSearch(debounceKey, 500, () => searchEvents())

  // Search immediately when event type changes
  useEffect(() => {
    searchEvents()
  }, [eventType])

  useEffect(() => {
    setResults(prev => sortEventsByDate(prev, sortOrder))
  }, [sortOrder])

  const handleSubmit = (e) => {
    e.preventDefault()
    searchEvents()
  }

  const openRegistration = (eventId) => {
    setActiveRegisterEventId(eventId)
    setRegForm({ role: 'student', name: '', email: '', universityId: '' })
    setRegMessage('')
  }

  const submitRegistration = async (eventId) => {
    setRegMessage('')
    setRegSubmitting(true)
    try {
      const payload = { eventId, ...regForm }
      await api.post('/public/events/register', payload)
      setRegMessage('Registration successful!')
      setActiveRegisterEventId('')
    } catch (err) {
      const msg = err?.response?.data?.message || 'Registration failed. Please try again.'
      setRegMessage(msg)
    } finally {
      setRegSubmitting(false)
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const formatDateRange = (startDate, endDate) => {
    const start = formatDate(startDate)
    const end = formatDate(endDate)
    return start === end ? start : `${start} - ${end}`
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <BackButton className="mb-4" />
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Search Events</h1>
        <p className="text-gray-600">Find workshops, conferences, bazaars, and other campus events</p>
      </div>

      {/* Search Form */}
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-md mb-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-2">
            <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-2">
              Event name
            </label>
            <input
              type="text"
              id="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Enter event name..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div>
            <label htmlFor="professor" className="block text-sm font-medium text-gray-700 mb-2">
              Professor name (workshop/conference)
            </label>
            <input
              type="text"
              id="professor"
              value={professorName}
              onChange={(e) => setProfessorName(e.target.value)}
              placeholder="Professor name..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div>
            <label htmlFor="type" className="block text-sm font-medium text-gray-700 mb-2">
              Event Type
            </label>
            <select
              id="type"
              value={eventType}
              onChange={(e) => setEventType(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {eventTypes.map(type => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-4">
          <div>
            <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-2">
              Location
            </label>
            <input
              type="text"
              id="location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Hall A"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div>
            <label htmlFor="eventDate" className="block text-sm font-medium text-gray-700 mb-2">
              Date
            </label>
            <input
              type="date"
              id="eventDate"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div>
            <label htmlFor="sort" className="block text-sm font-medium text-gray-700 mb-2">
              Sort By
            </label>
            <select
              id="sort"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="asc">Date: Oldest first</option>
              <option value="desc">Date: Newest first</option>
            </select>
          </div>
        </div>
        <div className="mt-4 flex items-center gap-4">
          <button
            type="submit"
            disabled={
              loading ||
              (!searchQuery.trim() && !eventType && !professorName.trim() && !location.trim() && !eventDate)
            }
            className="bg-[#0b1224] text-white px-4 py-2 rounded-md hover:bg-[#151b30] focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
          >
            {loading ? 'Searching...' : 'Search Now'}
          </button>
          <div className="text-sm text-gray-500">
            {(searchQuery.trim() || professorName.trim() || location.trim() || eventDate) && 'Searching automatically as you type...'}
          </div>
        </div>
      </form>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md mb-6">
          {error}
        </div>
      )}

      {/* Favorites Error */}
      {favoritesError && (
        <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 px-4 py-3 rounded-md mb-6">
          {favoritesError}
        </div>
      )}

      {/* Loading Spinner */}
      {loading && (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      )}

      {/* Results */}
      {!loading && results.length > 0 && (
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Found {results.length} event{results.length !== 1 ? 's' : ''}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {results.map((event) => (
              <div key={event._id} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
                <div className="mb-3">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">{event.title}</h3>
                    {canFavoriteEvents && (
                      <button
                        type="button"
                        onClick={() => toggleFavorite(event._id)}
                        disabled={favoriteSubmittingId === event._id || favoritesLoading}
                        className={`h-9 w-9 flex items-center justify-center rounded-full border transition-colors ${favoriteIds.has(event._id)
                          ? 'bg-red-50 text-red-600 border-red-200'
                          : 'bg-gray-100 text-gray-500 border-gray-200 hover:bg-gray-200'
                          } disabled:opacity-50 disabled:cursor-not-allowed`}
                        aria-label={favoriteIds.has(event._id) ? 'Remove from favorites' : 'Add to favorites'}
                      >
                        {favoriteSubmittingId === event._id ? (
                          <svg className="animate-spin h-4 w-4 text-red-500" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path>
                          </svg>
                        ) : (
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            className="h-5 w-5"
                            fill={favoriteIds.has(event._id) ? 'currentColor' : 'none'}
                            stroke="currentColor"
                            strokeWidth="1.8"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M12 21s-6.75-4.35-9.15-8.7C1.05 10.35 1.2 7.2 3.6 5.25 6 3.3 9 3.9 12 7.05 15 3.9 18 3.3 20.4 5.25c2.4 1.95 2.55 5.1.75 7.05C18.75 16.65 12 21 12 21z"
                            />
                          </svg>
                        )}
                      </button>
                    )}
                  </div>
                  <span className={`inline-block px-2 py-1 text-xs font-medium rounded-full ${event.type === 'workshop' ? 'bg-blue-100 text-blue-800' :
                    event.type === 'conference' ? 'bg-blue-100 text-blue-800' :
                      event.type === 'bazaar' ? 'bg-purple-100 text-purple-800' :
                        event.type === 'booth' ? 'bg-orange-100 text-orange-800' :
                          'bg-gray-100 text-gray-800'
                    }`}>
                    {event.type.charAt(0).toUpperCase() + event.type.slice(1)}
                  </span>
                </div>

                {(event.professorName || (event.participatingProfessors && event.participatingProfessors.length > 0)) && (
                  <div className="text-sm text-gray-600 mb-2">
                    <span className="font-medium">Professor{event.participatingProfessors && event.participatingProfessors.length > 1 ? 's' : ''}:</span>
                    <div className="mt-1">
                      {event.professorName && (
                        <div className="text-[#0b1224] font-medium">{event.professorName}</div>
                      )}
                      {event.participatingProfessors && event.participatingProfessors.length > 0 && (
                        <div className="mt-1">
                          {event.participatingProfessors.map((prof, index) => (
                            <div key={index} className="text-[#0b1224] font-medium">
                              {prof}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <p className="text-sm text-gray-600 mb-2">
                  <span className="font-medium">Date:</span> {formatDateRange(event.startDate, event.endDate)}
                </p>

                {/* NEW FIX: Display Registration Deadline for all events */}
                {event.registrationDeadline && (
                  <p className="text-xs text-red-600 font-medium mb-2">
                    Registration Deadline: {formatDate(event.registrationDeadline)}
                  </p>
                )}

                {event.location && (
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">Location:</span> {event.location}
                  </p>
                )}

                <div className="mt-2 text-sm text-gray-600">
                  {event.ratingCount > 0
                    ? <>Average rating: <span className="font-semibold">{Number(event.averageRating || 0).toFixed(1)}</span> ({event.ratingCount})</>
                    : 'No feedback yet'}
                </div>

                <div className="mt-3">
                  <Link
                    to={`/events/${event._id}`}
                    className="text-sm font-medium text-[#0b1224] hover:text-[#151b30]"
                  >
                    Pay / View details & feedback →
                  </Link>
                </div>

                {/* NEW FIX: Conditionally hide registration button if user is Event Office or Admin */}
                {(event.type === 'workshop' || event.type === 'trip' || event.type === 'bazaar') && !isEventOffice && (
                  <div className="mt-4">
                    {activeRegisterEventId !== event._id ? (
                      <button
                        onClick={() => openRegistration(event._id)}
                        className="bg-[#0b1224] text-white px-3 py-2 rounded-md text-sm hover:bg-[#151b30]"
                      >
                        Register
                      </button>
                    ) : (
                      <div className="mt-3 border-t pt-3">
                        <div className="grid grid-cols-1 gap-3">
                          <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">Role</label>
                            <select
                              value={regForm.role}
                              onChange={(e) => setRegForm({ ...regForm, role: e.target.value })}
                              className="w-full px-2 py-2 border border-gray-300 rounded-md text-sm"
                            >
                              <option value="student">Student</option>
                              <option value="staff">Staff</option>
                              <option value="ta">TA</option>
                              <option value="professor">Professor</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">Name</label>
                            <input
                              type="text"
                              value={regForm.name}
                              onChange={(e) => setRegForm({ ...regForm, name: e.target.value })}
                              className="w-full px-2 py-2 border border-gray-300 rounded-md text-sm"
                              placeholder="Full name"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">Email</label>
                            <input
                              type="email"
                              value={regForm.email}
                              onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                              className="w-full px-2 py-2 border border-gray-300 rounded-md text-sm"
                              placeholder="name@guc.edu.eg"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1">Student/Staff ID</label>
                            <input
                              type="text"
                              value={regForm.universityId}
                              onChange={(e) => setRegForm({ ...regForm, universityId: e.target.value })}
                              className="w-full px-2 py-2 border border-gray-300 rounded-md text-sm"
                              placeholder="e.g. 19-12345"
                            />
                          </div>
                        </div>
                        <div className="mt-3 flex items-center gap-2">
                          <button
                            onClick={() => submitRegistration(event._id)}
                            disabled={regSubmitting}
                            className="bg-[#0b1224] text-white px-3 py-2 rounded-md text-sm hover:bg-[#151b30] disabled:opacity-50"
                          >
                            {regSubmitting ? 'Submitting...' : 'Submit'}
                          </button>
                          <button
                            onClick={() => setActiveRegisterEventId('')}
                            className="px-3 py-2 rounded-md text-sm border"
                          >
                            Cancel
                          </button>
                        </div>
                        {regMessage && (
                          <div className="mt-2 text-sm text-gray-700">{regMessage}</div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* No Results */}
      {!loading && results.length === 0 && (searchQuery.trim() || eventType) && (
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">
            <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6-4h6m2 5.291A7.962 7.962 0 0112 15c-2.34 0-4.29-1.007-5.708-2.5M15 6.5a7.962 7.962 0 00-3-1.5 7.962 7.962 0 00-3 1.5" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No events found</h3>
          <p className="text-gray-600">Try adjusting your search criteria or browse all events.</p>
        </div>
      )}

      {/* Initial State */}
      {!loading && results.length === 0 && !searchQuery.trim() && !eventType && (
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">
            <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Search for events</h3>
          <p className="text-gray-600">Enter a search term or select an event type to get started.</p>
        </div>
      )}
    </div>
  )
}
