import { Link } from 'react-router-dom'

export default function StudentDashboard() {
  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Student Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="card">
          <h2 className="text-lg font-semibold mb-2">Events</h2>
          <p className="text-sm text-gray-600 mb-3">Search and register for events</p>
          <Link to="/search-events" className="btn btn-primary">Search Events</Link>
        </div>
        <div className="card">
          <h2 className="text-lg font-semibold mb-2">Courts</h2>
          <p className="text-sm text-gray-600 mb-3">Book basketball, football, or tennis sessions</p>
          <Link to="/courts" className="btn btn-primary">Open Courts</Link>
        </div>
        <div className="card">
          <h2 className="text-lg font-semibold mb-2">Study Rooms</h2>
          <p className="text-sm text-gray-600 mb-3">Book quiet study rooms in buildings B, C, D</p>
          <Link to="/study-rooms" className="btn btn-primary">Book Room</Link>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
          <div className="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4 text-2xl">
            💡
          </div>
          <h3 className="text-lg font-bold text-gray-900 mb-2">Skill Swap</h3>
          <p className="text-gray-600 mb-4 text-sm">Propose a micro-workshop to teach your peers.</p>
          <Link to="/propose-workshop" className="text-purple-600 font-medium text-sm hover:underline">Propose Workshop →</Link>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
          <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4 text-2xl">
            🤝
          </div>
          <h3 className="text-lg font-bold text-gray-900 mb-2">Volunteer</h3>
          <p className="text-gray-600 mb-4 text-sm">Find volunteer opportunities and track your applications.</p>
          <div className="flex flex-col gap-2">
            <Link to="/volunteer-opportunities" className="text-blue-600 font-medium text-sm hover:underline">Browse Opportunities →</Link>
            <Link to="/my-volunteer-applications" className="text-blue-600 font-medium text-sm hover:underline">My Applications →</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
