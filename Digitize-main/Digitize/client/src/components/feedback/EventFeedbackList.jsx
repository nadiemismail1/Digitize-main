export default function EventFeedbackList({
  items = [],
  loading = false,
  currentUserId,
  onDelete,
  onLoadMore,
  hasMore = false
}) {
  if (loading && items.length === 0) {
    return (
      <div className="p-6 text-center text-gray-500">
        Loading feedback...
      </div>
    )
  }

  if (!loading && items.length === 0) {
    return (
      <div className="p-6 text-center text-gray-500 border rounded-lg bg-white">
        No feedback yet.
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {items.map((item) => {
        const isAuthor = currentUserId && item.author === currentUserId
        const snapshot = item.authorSnapshot || {}

        return (
          <div key={item._id} className="border border-gray-200 rounded-lg bg-white p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-900">{snapshot.name || 'Attendee'}</p>
                <p className="text-xs text-gray-500">{snapshot.role}</p>
              </div>
              <div className="text-right">
                <p className="text-lg font-semibold text-blue-600">{item.rating}/5</p>
                <p className="text-xs text-gray-500">
                  {new Date(item.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
            {item.comment && (
              <p className="mt-3 text-sm text-gray-700 whitespace-pre-line">{item.comment}</p>
            )}
            {isAuthor && onDelete && (
              <div className="mt-3 text-right">
                <button
                  type="button"
                  onClick={() => onDelete(item)}
                  className="text-xs text-red-600 hover:text-red-700"
                >
                  Delete my feedback
                </button>
              </div>
            )}
          </div>
        )
      })}

      {hasMore && (
        <div className="text-center">
          <button
            type="button"
            onClick={onLoadMore}
            className="px-4 py-2 text-sm font-medium text-blue-600 border border-blue-200 rounded-md hover:bg-blue-50"
            disabled={loading}
          >
            {loading ? 'Loading...' : 'Load more'}
          </button>
        </div>
      )}
    </div>
  )
}
