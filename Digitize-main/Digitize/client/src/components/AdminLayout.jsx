import AdminSidebar from './AdminSidebar.jsx'
import NotificationBell from './NotificationBell.jsx'
import { Link, useLocation } from 'react-router-dom'

export default function AdminLayout({ children }) {
  const location = useLocation()
  const path = location.pathname

  return (
    <div className="flex min-h-screen bg-gray-100">
      <AdminSidebar />
      <div className="flex-1 flex flex-col overflow-auto">
        <div className="p-4 border-b bg-white flex justify-end items-center gap-4\">
          <NotificationBell />
        </div>
        <div className="flex-1 p-6 overflow-auto">
          {children}
        </div>
      </div>
    </div>
  )
}
