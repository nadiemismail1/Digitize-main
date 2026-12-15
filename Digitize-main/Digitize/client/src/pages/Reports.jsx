import { useState, useEffect } from 'react'
import { api } from '../api.js'
import { useLocation, useNavigate } from 'react-router-dom'
import BackButton from '../components/BackButton.jsx'

export default function Reports() {
  const location = useLocation()
  const navigate = useNavigate()
  const params = new URLSearchParams(location.search)
  const initialTab = params.get('tab') === 'sales' ? 'sales' : 'attendees'
  const [tab, setTab] = useState(initialTab)
  const [filters, setFilters] = useState({ eventName: '', eventType: '', startDate: '', endDate: '', sort: 'desc' })
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    const newFilters = { ...filters, [e.target.name]: e.target.value }
    setFilters(newFilters)
    // Auto-refetch sales report when sort changes (if data already exists)
    if (e.target.name === 'sort' && tab === 'sales' && data) {
      fetchSales(newFilters)
    }
  }

  const formatDate = (val) => {
    if (!val && val !== 0) return ''
    const v = val || ''
    try {
      const date = new Date(v)
      if (isNaN(date)) return String(v)
      return date.toLocaleDateString()
    } catch (err) {
      return String(v)
    }
  }

  const fetchAttendees = async (overrideParams) => {
    setLoading(true)
    try {
      const params = overrideParams || { eventName: filters.eventName, eventType: filters.eventType, startDate: filters.startDate, endDate: filters.endDate }
      const resp = await api.get('/events-office/reports/attendees', { params })
      setData(resp.data)
    } catch (err) {
      console.error(err)
      setData(null)
    } finally { setLoading(false) }
  }

  const fetchSales = async (overrideParams) => {
    setLoading(true)
    try {
      const params = overrideParams || { eventName: filters.eventName, eventType: filters.eventType, startDate: filters.startDate, endDate: filters.endDate, sort: filters.sort }
      const resp = await api.get('/events-office/reports/sales', { params })
      setData(resp.data)
    } catch (err) {
      console.error(err)
      setData(null)
    } finally { setLoading(false) }
  }

  const run = () => {
    if (tab === 'attendees') fetchAttendees(); else fetchSales();
  }

  const exportRegistrants = (eventId) => {
    // trigger download via browser
    window.open(`/api/events-office/events/${eventId}/registrants/export`, '_blank')
  }

  return (
    <div className="p-6 bg-white rounded shadow-md">
      <BackButton className="mb-4" />
      <h2 className="text-xl font-semibold mb-4">Reports</h2>
      <div className="flex gap-2 mb-4">
        <button
          className={`btn ${tab === 'attendees' ? 'btn-primary' : ''}`}
          onClick={() => { setTab('attendees'); navigate({ pathname: location.pathname, search: '?tab=attendees' }) }}
        >
          Attendees
        </button>
        <button
          className={`btn ${tab === 'sales' ? 'btn-primary' : ''}`}
          onClick={() => { setTab('sales'); navigate({ pathname: location.pathname, search: '?tab=sales' }) }}
        >
          Sales
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
        <input name="eventName" placeholder="Event name" value={filters.eventName} onChange={handleChange} className="input input-bordered" />
        <select name="eventType" value={filters.eventType} onChange={handleChange} className="input input-bordered">
          <option value="">All Types</option>
          <option value="workshop">Workshop</option>
          <option value="trip">Trip</option>
          <option value="bazaar">Bazaar</option>
          <option value="booth">Booth</option>
          <option value="conference">Conference</option>
        </select>
        <input type="date" name="startDate" value={filters.startDate} onChange={handleChange} className="input input-bordered" />
        <input type="date" name="endDate" value={filters.endDate} onChange={handleChange} className="input input-bordered" />
      </div>

      {tab === 'sales' && (
        <div className="mb-4">
          <label className="mr-2">Sort:</label>
          <select name="sort" value={filters.sort} onChange={handleChange} className="input input-bordered">
            <option value="desc">Revenue: Highest first</option>
            <option value="asc">Revenue: Lowest first</option>
          </select>
        </div>
      )}

      <div className="mb-4">
        <button onClick={run} className="btn btn-primary">Run</button>
        <button
          onClick={() => {
            const cleared = { eventName: '', eventType: '', startDate: '', endDate: '', sort: 'desc' }
            setFilters(cleared)
            if (tab === 'attendees') fetchAttendees(cleared); else fetchSales(cleared)
          }}
          className="btn ml-2"
        >
          Clear filters
        </button>
      </div>

      {loading && <div>Loading...</div>}

      {data && tab === 'attendees' && (
        <div>
          <h3 className="font-medium mb-3">Total Attendees: {data.totalAttendees}</h3>
          <div className="overflow-x-auto">
            <table className="table w-full mt-3 table-fixed">
              <colgroup>
                <col style={{ width: '50%' }} />
                <col style={{ width: '12%' }} />
                <col style={{ width: '12%' }} />
                <col style={{ width: '12%' }} />
                <col style={{ width: '14%' }} />
              </colgroup>
              <thead>
                <tr>
                  <th className="text-left">Title</th>
                  <th className="text-center">Type</th>
                  <th className="text-center">Start</th>
                  <th className="text-center">End</th>
                  <th className="text-right">Registrations</th>
                </tr>
              </thead>
              <tbody>
                {data.events.map(e => (
                  <tr key={e.eventId}>
                    <td className="text-left">{e.title}</td>
                    <td className="text-center capitalize">{e.type}</td>
                    <td className="text-center">{formatDate(e.startDate || e.start || e.startsAt || e.start_date)}</td>
                    <td className="text-center">{formatDate(e.endDate || e.end || e.endsAt || e.end_date)}</td>
                    <td className="text-right">{Number(e.registrationCount || 0).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {data && tab === 'sales' && (
        <div>
          <h3 className="font-medium mb-3">Total Revenue: EGP {Number(data.totalRevenue || 0).toLocaleString()}</h3>
          <div className="overflow-x-auto">
            <table className="table w-full mt-3 table-fixed">
              <colgroup>
                <col style={{ width: '45%' }} />
                <col style={{ width: '12%' }} />
                <col style={{ width: '10%' }} />
                <col style={{ width: '10%' }} />
                <col style={{ width: '8%' }} />
                <col style={{ width: '7%' }} />
                <col style={{ width: '8%' }} />
              </colgroup>
              <thead>
                <tr>
                  <th className="text-left">Title</th>
                  <th className="text-center">Type</th>
                  <th className="text-center">Start</th>
                  <th className="text-center">End</th>
                  <th className="text-right">Price</th>
                  <th className="text-right">Registrations</th>
                  <th className="text-right">Revenue</th>
                </tr>
              </thead>
              <tbody>
                {data.events.map(e => (
                  <tr key={e.eventId}>
                    <td className="text-left">{e.title}</td>
                    <td className="text-center capitalize">{e.type}</td>
                    <td className="text-center">{formatDate(e.startDate || e.start || e.startsAt || e.start_date)}</td>
                    <td className="text-center">{formatDate(e.endDate || e.end || e.endsAt || e.end_date)}</td>
                    <td className="text-right">{Number(e.price || 0).toLocaleString()}</td>
                    <td className="text-right">{Number(e.registrationCount || 0).toLocaleString()}</td>
                    <td className="text-right">{Number(e.revenue || 0).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
