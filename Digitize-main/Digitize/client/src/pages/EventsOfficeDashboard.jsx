import { Link } from 'react-router-dom'

export default function EventsOfficeDashboard() {
  return (
    <div className="max-w-6xl mx-auto p-6">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Events Office Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Gym Management Card */}
        <div className="card">
          <div className="flex items-center mb-4">
            <div className="p-3 bg-blue-100 rounded-lg">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 ml-3">Gym Management</h2>
          </div>
          <p className="text-gray-600 mb-4">Create sessions and view the full gym schedule.</p>
          <div className="space-y-2">
            <Link
              to="/gym-schedule"
              className="btn btn-primary w-full justify-center"
            >
              View Gym Schedule
            </Link>
            <Link
              to="/events-office/create-gym-session"
              className="btn btn-primary w-full justify-center"
            >
              Create Gym Session
            </Link>
          </div>
        </div>
        {/* Bazaar Management Card */}
        <div className="card">
          <div className="flex items-center mb-4">
            <div className="p-3 bg-blue-100 rounded-lg">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 ml-3">Bazaar Management</h2>
          </div>
          <p className="text-gray-600 mb-4">Manage bazaars, create new ones, and handle vendor applications.</p>
          <div className="space-y-2">
            <Link
              to="/events-office/bazaars"
              className="btn btn-primary w-full justify-center"
            >
              View Bazaars
            </Link>
            <Link
              to="/events-office/create-bazaar"
              className="btn btn-primary w-full justify-center bg-emerald-600 hover:bg-emerald-700 border-transparent"
            >
              Create New Bazaar
            </Link>
          </div>
        </div>

        {/* Trip Management Card */}
        <div className="card">
          <div className="flex items-center mb-4">
            <div className="p-3 bg-blue-100 rounded-lg">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 ml-3">Trip Management</h2>
          </div>
          <p className="text-gray-600 mb-4">Manage trips, create new ones, and handle registrations.</p>
          <div className="space-y-2">
            <Link
              to="/events-office/trips"
              className="btn btn-primary w-full justify-center"
            >
              View Trips
            </Link>
            <Link
              to="/events-office/create-trip"
              className="btn btn-primary w-full justify-center bg-cyan-600 hover:bg-cyan-700 border-transparent"
            >
              Create New Trip
            </Link>
          </div>
        </div>

        {/* Workshop Management Card */}
        <div className="card">
          <div className="flex items-center mb-4">
            <div className="p-3 bg-yellow-100 rounded-lg">
              <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 ml-3">Workshop Management</h2>
          </div>
          <p className="text-gray-600 mb-4">Manage workshops, approve requests, and track status.</p>
          <div className="space-y-2">
            <Link
              to="/events-office/workshops"
              className="btn btn-primary w-full justify-center bg-yellow-600 hover:bg-yellow-700 border-transparent"
            >
              View Workshops
            </Link>
            <Link
              to="/events-office/pending-workshops"
              className="btn btn-primary w-full justify-center bg-orange-600 hover:bg-orange-700 border-transparent"
            >
              Pending Approvals
            </Link>
          </div>
        </div>

        {/* Conference Management Card */}
        <div className="card">
          <div className="flex items-center mb-4">
            <div className="p-3 bg-purple-100 rounded-lg">
              <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 ml-3">Conference Management</h2>
          </div>
          <p className="text-gray-600 mb-4">Manage conferences, create new ones, and track their status.</p>
          <div className="space-y-2">
            <Link
              to="/events-office/conferences"
              className="btn btn-primary w-full justify-center bg-purple-600 hover:bg-purple-700 border-transparent"
            >
              View Conferences
            </Link>
            <Link
              to="/events-office/create-conference"
              className="btn btn-primary w-full justify-center bg-indigo-600 hover:bg-indigo-700 border-transparent"
            >
              Create New Conference
            </Link>
          </div>
        </div>

        {/* All Events Management Card */}
        <div className="card">
          <div className="flex items-center mb-4">
            <div className="p-3 bg-indigo-100 rounded-lg">
              <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 ml-3">All Events Management</h2>
          </div>
          <p className="text-gray-600 mb-4">View all events, check registrations, and delete events safely.</p>
          <div className="space-y-2">
            <Link
              to="/events-office/all-events"
              className="btn btn-primary w-full justify-center bg-indigo-600 hover:bg-indigo-700 border-transparent"
            >
              Manage All Events
            </Link>
          </div>
        </div>

        {/* Volunteer Management Card */}
        <div className="card">
          <div className="flex items-center mb-4">
            <div className="p-3 bg-teal-100 rounded-lg">
              <svg className="w-6 h-6 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 ml-3">Volunteer Management</h2>
          </div>
          <p className="text-gray-600 mb-4">Create volunteer opportunities and manage applications.</p>
          <div className="space-y-2">
            <Link
              to="/events-office/volunteers"
              className="btn btn-primary w-full justify-center bg-teal-600 hover:bg-teal-700 border-transparent"
            >
              Manage Volunteers
            </Link>
          </div>
        </div>

        {/* Quick Actions Card */}
        <div className="card">
          <div className="flex items-center mb-4">
            <div className="p-3 bg-gray-100 rounded-lg">
              <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 ml-3">Quick Actions</h2>
          </div>
          <p className="text-gray-600 mb-4">Access frequently used features and tools.</p>
          <div className="space-y-2">
            <Link
              to="/search-events"
              className="btn btn-primary w-full justify-center bg-gray-600 hover:bg-gray-700 border-transparent"
            >
              Search Events
            </Link>
          </div>
        </div>

        {/* Vendor Documents Card */}
        <div className="card">
          <div className="flex items-center mb-4">
            <div className="p-3 bg-amber-100 rounded-lg">
              <svg className="w-6 h-6 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 ml-3">Vendor Documents</h2>
          </div>
          <p className="text-gray-600 mb-4">Review uploaded tax cards and business logos before approving requests.</p>
          <Link
            to="/events-office/vendor-documents"
            className="btn btn-primary w-full justify-center bg-amber-500 hover:bg-amber-600 border-transparent"
          >
            Review Documents
          </Link>
        </div>
      </div>
    </div>
  )
}
