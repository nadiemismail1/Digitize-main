import { useEffect, useMemo, useState } from 'react'
import { api } from '../api.js'

const defaultFormState = {
  name: '',
  location: 'GUC Cairo',
  startDate: '',
  startTime: '',
  endDate: '',
  endTime: '',
  registrationDeadlineDate: '',
  registrationDeadlineTime: '',
  shortDescription: '',
  fullAgenda: '',
  facultyResponsible: 'MET',
  participatingProfessors: '',
  requiredBudget: '',
  fundingSource: 'GUC',
  extraResources: '',
  capacity: ''
}

const toLocalDateInput = (value) => {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const tzOffset = date.getTimezoneOffset()
  const local = new Date(date.getTime() - tzOffset * 60000)
  return local.toISOString().slice(0, 10)
}

const toLocalTimeInput = (value) => {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const tzOffset = date.getTimezoneOffset()
  const local = new Date(date.getTime() - tzOffset * 60000)
  return local.toISOString().slice(11, 16)
}

const mapWorkshopToForm = (workshop) => ({
  name: workshop?.title || '',
  location: workshop?.location || 'GUC Cairo',
  startDate: toLocalDateInput(workshop?.startDate),
  startTime: toLocalTimeInput(workshop?.startDate),
  endDate: toLocalDateInput(workshop?.endDate),
  endTime: toLocalTimeInput(workshop?.endDate),
  registrationDeadlineDate: toLocalDateInput(workshop?.registrationDeadline),
  registrationDeadlineTime: toLocalTimeInput(workshop?.registrationDeadline),
  shortDescription: workshop?.shortDescription || workshop?.description || '',
  fullAgenda: workshop?.fullAgenda || '',
  facultyResponsible: workshop?.facultyResponsible || 'MET',
  participatingProfessors: (workshop?.participatingProfessors || []).join(', '),
  requiredBudget: workshop?.requiredBudget?.toString() || '',
  fundingSource: workshop?.fundingSource || 'GUC',
  extraResources: workshop?.extraResources || '',
  capacity: workshop?.capacity?.toString() || ''
})

export default function EventsOfficeWorkshopEditRequests() {
  const [workshops, setWorkshops] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')
  const [formSuccess, setFormSuccess] = useState('')
  const [reason, setReason] = useState('')
  const [activeWorkshop, setActiveWorkshop] = useState(null)
  const [form, setForm] = useState(defaultFormState)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      setError('')
      try {
        const res = await api.get('/workshops/all')
        setWorkshops(res.data || [])
      } catch (err) {
        console.error('Failed to load workshops', err)
        setError('Failed to load workshops. Please try again later.')
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [])

  const handleOpenForm = (workshop) => {
    setActiveWorkshop(workshop)
    setForm(mapWorkshopToForm(workshop))
    setReason('')
    setFormError('')
    setFormSuccess('')
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({
      ...prev,
      [name]: name === 'participatingProfessors' ? value : value
    }))
  }

  const proposedChanges = useMemo(() => {
    if (!activeWorkshop) return {}

    const toDate = (date, time) => {
      if (!date || !time) return null
      const isoString = `${date}T${time}:00`
      const result = new Date(isoString)
      return Number.isNaN(result.getTime()) ? null : result.toISOString()
    }

    const startDate = toDate(form.startDate, form.startTime)
    const endDate = toDate(form.endDate, form.endTime)
    const regDeadline = toDate(form.registrationDeadlineDate, form.registrationDeadlineTime)

    const participating = form.participatingProfessors
      .split(',')
      .map((prof) => prof.trim())
      .filter(Boolean)

    return {
      title: form.name,
      description: form.shortDescription,
      shortDescription: form.shortDescription,
      fullAgenda: form.fullAgenda,
      location: form.location,
      facultyResponsible: form.facultyResponsible,
      participatingProfessors: participating,
      requiredBudget: form.requiredBudget ? Number(form.requiredBudget) : undefined,
      fundingSource: form.fundingSource,
      extraResources: form.extraResources,
      capacity: form.capacity ? Number(form.capacity) : undefined,
      startDate,
      endDate,
      registrationDeadline: regDeadline
    }
  }, [activeWorkshop, form])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!activeWorkshop?._id) return
    setFormError('')
    setFormSuccess('')

    if (!form.name.trim()) {
      setFormError('Workshop name is required.')
      return
    }

    if (!proposedChanges.startDate || !proposedChanges.endDate || !proposedChanges.registrationDeadline) {
      setFormError('Please provide start/end dates and registration deadline.')
      return
    }

    setSubmitting(true)
    try {
      const cleanedChanges = Object.fromEntries(
        Object.entries(proposedChanges).filter(([, value]) => value !== undefined && value !== null)
      )
      if (Object.keys(cleanedChanges).length === 0) {
        setFormError('Please adjust at least one field before submitting a request.')
        setSubmitting(false)
        return
      }

      const payload = {
        eventId: activeWorkshop._id,
        proposedChanges: cleanedChanges,
        reason
      }
      await api.post('/public/events/request-edit', payload)
      setFormSuccess('Edit request submitted successfully for review.')
      setFormError('')
    } catch (err) {
      console.error('Failed to submit edit request', err)
      const message = err?.response?.data?.message || 'Failed to submit edit request. Please try again.'
      setFormError(message)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return <div className="p-6">Loading workshops...</div>
  }

  if (error) {
    return <div className="p-6 text-red-600">{error}</div>
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Request Workshop Edits</h1>
          <p className="text-gray-600 mt-1">Review existing workshops and request adjustments from professors.</p>
        </div>
      </div>

      {workshops.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-lg p-8 text-center text-gray-500">
          No workshops available at the moment.
        </div>
      ) : (
        <div className="space-y-4">
          {workshops.map((workshop) => (
            <div key={workshop._id} className="bg-white border border-gray-200 rounded-lg p-5 shadow-sm">
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">{workshop.title}</h2>
                  <p className="text-sm text-gray-600 mt-1">{workshop.shortDescription}</p>
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-gray-500">
                    <span>📍 {workshop.location}</span>
                    <span>👥 Capacity: {workshop.capacity}</span>
                    <span>🏛️ Faculty: {workshop.facultyResponsible}</span>
                    <span>💰 Budget: {workshop.requiredBudget} EGP</span>
                  </div>
                </div>
                <button
                  onClick={() => handleOpenForm(workshop)}
                  className="self-start px-4 py-2 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700 transition-colors"
                >
                  Request Edit
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeWorkshop && (
        <div className="mt-8 bg-white border border-gray-200 rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Request changes for {activeWorkshop.title}</h2>
              <p className="text-gray-500 text-sm">Adjust the details below and submit for the professor&apos;s review.</p>
            </div>
            <button
              onClick={() => {
                setActiveWorkshop(null)
                setForm(defaultFormState)
                setReason('')
                setFormError('')
                setFormSuccess('')
              }}
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              Close
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Workshop Name *</label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Location *</label>
                <select
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  required
                >
                  <option value="GUC Cairo">GUC Cairo</option>
                  <option value="GUC Berlin">GUC Berlin</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Start Date & Time *</label>
                <input
                  type="date"
                  name="startDate"
                  value={form.startDate}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none mb-2"
                  required
                />
                <input
                  type="time"
                  name="startTime"
                  value={form.startTime}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">End Date & Time *</label>
                <input
                  type="date"
                  name="endDate"
                  value={form.endDate}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none mb-2"
                  required
                />
                <input
                  type="time"
                  name="endTime"
                  value={form.endTime}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Registration Deadline *</label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="date"
                  name="registrationDeadlineDate"
                  value={form.registrationDeadlineDate}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  required
                />
                <input
                  type="time"
                  name="registrationDeadlineTime"
                  value={form.registrationDeadlineTime}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Short Description *</label>
              <textarea
                name="shortDescription"
                value={form.shortDescription}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                rows="3"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Agenda *</label>
              <textarea
                name="fullAgenda"
                value={form.fullAgenda}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                rows="5"
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Faculty Responsible *</label>
                <select
                  name="facultyResponsible"
                  value={form.facultyResponsible}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  required
                >
                  <option value="MET">MET</option>
                  <option value="IET">IET</option>
                  <option value="BME">BME</option>
                  <option value="CS">CS</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Participating Professors</label>
                <input
                  name="participatingProfessors"
                  value={form.participatingProfessors}
                  onChange={handleChange}
                  placeholder="Comma-separated list"
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Required Budget (EGP) *</label>
                <input
                  type="number"
                  name="requiredBudget"
                  value={form.requiredBudget}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  min="0"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Funding Source *</label>
                <select
                  name="fundingSource"
                  value={form.fundingSource}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  required
                >
                  <option value="GUC">GUC</option>
                  <option value="External">External</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Extra Resources</label>
              <textarea
                name="extraResources"
                value={form.extraResources}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                rows="3"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Capacity *</label>
              <input
                type="number"
                name="capacity"
                value={form.capacity}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                min="1"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Reason for changes (optional)</label>
              <textarea
                name="reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                rows="3"
                placeholder="Explain why these adjustments are needed"
              />
            </div>

            {formError && <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2">{formError}</div>}
            {formSuccess && <div className="text-sm text-green-600 bg-green-50 border border-green-200 rounded-md px-3 py-2">{formSuccess}</div>}

            <div className="flex items-center gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
              >
                {submitting ? 'Submitting...' : 'Submit Edit Request'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setForm(mapWorkshopToForm(activeWorkshop))
                  setReason('')
                  setFormError('')
                  setFormSuccess('')
                }}
                className="px-5 py-2 border border-gray-300 rounded-md text-sm text-gray-700 hover:bg-gray-50"
              >
                Reset changes
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

