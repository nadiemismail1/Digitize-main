import { Link } from 'react-router-dom';

export default function ProfessorDashboard() {
  return (
    <div className="max-w-6xl mx-auto p-6">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Professor Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Workshop Management Card */}
        <div className="card">
          <div className="flex items-center mb-4">
            <div className="p-3 bg-blue-100 rounded-lg">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 ml-3">Workshop Management</h2>
          </div>
          <p className="text-gray-600 mb-4">Manage your workshops, create new ones, and track their status.</p>
          <div className="space-y-2">
            <Link
              to="/dashboard/professor/workshops"
              className="btn btn-primary w-full justify-center"
            >
              View My Workshops
            </Link>
            <Link
              to="/dashboard/professor/create-workshop"
              className="btn btn-primary w-full justify-center"
            >
              Create New Workshop
            </Link>
            <Link
              to="/dashboard/professor/workshop-edit-requests"
              className="btn w-full justify-center bg-blue-100 text-blue-700 hover:bg-blue-200 border-transparent"
            >
              Review Edit Requests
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
          <p className="text-gray-600 mb-4">Manage your conferences, create new ones, and track their status.</p>
          <div className="space-y-2">
            <Link
              to="/dashboard/professor/conferences"
              className="btn btn-primary w-full justify-center bg-purple-600 hover:bg-purple-700 border-transparent"
            >
              View My Conferences
            </Link>
            <Link
              to="/dashboard/professor/create-conference"
              className="btn btn-primary w-full justify-center bg-indigo-600 hover:bg-indigo-700 border-transparent"
            >
              Create New Conference
            </Link>
          </div>
        </div>

        {/* Quick Actions Card */}
        <div className="card">
          <div className="flex items-center mb-4">
            <div className="p-3 bg-blue-100 rounded-lg">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
            <Link
              to="/my-registrations"
              className="btn btn-primary w-full justify-center bg-purple-600 hover:bg-purple-700 border-transparent"
            >
              My Registrations
            </Link>
          </div>
        </div>

        {/* Statistics Card */}
        <div className="card">
          <div className="flex items-center mb-4">
            <div className="p-3 bg-yellow-100 rounded-lg">
              <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 ml-3">Event Statistics</h2>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Total Workshops:</span>
              <span className="font-semibold text-blue-600">0</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Total Conferences:</span>
              <span className="font-semibold text-purple-600">0</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Upcoming Events:</span>
              <span className="font-semibold text-blue-600">0</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity Section */}
      <div className="mt-8">
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Activity</h2>
          <div className="text-gray-500 text-center py-8">
            <svg className="mx-auto h-12 w-12 text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p>No recent activity to display.</p>
            <p className="text-sm mt-2">Create your first workshop to get started!</p>
          </div>
        </div>
      </div>
    </div>
  );
}


