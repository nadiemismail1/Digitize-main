import { useEffect, useState } from 'react'

const ratings = [1, 2, 3, 4, 5]

export default function EventFeedbackForm({
  initialRating = 5,
  initialComment = '',
  onSubmit,
  disabled = false,
  loading = false,
  errorMessage = '',
  helperText = ''
}) {
  const [rating, setRating] = useState(initialRating)
  const [comment, setComment] = useState(initialComment)

  useEffect(() => setRating(initialRating), [initialRating])
  useEffect(() => setComment(initialComment), [initialComment])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!onSubmit || disabled || loading) return
    onSubmit({ rating, comment: comment.trim() })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 bg-white border border-gray-200 rounded-lg p-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Rate this event</label>
        <div className="flex items-center gap-3">
          {ratings.map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setRating(value)}
              className={`w-10 h-10 rounded-full border text-sm font-semibold ${
                rating === value
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400'
              }`}
              disabled={disabled || loading}
            >
              {value}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Comment (optional)</label>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Share highlights or ideas to improve future sessions..."
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          rows={4}
          maxLength={1000}
          disabled={disabled || loading}
        />
        <p className="text-xs text-gray-500 mt-1">{comment.length}/1000 characters</p>
      </div>

      {errorMessage && <p className="text-sm text-red-600">{errorMessage}</p>}
      {helperText && !errorMessage && <p className="text-sm text-gray-600">{helperText}</p>}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={disabled || loading}
          className="inline-flex items-center px-4 py-2 text-sm font-medium rounded-md bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {loading ? 'Submitting...' : 'Submit feedback'}
        </button>
      </div>
    </form>
  )
}
