import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'

export default function EventsOfficeSidebar() {
  const location = useLocation()
  const { logout } = useAuth()

  const isActive = (path) => {
    return location.pathname === path
  }

  return (
    <div className="w-64 bg-[#0b1224] text-white h-screen sticky top-0 flex flex-col shadow-2xl overflow-hidden">
      <div className="px-5 py-6 border-b border-white/10">
        <p className="text-xs uppercase tracking-[0.2em] text-white/60 mb-2">Menu</p>
        <h2 className="text-xl font-semibold leading-tight">Events Office</h2>
        <p className="text-xs text-white/60 mt-1">Event Management System</p>
      </div>

      <nav className="flex-1 px-4 py-5 space-y-1 overflow-y-auto">
        <Link
          to="/events-office"
          className={`block px-4 py-2.5 rounded-lg border transition-all ${isActive('/events-office')
            ? 'bg-white/10 border-white/10 text-white shadow-sm'
            : 'border-transparent text-slate-200 hover:bg-white/5 hover:text-white'
            }`}
        >
          <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5a2 2 0 012-2h4a2 2 0 012 2v2H8V5z" />
          </svg>
          Dashboard
        </Link>

        <div className="ml-4 space-y-1">
          <Link
            to="/events-office/bazaars"
            className={`block px-4 py-2.5 rounded-lg border transition-all text-sm ${isActive('/events-office/bazaars')
              ? 'bg-white/10 border-white/10 text-white shadow-sm'
              : 'border-transparent text-slate-200 hover:bg-white/5 hover:text-white'
              }`}
          >
            <svg className="w-4 h-4 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
            Bazaars
          </Link>

          <Link
            to="/events-office/trips"
            className={`block px-4 py-2.5 rounded-lg border transition-all text-sm ${isActive('/events-office/trips')
              ? 'bg-white/10 border-white/10 text-white shadow-sm'
              : 'border-transparent text-slate-200 hover:bg-white/5 hover:text-white'
              }`}
          >
            <svg className="w-4 h-4 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            Trips
          </Link>

          <Link
            to="/events-office/workshops"
            className={`block px-4 py-2.5 rounded-lg border transition-all text-sm ${isActive('/events-office/workshops')
              ? 'bg-white/10 border-white/10 text-white shadow-sm'
              : 'border-transparent text-slate-200 hover:bg-white/5 hover:text-white'
              }`}
          >
            <svg className="w-4 h-4 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
            Workshops
          </Link>

          <Link
            to="/events-office/conferences"
            className={`block px-4 py-2.5 rounded-lg border transition-all text-sm ${isActive('/events-office/conferences')
              ? 'bg-white/10 border-white/10 text-white shadow-sm'
              : 'border-transparent text-slate-200 hover:bg-white/5 hover:text-white'
              }`}
          >
            <svg className="w-4 h-4 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
            Conferences
          </Link>

          <Link
            to="/events-office/all-events"
            className={`block px-4 py-2.5 rounded-lg border transition-all text-sm ${isActive('/events-office/all-events')
              ? 'bg-white/10 border-white/10 text-white shadow-sm'
              : 'border-transparent text-slate-200 hover:bg-white/5 hover:text-white'
              }`}
          >
            <svg className="w-4 h-4 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
            </svg>
            All Events
          </Link>

          <Link
            to="/events-office/vendor-requests-manager"
            className={`block px-4 py-2.5 rounded-lg border transition-all text-sm ${isActive('/events-office/vendor-requests-manager')
              ? 'bg-white/10 border-white/10 text-white shadow-sm'
              : 'border-transparent text-slate-200 hover:bg-white/5 hover:text-white'
              }`}
          >
            <svg className="w-4 h-4 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            Vendor Requests
          </Link>
        </div>

        <Link
          to="/events-office/reports"
          className={`block px-4 py-2.5 rounded-lg border transition-all ${isActive('/events-office/reports')
            ? 'bg-white/10 border-white/10 text-white shadow-sm'
            : 'border-transparent text-slate-200 hover:bg-white/5 hover:text-white'
            }`}
        >
          <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3v18h18" />
          </svg>
          Reports
        </Link>

        <Link
          to="/search-events"
          className={`block px-4 py-2.5 rounded-lg border transition-all ${isActive('/search-events')
            ? 'bg-white/10 border-white/10 text-white shadow-sm'
            : 'border-transparent text-slate-200 hover:bg-white/5 hover:text-white'
            }`}
        >
          <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          Search Events
        </Link>

        <Link
          to="/events-office/feedback"
          className={`block px-4 py-2.5 rounded-lg border transition-all ${isActive('/events-office/feedback')
            ? 'bg-white/10 border-white/10 text-white shadow-sm'
            : 'border-transparent text-slate-200 hover:bg-white/5 hover:text-white'
            }`}
        >
          <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-.867 0-1.732.5-2.598 1.5-.866 1-1.299 1.5-1.299 2.5S8.536 14.5 9.402 15.5 11.133 17 12 17s1.732-.5 2.598-1.5c.866-1 .299-1.5.299-2.5s-.433-1.5-1.299-2.5C13.732 8.5 12.867 8 12 8z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 13v-2a7 7 0 00-14 0v2" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l-1 2m15-2l1 2" />
          </svg>
          Feedback
        </Link>

        <Link
          to="/events-office/loyalty-partners"
          className={`block px-4 py-2.5 rounded-lg border transition-all ${isActive('/events-office/loyalty-partners')
            ? 'bg-white/10 border-white/10 text-white shadow-sm'
            : 'border-transparent text-slate-200 hover:bg-white/5 hover:text-white'
            }`}
        >
          <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Loyalty Partners
        </Link>

        <Link
          to="/events-office/loyalty-requests"
          className={`block px-4 py-2.5 rounded-lg border transition-all ${isActive('/events-office/loyalty-requests')
            ? 'bg-white/10 border-white/10 text-white shadow-sm'
            : 'border-transparent text-slate-200 hover:bg-white/5 hover:text-white'
            }`}
        >
          <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
          </svg>
          Loyalty Requests
        </Link>

        <Link
          to="/gym-schedule"
          className={`block px-4 py-2.5 rounded-lg border transition-all ${isActive('/gym-schedule')
            ? 'bg-white/10 border-white/10 text-white shadow-sm'
            : 'border-transparent text-slate-200 hover:bg-white/5 hover:text-white'
            }`}
        >
          <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
          Gym Schedule
        </Link>

        <Link
          to="/events-office/create-gym-session"
          className={`block px-4 py-2.5 rounded-lg border transition-all text-sm ${isActive('/events-office/create-gym-session')
            ? 'bg-white/10 border-white/10 text-white shadow-sm'
            : 'border-transparent text-slate-200 hover:bg-white/5 hover:text-white'
            }`}
        >
          <svg className="w-4 h-4 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          Create Gym Session
        </Link>
      </nav>

      <div className="p-4 border-t border-white/10">
        <button
          onClick={logout}
          className="w-full px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors border border-white/10"
        >
          <div className="flex items-center">
            <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Logout
          </div>
        </button>
      </div>
    </div>
  )
}
