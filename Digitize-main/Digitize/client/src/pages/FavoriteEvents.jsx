import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api.js'
import { useAuth } from '../hooks/useAuth.js'
import BackButton from '../components/BackButton.jsx'

const FAVORITE_ROLES = ['student', 'staff', 'ta', 'professor']

const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

const formatDateRange = (startDate, endDate) => {
  if (!startDate || !endDate) return 'TBA'
  const start = formatDate(startDate)
  const end = formatDate(endDate)
  return start === end ? start : `${start} - ${end}`
}

export default function FavoriteEvents() {
  const { user } = useAuth()
  const canFavorite = FAVORITE_ROLES.includes(user?.role)
  const [favorites, setFavorites] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [mutatingId, setMutatingId] = useState('')

  useEffect(() => {
    let ignore = false
    if (!canFavorite) {
      setLoading(false)
      return
    }

    const fetchFavorites = async () => {
      setLoading(true)
      setError('')
      try {
        const res = await api.get('/favorites')
        if (!ignore) setFavorites(res.data.favorites || [])
      } catch (err) {
        if (!ignore) setError('Failed to load favorite events. Please try again.')
      } finally {
        if (!ignore) setLoading(false)
      }
    }

    fetchFavorites()
    return () => { ignore = true }
  }, [canFavorite])

  const removeFavorite = async (eventId) => {
    if (!eventId) return
    setError('')
    setMutatingId(eventId)
    try {
      await api.delete(`/favorites/${eventId}`)
      setFavorites(prev => prev.filter(event => event._id !== eventId))
    } catch (err) {
      setError('Unable to remove this event from favorites.')
    } finally {
      setMutatingId('')
    }
  }

  if (!canFavorite) {
    return (
      <div className="max-w-5xl mx-auto p-6">
        <BackButton className="mb-4" />
        <h1 className="text-2xl font-semibold text-gray-900 mb-2">Favorite Events</h1>
        <p className="text-gray-600">This feature is only available for students, staff, TAs, and professors.</p>
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto p-6">
      <BackButton className="mb-4" />
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Favorite Events</h1>
        <p className="text-gray-600">Quickly revisit workshops, trips, and other events you saved.</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md mb-6">
          {error}
        </div>
      )}

      {loading && (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      )}

      {!loading && favorites.length === 0 && (
        <div className="text-center py-12">
          <h3 className="text-lg font-medium text-gray-900 mb-2">No favorites yet</h3>
          <p className="text-gray-600 mb-4">Use the “Add to favorites” button on the search page to build your list.</p>
          <Link to="/search-events" className="text-[#0b1224] font-medium hover:text-[#151b30]">
            Go to Search Events →
          </Link>
        </div>
      )}

      {!loading && favorites.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {favorites.map(event => (
            <div key={event._id} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between gap-3 mb-2">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{event.title}</h3>
                  <p className="text-sm text-gray-600">{event.professorName || 'Faculty TBD'}</p>
                </div>
                <button
                  type="button"
                  onClick={() => removeFavorite(event._id)}
                  disabled={mutatingId === event._id}
                  className="text-xs px-3 py-1 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                >
                  {mutatingId === event._id ? 'Removing...' : 'Remove'}
                </button>
              </div>
              <span className={`inline-block px-2 py-1 text-xs font-medium rounded-full ${event.type === 'workshop' ? 'bg-blue-100 text-blue-800' :
                event.type === 'conference' ? 'bg-blue-100 text-blue-800' :
                  event.type === 'bazaar' ? 'bg-purple-100 text-purple-800' :
                    event.type === 'booth' ? 'bg-orange-100 text-orange-800' :
                      event.type === 'trip' ? 'bg-green-100 text-green-800' :
                        'bg-gray-100 text-gray-800'
                }`}>
                {event.type ? event.type.charAt(0).toUpperCase() + event.type.slice(1) : 'Event'}
              </span>
              <p className="text-sm text-gray-600 mt-3">
                <span className="font-medium">Date:</span> {formatDateRange(event.startDate, event.endDate)}
              </p>
              {event.location && (
                <p className="text-sm text-gray-600">
                  <span className="font-medium">Location:</span> {event.location}
                </p>
              )}
              <Link
                to={`/events/${event._id}`}
                className="inline-block mt-3 text-sm font-medium text-[#0b1224] hover:text-[#151b30]"
              >
                View details →
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
