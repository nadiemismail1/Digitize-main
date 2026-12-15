import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'

export default function AdminSidebar() {
  const location = useLocation()
  const { logout } = useAuth()

  const isActive = (path) => {
    return location.pathname === path
  }

  return (
    <div className="w-64 bg-[#0b1224] text-white h-screen sticky top-0 flex flex-col shadow-2xl overflow-hidden">
      <div className="px-5 py-6 border-b border-white/10">
        <p className="text-xs uppercase tracking-[0.2em] text-white/60 mb-2">Menu</p>
        <h2 className="text-xl font-semibold leading-tight">Admin</h2>
        <p className="text-xs text-white/60 mt-1">Campus Events Management</p>
      </div>

      <nav className="flex-1 px-4 py-5 space-y-1 overflow-y-auto">
        <Link
          to="/admin"
          className={`block px-4 py-2.5 rounded-lg border transition-all ${isActive('/admin')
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

        <Link
          to="/admin/users"
          className={`block px-4 py-2.5 rounded-lg border transition-all ${isActive('/admin/users')
            ? 'bg-white/10 border-white/10 text-white shadow-sm'
            : 'border-transparent text-slate-200 hover:bg-white/5 hover:text-white'
            }`}
        >
          <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
          </svg>
          User Management
        </Link>

        <Link
          to="/admin/feedback"
          className={`block px-4 py-2.5 rounded-lg border transition-all ${isActive('/admin/feedback')
            ? 'bg-white/10 border-white/10 text-white shadow-sm'
            : 'border-transparent text-slate-200 hover:bg-white/5 hover:text-white'
            }`}
        >
          <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 11V7a4 4 0 118 0v4" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13h14a2 2 0 012 2v4H3v-4a2 2 0 012-2z" />
          </svg>
          Feedback Moderation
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
          to="/admin/gym-schedule"
          className={`block px-4 py-2.5 rounded-lg border transition-all ${isActive('/admin/gym-schedule')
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
          to="/study-rooms"
          className={`block px-4 py-2.5 rounded-lg border transition-all ${isActive('/study-rooms')
            ? 'bg-white/10 border-white/10 text-white shadow-sm'
            : 'border-transparent text-slate-200 hover:bg-white/5 hover:text-white'
            }`}
        >
          <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
          Study Rooms
        </Link>

        <Link
          to="/admin/volunteers"
          className={`block px-4 py-2.5 rounded-lg border transition-all ${isActive('/admin/volunteers')
            ? 'bg-white/10 border-white/10 text-white shadow-sm'
            : 'border-transparent text-slate-200 hover:bg-white/5 hover:text-white'
            }`}
        >
          <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
          Volunteers
        </Link>

        <Link
          to="/admin/workshop-proposals"
          className={`block px-4 py-2.5 rounded-lg border transition-all ${isActive('/admin/workshop-proposals')
            ? 'bg-white/10 border-white/10 text-white shadow-sm'
            : 'border-transparent text-slate-200 hover:bg-white/5 hover:text-white'
            }`}
        >
          <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
          Skill Swap
        </Link>

        <Link
          to="/admin/vendor-requests-manager"
          className={`block px-4 py-2.5 rounded-lg border transition-all ${isActive('/admin/vendor-requests-manager')
            ? 'bg-white/10 border-white/10 text-white shadow-sm'
            : 'border-transparent text-slate-200 hover:bg-white/5 hover:text-white'
            }`}
        >
          <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
          Vendor Requests
        </Link>

        <Link
          to="/admin/vendor-documents"
          className={`block px-4 py-2.5 rounded-lg border transition-all ${isActive('/admin/vendor-documents')
            ? 'bg-white/10 border-white/10 text-white shadow-sm'
            : 'border-transparent text-slate-200 hover:bg-white/5 hover:text-white'
            }`}
        >
          <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          Vendor Documents
        </Link>

        <Link
          to="/admin/loyalty-partners"
          className={`block px-4 py-2.5 rounded-lg border transition-all ${isActive('/admin/loyalty-partners')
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
          to="/admin/loyalty-requests"
          className={`block px-4 py-2.5 rounded-lg border transition-all ${isActive('/admin/loyalty-requests')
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
          to="/admin/marketplace"
          className={`block px-4 py-2.5 rounded-lg border transition-all ${isActive('/admin/marketplace')
            ? 'bg-white/10 border-white/10 text-white shadow-sm'
            : 'border-transparent text-slate-200 hover:bg-white/5 hover:text-white'
            }`}
        >
          <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7h16M4 12h16M4 17h16" />
          </svg>
          Marketplace
        </Link>

        <Link
          to="/admin/reports"
          className={`block px-4 py-2.5 rounded-lg border transition-all ${isActive('/admin/reports')
            ? 'bg-white/10 border-white/10 text-white shadow-sm'
            : 'border-transparent text-slate-200 hover:bg-white/5 hover:text-white'
            }`}
        >
          <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3v18h18" />
          </svg>
          Reports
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
