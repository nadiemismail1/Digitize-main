import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../hooks/useAuth.js';
import axios from 'axios';
import BackButton from '../components/BackButton.jsx';

// Create a separate API instance for gym routes that bypasses the /api baseURL
const gymApi = axios.create({
  baseURL: '/api/gym'
});

// Add auth interceptor - same as main api
gymApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
    console.log('Gym API request with token:', config.url);
  } else {
    console.log('Gym API request without token:', config.url);
  }
  return config;
});

export default function GymSchedule() {
  const { user } = useAuth();
  const [allSessions, setAllSessions] = useState([]); // Store all sessions
  const [sessions, setSessions] = useState([]); // Filtered sessions for display
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedSessionType, setSelectedSessionType] = useState('all');
  const [selectedLocation, setSelectedLocation] = useState('all');
  const [viewMode, setViewMode] = useState('calendar'); // 'calendar' or 'list'
  const [sessionTypes, setSessionTypes] = useState([]);
  const [locations, setLocations] = useState([]);
  const [stats, setStats] = useState(null);
  const [editingSessionId, setEditingSessionId] = useState('');
  const [rescheduleForm, setRescheduleForm] = useState({ startTime: '', endTime: '' });
  const [rescheduleSubmitting, setRescheduleSubmitting] = useState(false);
  const [cancelSubmittingId, setCancelSubmittingId] = useState('');

  useEffect(() => {
    fetchGymData();
  }, [currentDate]); // Only fetch when date changes

  useEffect(() => {
    // Apply filters when filter selections change
    applyFilters(allSessions);
  }, [selectedSessionType, selectedLocation, allSessions]);

  const applyFilters = (sessionsToFilter) => {
    console.log('Applying filters to sessions:', sessionsToFilter.length);
    console.log('Filter criteria:', { selectedSessionType, selectedLocation });

    let filtered = sessionsToFilter || [];

    // Filter by session type
    if (selectedSessionType !== 'all') {
      filtered = filtered.filter(session => session.sessionType === selectedSessionType);
      console.log('After session type filter:', filtered.length);
    }

    // Filter by location
    if (selectedLocation !== 'all') {
      filtered = filtered.filter(session => session.location === selectedLocation);
      console.log('After location filter:', filtered.length);
    }

    console.log('Final filtered sessions:', filtered.length);
    setSessions(filtered);
  };

  const fetchGymData = async () => {
    try {
      setLoading(true);
      setError('');

      const year = currentDate.getFullYear();
      const month = currentDate.getMonth() + 1;

      // Fetch sessions, session types, locations, and stats in parallel
      const [sessionsRes, typesRes, locationsRes, statsRes] = await Promise.all([
        gymApi.get(`/schedule?year=${year}&month=${month}`), // Get all sessions for the month
        gymApi.get('/session-types'),
        gymApi.get('/locations'),
        gymApi.get(`/stats?year=${year}&month=${month}`)
      ]);

      console.log('Gym schedule API response:', sessionsRes.data);
      console.log('Sessions found:', sessionsRes.data.sessions?.length || 0);

      const allSessionsData = sessionsRes.data.sessions || [];
      setAllSessions(allSessionsData);
      setSessionTypes(typesRes.data || []);
      setLocations(locationsRes.data || []);
      setStats(statsRes.data || null);

      // Apply frontend filtering
      applyFilters(allSessionsData);
    } catch (err) {
      console.error('Error fetching gym data:', err);
      console.error('Error details:', err.response?.data);
      console.error('Error status:', err.response?.status);
      setError(`Failed to load gym schedule: ${err.response?.data?.message || err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const navigateMonth = (direction) => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + direction);
    setCurrentDate(newDate);
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const getSessionTypeIcon = (sessionType) => {
    const type = sessionTypes.find(t => t.value === sessionType);
    return type ? type.icon : '🏃‍♀️';
  };

  const getSessionTypeLabel = (sessionType) => {
    const type = sessionTypes.find(t => t.value === sessionType);
    return type ? type.label : sessionType;
  };

  const getDifficultyColor = (difficulty) => {
    const colors = {
      beginner: 'bg-blue-100 text-blue-800',
      intermediate: 'bg-yellow-100 text-yellow-800',
      advanced: 'bg-red-100 text-red-800',
      all_levels: 'bg-blue-100 text-blue-800'
    };
    return colors[difficulty] || 'bg-gray-100 text-gray-800';
  };

  const getStatusColor = (status) => {
    const colors = {
      scheduled: 'bg-blue-100 text-blue-800',
      cancelled: 'bg-red-100 text-red-800',
      completed: 'bg-gray-100 text-gray-800',
      in_progress: 'bg-blue-100 text-blue-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });
  };

  const isSessionToday = (session) => {
    const today = new Date();
    const sessionDate = new Date(session.startTime);
    return sessionDate.toDateString() === today.toDateString();
  };

  const isSessionPast = (session) => {
    return new Date(session.endTime) < new Date();
  };

  const isSessionUpcoming = (session) => {
    return new Date(session.startTime) > new Date();
  };

  const handleRegister = async (sessionId) => {
    try {
      await gymApi.post(`/sessions/${sessionId}/register`);
      alert('Successfully registered for session!');
      await fetchGymData(); // Refresh data
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to register for session');
    }
  };

  const handleUnregister = async (sessionId) => {
    if (!window.confirm('Are you sure you want to unregister from this session?')) return;
    try {
      await gymApi.post(`/sessions/${sessionId}/unregister`);
      alert('Successfully unregistered from session');
      await fetchGymData(); // Refresh data
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to unregister from session');
    }
  };

  const getSessionsForDate = (date) => {
    return sessions.filter(session => {
      const sessionDate = new Date(session.startTime);
      return sessionDate.toDateString() === date.toDateString();
    });
  };

  const startReschedule = (session) => {
    setEditingSessionId(session._id);
    setRescheduleForm({
      startTime: session.startTime ? new Date(session.startTime).toISOString().slice(0, 16) : '',
      endTime: session.endTime ? new Date(session.endTime).toISOString().slice(0, 16) : ''
    });
  };

  const submitReschedule = async (sessionId) => {
    if (!rescheduleForm.startTime || !rescheduleForm.endTime) {
      alert('Please provide both start and end time');
      return;
    }
    setRescheduleSubmitting(true);
    try {
      await gymApi.put(`/sessions/${sessionId}/reschedule`, {
        startTime: rescheduleForm.startTime,
        endTime: rescheduleForm.endTime
      });
      alert('Session rescheduled');
      setEditingSessionId('');
      await fetchGymData();
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to reschedule session');
    } finally {
      setRescheduleSubmitting(false);
    }
  };

  const cancelSession = async (sessionId) => {
    const reason = window.prompt('Enter cancellation reason (optional):') || '';
    setCancelSubmittingId(sessionId);
    try {
      await gymApi.put(`/sessions/${sessionId}/cancel`, { reason });
      alert('Session cancelled');
      await fetchGymData();
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to cancel session');
    } finally {
      setCancelSubmittingId('');
    }
  };

  const generateCalendarDays = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());

    const days = [];
    const current = new Date(startDate);

    for (let i = 0; i < 42; i++) {
      days.push(new Date(current));
      current.setDate(current.getDate() + 1);
    }

    return days;
  };

  const renderCalendarView = () => {
    const days = generateCalendarDays();
    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];

    return (
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        {/* Calendar Header */}
        <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">
              {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
            </h2>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => navigateMonth(-1)}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-md"
              >
                ←
              </button>
              <button
                onClick={goToToday}
                className="px-3 py-1 text-sm bg-[#0b1224] text-white rounded-md hover:bg-[#151b30]"
              >
                Today
              </button>
              <button
                onClick={() => navigateMonth(1)}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-md"
              >
                →
              </button>
            </div>
          </div>
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-px bg-gray-200">
          {/* Day headers */}
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className="bg-gray-50 p-3 text-center text-sm font-medium text-gray-500">
              {day}
            </div>
          ))}

          {/* Calendar days */}
          {days.map((day, index) => {
            const daySessions = getSessionsForDate(day);
            const isCurrentMonth = day.getMonth() === currentDate.getMonth();
            const isToday = day.toDateString() === new Date().toDateString();

            return (
              <div
                key={index}
                className={`bg-white p-2 min-h-[120px] ${!isCurrentMonth ? 'text-gray-300' : 'text-gray-900'
                  } ${isToday ? 'bg-blue-50' : ''}`}
              >
                <div className={`text-sm font-medium mb-1 ${isToday ? 'text-[#0b1224]' : ''}`}>
                  {day.getDate()}
                </div>
                <div className="space-y-1">
                  {daySessions.slice(0, 3).map((session, sessionIndex) => (
                    <div
                      key={sessionIndex}
                      className={`text-xs p-1 rounded truncate ${isSessionPast(session)
                        ? 'bg-gray-100 text-gray-500'
                        : isSessionToday(session)
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-blue-100 text-blue-800'
                        }`}
                      title={`${getSessionTypeIcon(session.sessionType)} ${session.title} - ${formatTime(session.startTime)}`}
                    >
                      {getSessionTypeIcon(session.sessionType)} {formatTime(session.startTime)}
                    </div>
                  ))}
                  {daySessions.length > 3 && (
                    <div className="text-xs text-gray-500">
                      +{daySessions.length - 3} more
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderListView = () => {
    const sortedSessions = [...sessions].sort((a, b) => new Date(a.startTime) - new Date(b.startTime));

    return (
      <div className="space-y-4">
        {sortedSessions.map((session) => (
          <div
            key={session._id}
            className={`bg-white border rounded-lg p-6 shadow-sm ${isSessionPast(session) ? 'opacity-30 bg-gray-100 cursor-not-allowed' : ''
              }`}
          >
            <div className="flex justify-between items-start mb-4">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <span className="text-2xl">{getSessionTypeIcon(session.sessionType)}</span>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{session.title}</h3>
                    <p className="text-sm text-gray-600">{getSessionTypeLabel(session.sessionType)}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-4 text-sm text-gray-600 mb-2">
                  <span>📍 {session.location}</span>
                  <span>👨‍🏫 {session.instructor.name}</span>
                  <span>👥 {session.currentBookings}/{session.maxCapacity}</span>
                  {session.price > 0 && <span>💰 ${session.price}</span>}
                </div>

                <div className="flex items-center space-x-2 mb-2">
                  <span className={`px-2 py-1 text-xs font-semibold rounded ${getDifficultyColor(session.difficultyLevel)}`}>
                    {session.difficultyLevel.replace('_', ' ')}
                  </span>
                  <span className={`px-2 py-1 text-xs font-semibold rounded ${getStatusColor(session.status)}`}>
                    {session.status}
                  </span>
                  {session.isAvailable && (
                    <span className="px-2 py-1 text-xs font-semibold rounded bg-blue-100 text-blue-800">
                      Available
                    </span>
                  )}
                </div>
              </div>

              <div className="text-right">
                <div className="text-lg font-semibold text-gray-900">
                  {formatDate(session.startTime)}
                </div>
                <div className="text-sm text-gray-600">
                  {formatTime(session.startTime)} - {formatTime(session.endTime)}
                </div>
                <div className="text-xs text-gray-500">
                  {session.duration} minutes
                </div>
              </div>
            </div>

            {session.description && (
              <p className="text-sm text-gray-700 mb-3">{session.description}</p>
            )}

            {session.requirements && (
              <div className="mb-3">
                <p className="text-sm font-medium text-gray-700 mb-1">Requirements:</p>
                <p className="text-sm text-gray-600">{session.requirements}</p>
              </div>
            )}

            {session.equipment && session.equipment.length > 0 && (
              <div className="mb-3">
                <p className="text-sm font-medium text-gray-700 mb-1">Equipment:</p>
                <div className="flex flex-wrap gap-1">
                  {session.equipment.map((item, index) => (
                    <span key={index} className="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded">
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {(user?.role === 'eventOffice' || user?.role === 'admin') && (
              <div className="mt-3 pt-3 border-t border-gray-200 space-y-2">
                {editingSessionId === session._id ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">Start time</label>
                      <input
                        type="datetime-local"
                        value={rescheduleForm.startTime}
                        onChange={(e) => setRescheduleForm({ ...rescheduleForm, startTime: e.target.value })}
                        className="w-full border px-2 py-2 rounded text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">End time</label>
                      <input
                        type="datetime-local"
                        value={rescheduleForm.endTime}
                        onChange={(e) => setRescheduleForm({ ...rescheduleForm, endTime: e.target.value })}
                        className="w-full border px-2 py-2 rounded text-sm"
                      />
                    </div>
                    <div className="md:col-span-2 flex gap-2">
                      <button
                        onClick={() => submitReschedule(session._id)}
                        disabled={rescheduleSubmitting}
                        className="px-3 py-2 bg-[#0b1224] text-white rounded text-sm disabled:opacity-50"
                      >
                        {rescheduleSubmitting ? 'Saving...' : 'Save schedule'}
                      </button>
                      <button
                        onClick={() => setEditingSessionId('')}
                        className="px-3 py-2 border rounded text-sm"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => startReschedule(session)}
                      className="px-3 py-2 bg-gray-100 text-gray-800 rounded text-sm hover:bg-gray-200"
                    >
                      ✏️ Edit date/time
                    </button>
                    <button
                      onClick={() => cancelSession(session._id)}
                      disabled={cancelSubmittingId === session._id}
                      className="px-3 py-2 bg-red-100 text-red-700 rounded text-sm hover:bg-red-200 disabled:opacity-50"
                    >
                      {cancelSubmittingId === session._id ? 'Cancelling...' : 'Cancel session'}
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Registration button for students/staff/TA/professors */}
            {user && ['student', 'staff', 'ta', 'professor'].includes(user.role) && session.status === 'scheduled' && (
              <div className="mt-4 pt-4 border-t border-gray-200">
                {session.isRegistered ? (
                  <button
                    onClick={() => handleUnregister(session._id)}
                    disabled={isSessionPast(session)}
                    className="w-full px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Unregister
                  </button>
                ) : (
                  <button
                    onClick={() => handleRegister(session._id)}
                    disabled={isSessionPast(session) || session.currentBookings >= session.maxCapacity}
                    className={`w-full px-4 py-2 rounded-md focus:outline-none focus:ring-2 transition-colors ${isSessionPast(session) || session.currentBookings >= session.maxCapacity
                        ? 'bg-gray-400 text-gray-200 cursor-not-allowed'
                        : 'bg-[#0b1224] text-white hover:bg-[#151b30] focus:ring-blue-500'
                      }`}
                  >
                    {isSessionPast(session) ? 'Past' : session.currentBookings >= session.maxCapacity ? 'Full' : 'Register'}
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex justify-center items-center min-h-64">
          <div className="text-lg">Loading gym schedule...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <BackButton className="mb-4" />
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Gym Schedule</h1>
          <div className="text-sm text-gray-600">
            View monthly gym sessions and classes
          </div>
        </div>
        <div className="flex items-center space-x-4">
          {/* Month Navigation */}
          <div className="flex items-center space-x-2">
            <button
              onClick={() => navigateMonth(-1)}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-md"
              title="Previous Month"
            >
              ←
            </button>
            <div className="text-lg font-semibold text-gray-900 min-w-[120px] text-center">
              {new Date(currentDate).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </div>
            <button
              onClick={() => navigateMonth(1)}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-md"
              title="Next Month"
            >
              →
            </button>
            <button
              onClick={goToToday}
              className="px-3 py-1 text-sm bg-gray-600 text-white rounded-md hover:bg-gray-700"
              title="Go to Current Month"
            >
              Today
            </button>
          </div>

          {(user?.role === 'eventOffice' || user?.role === 'admin') && (
            <Link
              to="/events-office/create-gym-session"
              className="px-4 py-2 bg-[#0b1224] text-white rounded-md hover:bg-[#151b30] focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
            >
              + Create Gym Session
            </Link>
          )}
        </div>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {/* Filters and Controls */}
      <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
          <div className="flex items-center space-x-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Session Type</label>
              <select
                value={selectedSessionType}
                onChange={(e) => setSelectedSessionType(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Types</option>
                {sessionTypes.map(type => (
                  <option key={type.value} value={type.value}>
                    {type.icon} {type.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
              <select
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Locations</option>
                {locations.map(location => (
                  <option key={location} value={location}>{location}</option>
                ))}
              </select>
            </div>

            <div className="flex items-end">
              <button
                onClick={() => {
                  setSelectedSessionType('all');
                  setSelectedLocation('all');
                }}
                className="px-3 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-gray-500"
              >
                Clear Filters
              </button>
            </div>
          </div>

          <div className="flex items-center space-x-2 ml-auto">
            <button
              onClick={() => setViewMode('calendar')}
              className={`px-4 py-2 text-sm font-medium rounded-md ${viewMode === 'calendar'
                ? 'bg-[#0b1224] text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
            >
              📅 Calendar
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`px-4 py-2 text-sm font-medium rounded-md ${viewMode === 'list'
                ? 'bg-[#0b1224] text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
            >
              📋 List
            </button>
          </div>
        </div>
      </div>

      {/* Statistics */}
      {stats && stats.stats && stats.stats.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Monthly Statistics</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {stats.stats.map((stat, index) => (
              <div key={index} className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">
                      {getSessionTypeIcon(stat._id)} {getSessionTypeLabel(stat._id)}
                    </p>
                    <p className="text-2xl font-bold text-gray-900">{stat.count}</p>
                    <p className="text-xs text-gray-500">sessions</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600">Capacity</p>
                    <p className="text-lg font-semibold text-gray-900">{stat.totalCapacity}</p>
                    <p className="text-xs text-gray-500">spots</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Schedule View */}
      {sessions.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-500 text-lg mb-4">No gym sessions found</div>
          <p className="text-gray-400">
            {selectedSessionType !== 'all' || selectedLocation !== 'all'
              ? 'Try adjusting your filters to see more sessions'
              : 'Gym sessions will appear here once they are scheduled'}
          </p>
        </div>
      ) : (
        viewMode === 'calendar' ? renderCalendarView() : renderListView()
      )}
    </div>
  );
}
