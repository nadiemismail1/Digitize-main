export default function EventFeedbackSummary({
  averageRating = 0,
  ratingCount = 0,
  onViewAll,
  className = ''
}) {
  const hasRatings = ratingCount > 0
  const displayRating = hasRatings ? Number(averageRating).toFixed(1) : '—'

  return (
    <div className={`flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-4 rounded-lg border border-gray-200 bg-white ${className}`}>
      <div>
        <p className="text-sm uppercase tracking-wide text-gray-500">Attendee Feedback</p>
        <div className="flex items-baseline gap-3">
          <span className="text-4xl font-semibold text-gray-900">{displayRating}</span>
          <span className="text-sm text-gray-600">/ 5</span>
        </div>
        <p className="text-sm text-gray-600">
          {hasRatings ? `${ratingCount} review${ratingCount === 1 ? '' : 's'}` : 'Not rated yet'}
        </p>
      </div>
      {onViewAll && (
        <button
          type="button"
          onClick={onViewAll}
          className="self-start md:self-auto inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
        >
          View feedback
        </button>
      )}
    </div>
  )
}
