import { Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

export default function EventsOfficeRoute({ children }) {
  const { user } = useAuth()
  
  if (!user) {
    return <Navigate to="/login" replace />
  }
  
  if (user.role !== 'eventOffice') {
    return <Navigate to="/login" replace />
  }
  
  return children
}
