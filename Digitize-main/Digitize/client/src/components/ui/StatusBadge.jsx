export default function StatusBadge({ status }) {
  const getStatusStyles = (status) => {
    const baseClasses = 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium'
    
    switch (status) {
      case 'active':
        return `${baseClasses} bg-blue-100 text-blue-800`
      case 'blocked':
        return `${baseClasses} bg-red-100 text-red-800`
      default:
        return `${baseClasses} bg-gray-100 text-gray-800`
    }
  }

  const getStatusLabel = (status) => {
    switch (status) {
      case 'active':
        return 'Active'
      case 'blocked':
        return 'Blocked'
      default:
        return status || 'Active'
    }
  }

  return (
    <span className={getStatusStyles(status)}>
      {getStatusLabel(status)}
    </span>
  )
}
