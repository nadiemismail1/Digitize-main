import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'

export default function RoleSidebar() {
  const location = useLocation()
  const { user, logout } = useAuth()

  if (!user || user.role === 'admin' || user.role === 'eventOffice') return null

  const isActive = (path) => location.pathname.startsWith(path)

  const baseLinks = [
    { to: '/search-events', label: 'Search Events', roles: ['student', 'staff', 'ta', 'professor', 'vendor'] },
    { to: '/favorites', label: 'Favorites', roles: ['student', 'staff', 'ta', 'professor'] },
    { to: '/my-registrations', label: 'My Registrations', roles: ['student', 'staff', 'ta', 'professor'] },
    { to: '/gym-schedule', label: 'Gym Schedule', roles: ['student', 'staff', 'ta', 'professor'] },
    { to: '/loyalty-partners', label: 'Loyalty Partners', roles: ['student', 'staff', 'ta', 'professor'] },
    { to: '/vendor-polls', label: 'Vendor Polls', roles: ['student', 'staff', 'ta', 'professor'] },
    { to: '/feedback', label: 'Feedback', roles: ['student', 'staff', 'ta', 'professor'] }
  ]

  const roleSpecific = {
    student: [
      { to: '/dashboard/student', label: 'Dashboard' },
      { to: '/courts', label: 'Courts' },
      { to: '/marketplace', label: 'Marketplace' }
    ],
    staff: [
      { to: '/dashboard/staff', label: 'Dashboard' }
    ],
    ta: [
      { to: '/dashboard/ta', label: 'Dashboard' }
    ],
    professor: [
      { to: '/dashboard/professor', label: 'Dashboard' },
      { to: '/dashboard/professor/workshops', label: 'Workshops' },
      { to: '/dashboard/professor/create-workshop', label: 'Create Workshop' },
      { to: '/dashboard/professor/workshop-edit-requests', label: 'Workshop Edit Requests' },
      { to: '/dashboard/professor/conferences', label: 'Conferences' },
      { to: '/dashboard/professor/create-conference', label: 'Create Conference' }
    ],
    vendor: [
      { to: '/dashboard/vendor', label: 'Dashboard' },
      { to: '/bazaars', label: 'Bazaars' },
      { to: '/vendor-booth-application', label: 'Booth Applications' },
      { to: '/vendor/participations', label: 'Participations' },
      { to: '/vendor-requests', label: 'Requests' },
      { to: '/vendor/loyalty-program', label: 'Loyalty Program' }
    ]
  }

  const linksToRender = [
    ...(roleSpecific[user.role] || []),
    ...baseLinks.filter(link => link.roles.includes(user.role))
  ]

  return (
    <aside className="w-64 bg-[#0b1224] text-white h-screen sticky top-0 flex flex-col shadow-2xl overflow-hidden">
      <div className="px-5 py-6 border-b border-white/10">
        <p className="text-xs uppercase tracking-[0.2em] text-white/60 mb-2">Menu</p>
        <h2 className="text-xl font-semibold leading-tight capitalize">{user.role === 'ta' ? 'TA' : user.role}</h2>
      </div>
      <nav className="flex-1 px-4 py-5 space-y-1 overflow-y-auto">
        {linksToRender.map((link) => (
          <Link
            key={link.to}
            to={link.to}
            className={`block px-4 py-2.5 rounded-lg border transition-all ${isActive(link.to)
              ? 'bg-white/10 border-white/10 text-white shadow-sm'
              : 'border-transparent text-slate-200 hover:bg-white/5 hover:text-white'
              }`}
          >
            {link.label}
          </Link>
        ))}
      </nav>
      <div className="p-4 border-t border-white/10">
        <button
          onClick={logout}
          className="w-full px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors border border-white/10"
        >
          Logout
        </button>
      </div>
    </aside>
  )
}
