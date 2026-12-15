import NotificationBell from './NotificationBell.jsx'
import RoleSidebar from './RoleSidebar.jsx'
import { useAuth } from '../hooks/useAuth.js'

export default function RoleLayout({ children }) {
  const { user } = useAuth()

  if (!user || user.role === 'admin' || user.role === 'eventOffice') {
    return children
  }

  const showWallet = ['student', 'staff', 'ta', 'professor'].includes(user.role)
  const displayName = user.name || `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email

  return (
    <div className="flex min-h-screen bg-gray-100">
      <RoleSidebar />
      <main className="flex-1 flex flex-col bg-gray-50">
        <header className="px-6 py-4 border-b border-gray-200 bg-white flex items-center justify-between gap-6 shadow-sm">
          <div className="flex flex-col">
            <span className="text-xs uppercase tracking-[0.2em] text-gray-500">Logged in as</span>
            <span className="font-semibold text-gray-900 text-sm">{displayName}</span>
          </div>
          <div className="flex items-center gap-4">
            {showWallet && (
              <span className="text-sm text-gray-700">
                Wallet:{' '}
                <b className="text-green-700">
                  {Number(user.walletBalance || 0).toLocaleString()} {import.meta.env.VITE_CURRENCY || 'USD'}
                </b>
              </span>
            )}
            <div className="rounded-full bg-gray-100 p-2 shadow-sm">
              <NotificationBell />
            </div>
          </div>
        </header>
        <div className="flex-1 p-6 overflow-y-auto">
          {children}
        </div>
      </main>
    </div>
  )
}
