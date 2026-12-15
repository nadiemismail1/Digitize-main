import { useEffect, useMemo, useRef, useState } from 'react'
import { api } from '../api'
import { useAuth } from '../hooks/useAuth'

const emptyListing = {
  title: '',
  price: '',
  category: '',
  condition: 'good',
  pickupLocation: '',
  description: ''
}

const emptyMeetup = {
  proposedTime: '',
  location: '',
  message: ''
}

const conditionCopy = {
  'new': 'New (sealed)',
  'like-new': 'Like New',
  'good': 'Good',
  'fair': 'Fair',
  'as-is': 'As-is'
}

const statusStyles = {
  available: 'bg-emerald-100 text-emerald-700',
  reserved: 'bg-amber-100 text-amber-800',
  sold: 'bg-gray-200 text-gray-700',
  removed: 'bg-slate-200 text-slate-700',
  pending: 'bg-blue-100 text-blue-800',
  accepted: 'bg-emerald-100 text-emerald-700',
  declined: 'bg-red-100 text-red-700',
  completed: 'bg-gray-900 text-white',
  cancelled: 'bg-slate-200 text-slate-700'
}

const formatDate = (value) => {
  try {
    return new Date(value).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  } catch {
    return value
  }
}

const getSellerId = (item) => (typeof item?.seller === 'string' ? item.seller : item?.seller?._id)
const resolveImage = (url) => {
  if (!url) return ''
  if (url.startsWith('http')) return url
  const base = import.meta.env.VITE_API_URL || ''
  return `${base}${url}`
}

export default function StudentMarketplace() {
  const { user } = useAuth()

  const [listings, setListings] = useState([])
  const [myListings, setMyListings] = useState([])
  const [meetups, setMeetups] = useState({ selling: [], buying: [] })
  const [form, setForm] = useState(emptyListing)
  const [photoFile, setPhotoFile] = useState(null)
  const [photoPreview, setPhotoPreview] = useState('')
  const [meetupForm, setMeetupForm] = useState(emptyMeetup)
  const [selectedItem, setSelectedItem] = useState(null)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [error, setError] = useState('')
  const [showPostModal, setShowPostModal] = useState(false)
  const [showDetails, setShowDetails] = useState(false)
  const meetupsRef = useRef(null)

  const myId = user?.id
  const browseableListings = useMemo(() => listings.filter((l) => getSellerId(l) !== myId), [listings, myId])

  useEffect(() => {
    if (user) refreshAll()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user])

  const refreshAll = async () => {
    setLoading(true)
    setError('')
    try {
      await Promise.all([fetchListings(), fetchMyListings(), fetchMeetups()])
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load marketplace right now.')
    } finally {
      setLoading(false)
    }
  }

  const fetchListings = async (searchTerm = '') => {
    try {
      const res = await api.get('/marketplace/items', { params: searchTerm ? { search: searchTerm } : {} })
      setListings(res.data || [])
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load listings')
      throw err
    }
  }

  const fetchMyListings = async () => {
    try {
      const res = await api.get('/marketplace/items', { params: { mine: true } })
      setMyListings(res.data || [])
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load your listings')
      throw err
    }
  }

  const fetchMeetups = async () => {
    try {
      const res = await api.get('/marketplace/meetups')
      setMeetups(res.data || { selling: [], buying: [] })
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load meetups')
      throw err
    }
  }

  const handleCreateListing = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      const fd = new FormData()
      fd.append('title', form.title.trim())
      fd.append('price', Number(form.price || 0))
      fd.append('category', form.category.trim())
      fd.append('condition', form.condition)
      fd.append('pickupLocation', form.pickupLocation.trim())
      fd.append('description', form.description.trim())
      if (photoFile) fd.append('photo', photoFile)

      await api.post('/marketplace/items', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      setForm(emptyListing)
      setPhotoFile(null)
      setPhotoPreview('')
      setFeedback('Listing published for students to see.')
      setShowPostModal(false)
      await Promise.all([fetchListings(search), fetchMyListings()])
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create listing')
    } finally {
      setSaving(false)
    }
  }

  const openMeetup = (item) => {
    setSelectedItem(item)
    setMeetupForm({
      proposedTime: '',
      location: item.pickupLocation || '',
      message: ''
    })
  }

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0]
    setPhotoFile(file || null)
    if (file) {
      const url = URL.createObjectURL(file)
      setPhotoPreview(url)
    } else {
      setPhotoPreview('')
    }
  }

  const submitMeetup = async () => {
    if (!selectedItem) return
    if (!meetupForm.proposedTime || !meetupForm.location) {
      setError('Add a meetup time and location.')
      return
    }
    setSaving(true)
    setError('')
    try {
      await api.post(`/marketplace/items/${selectedItem._id}/meetups`, meetupForm)
      setFeedback('Meetup request sent to the seller.')
      setSelectedItem(null)
      setMeetupForm(emptyMeetup)
      await fetchMeetups()
    } catch (err) {
      setError(err.response?.data?.message || 'Could not send meetup request')
    } finally {
      setSaving(false)
    }
  }

  const updateListingStatus = async (itemId, status) => {
    setSaving(true)
    setError('')
    try {
      await api.patch(`/marketplace/items/${itemId}/status`, { status })
      await Promise.all([fetchListings(search), fetchMyListings(), fetchMeetups()])
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update listing')
    } finally {
      setSaving(false)
    }
  }

  const updateMeetupStatus = async (id, status) => {
    setSaving(true)
    setError('')
    try {
      await api.patch(`/marketplace/meetups/${id}`, { status })
      await Promise.all([fetchMeetups(), fetchListings(search), fetchMyListings()])
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update meetup status')
    } finally {
      setSaving(false)
    }
  }

  const minDateTime = useMemo(() => new Date(Date.now() + 60 * 60 * 1000).toISOString().slice(0, 16), [])

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-gray-500">Student marketplace</p>
            <h1 className="text-3xl font-semibold text-gray-900 leading-snug">Browse what students are selling on campus.</h1>
            <p className="text-gray-600 mt-1 max-w-2xl">Find textbooks, tech, and dorm essentials. Meet on campus at times that work for you. A 10% fee from each sale is added to your tuition balance.</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowPostModal(true)}
              className="px-4 py-2 rounded-lg bg-[#0b1224] text-white text-sm hover:bg-[#151b30] focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0b1224]"
            >
              Post a listing
            </button>
            <button
              onClick={() => meetupsRef.current?.scrollIntoView({ behavior: 'smooth' })}
              className="px-4 py-2 rounded-lg border border-gray-200 text-sm text-gray-800 hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-gray-300"
            >
              Manage meetups
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 text-sm text-gray-700">
          <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-full px-4 py-2 shadow-sm">
            <span className="h-2 w-2 bg-emerald-500 rounded-full" aria-hidden="true" />
            <span>Active listings</span>
            <strong className="text-gray-900">{listings.length}</strong>
          </div>
          <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-full px-4 py-2 shadow-sm">
            <span className="h-2 w-2 bg-blue-500 rounded-full" aria-hidden="true" />
            <span>Meetup requests</span>
            <strong className="text-gray-900">{(meetups.selling?.length || 0) + (meetups.buying?.length || 0)}</strong>
          </div>
          <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-full px-4 py-2 shadow-sm">
            <span className="h-2 w-2 bg-purple-500 rounded-full" aria-hidden="true" />
            <span>Your listings</span>
            <strong className="text-gray-900">{myListings.length}</strong>
          </div>
        </div>
      </div>

      {(error || feedback) && (
        <div className={`rounded-xl border p-4 ${error ? 'border-red-200 bg-red-50 text-red-700' : 'border-emerald-200 bg-emerald-50 text-emerald-800'}`}>
          {error || feedback}
        </div>
      )}

      <section aria-labelledby="browse-title" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-gray-500">Browse listings</p>
            <h2 id="browse-title" className="text-2xl font-semibold text-gray-900">On campus now</h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center bg-white border border-gray-200 rounded-lg px-3 py-2 shadow-sm focus-within:ring-2 focus-within:ring-[#0b1224]">
              <input
                type="search"
                aria-label="Search listings"
                placeholder="Search textbooks, electronics..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-64 max-w-xs text-sm outline-none"
              />
            </div>
            <button
              onClick={() => fetchListings(search).catch(() => {})}
              className="px-4 py-2 rounded-lg bg-[#0b1224] text-white text-sm hover:bg-[#151b30] focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0b1224]"
            >
              Search
            </button>
          </div>
        </div>

        {loading ? (
          <div className="py-12 text-center text-gray-500">Loading marketplace...</div>
        ) : browseableListings.length === 0 ? (
          <div className="py-8 text-center text-gray-500 border border-dashed border-gray-200 rounded-xl">No listings found. Try a different search.</div>
        ) : (
          <div className="grid md:grid-cols-2 gap-5">
            {browseableListings.map((item) => (
              <article key={item._id} className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden flex flex-col focus-within:ring-2 focus-within:ring-[#0b1224] focus-within:outline-none">
                {item.photoUrl ? (
                  <div className="h-44 w-full bg-gray-100">
                    <img src={resolveImage(item.photoUrl)} alt={item.title} className="h-44 w-full object-cover" />
                  </div>
                ) : (
                  <div className="h-44 w-full bg-gradient-to-r from-gray-100 to-gray-200 flex items-center justify-center text-gray-400 text-sm">No photo</div>
                )}
                <div className="p-4 flex flex-col gap-3 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-[11px] uppercase tracking-[0.2em] text-gray-500">{item.category || 'General'}</div>
                      <h3 className="text-lg font-semibold text-gray-900">{item.title}</h3>
                      <p className="text-sm text-gray-600 line-clamp-2">{item.description || 'No description provided.'}</p>
                    </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-[#0b1224]">${Number(item.price || 0).toFixed(0)}</div>
                    <span className="text-xs text-gray-500">{conditionCopy[item.condition] || 'Good condition'}</span>
                  </div>
                  </div>
                  <div className="flex items-center justify-between text-sm text-gray-600">
                    <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1">
                        <span className="h-2 w-2 bg-gray-400 rounded-full" aria-hidden="true" />
                        {item.pickupLocation}
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="h-2 w-2 bg-blue-400 rounded-full" aria-hidden="true" />
                        {formatDate(item.createdAt)}
                      </span>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-[11px] font-medium ${statusStyles[item.status] || 'bg-gray-100 text-gray-700'}`}>{item.status}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <div className="text-sm text-gray-500">Seller: <span className="text-gray-800 font-medium">{item.sellerName || 'Student'}</span></div>
                    <button
                      onClick={() => openMeetup(item)}
                      className="px-4 py-2 rounded-lg bg-[#0b1224] text-white text-sm hover:bg-[#151b30] focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0b1224]"
                      disabled={saving}
                    >
                      Schedule meetup
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold text-gray-900">Your listings</h3>
          <div className="text-sm text-gray-500">{myListings.length} posted</div>
        </div>
        {myListings.length === 0 ? (
          <div className="py-6 text-center text-gray-500 border border-dashed border-gray-200 rounded-xl">Start selling and manage your posts here.</div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {myListings.map((item) => (
              <div key={item._id} className="border border-gray-200 rounded-xl p-4 flex items-start justify-between gap-3 bg-white shadow-sm">
                <div className="flex gap-3">
                  <div className="h-16 w-16 rounded-lg overflow-hidden bg-gray-100">
                    {item.photoUrl ? (
                      <img src={resolveImage(item.photoUrl)} alt={item.title} className="h-full w-full object-cover" />
                    ) : (
                      <div className="h-full w-full bg-gray-100 flex items-center justify-center text-xs text-gray-400">No photo</div>
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-semibold text-gray-900">{item.title}</h4>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusStyles[item.status] || 'bg-gray-100 text-gray-700'}`}>{item.status}</span>
                    </div>
                    <div className="text-sm text-gray-600">{conditionCopy[item.condition] || 'Good condition'} · ${Number(item.price || 0).toFixed(2)}</div>
                    <div className="text-xs text-gray-500 mt-1">Pickup at {item.pickupLocation}</div>
                  </div>
                </div>
                <div className="flex gap-2">
                  {item.status !== 'sold' && (
                    <button
                      onClick={() => updateListingStatus(item._id, 'sold')}
                      className="px-3 py-2 rounded-lg text-sm border border-gray-200 hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-gray-300"
                      disabled={saving}
                    >
                      Mark sold
                    </button>
                  )}
                  {item.status === 'reserved' && (
                    <button
                      onClick={() => updateListingStatus(item._id, 'available')}
                      className="px-3 py-2 rounded-lg text-sm border border-gray-200 hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-gray-300"
                      disabled={saving}
                    >
                      Make available
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section ref={meetupsRef} className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold text-gray-900">Meetup requests</h3>
          <div className="text-sm text-gray-500">Selling {meetups.selling?.length || 0} · Buying {meetups.buying?.length || 0}</div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="border border-gray-200 rounded-xl bg-white shadow-sm p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm font-semibold text-gray-900">Requests to you</div>
            </div>
            <div className="space-y-3">
              {(meetups.selling || []).length === 0 && <div className="text-sm text-gray-500">No meetup requests yet.</div>}
              {(meetups.selling || []).map((m) => (
                <div key={m._id} className="border border-gray-100 rounded-lg p-3">
                  <div className="flex items-center justify-between">
                    <div className="font-semibold text-gray-900">{m.item?.title || 'Listing'}</div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusStyles[m.status] || 'bg-gray-100 text-gray-700'}`}>{m.status}</span>
                  </div>
                  <div className="text-sm text-gray-600">Buyer: {m.buyerName || 'Student'}</div>
                  <div className="text-sm text-gray-600">When: {formatDate(m.proposedTime)}</div>
                  <div className="text-sm text-gray-600">Where: {m.location}</div>
                  {m.message && <div className="text-sm text-gray-500 mt-1 italic">“{m.message}”</div>}
                  <div className="flex gap-2 mt-2">
                    {m.status === 'pending' && (
                      <>
                        <button
                          onClick={() => updateMeetupStatus(m._id, 'accepted')}
                          className="px-3 py-1.5 text-sm rounded-lg bg-emerald-100 text-emerald-800 hover:bg-emerald-200 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-emerald-500"
                          disabled={saving}
                        >
                          Accept
                        </button>
                        <button
                          onClick={() => updateMeetupStatus(m._id, 'declined')}
                          className="px-3 py-1.5 text-sm rounded-lg bg-red-100 text-red-700 hover:bg-red-200 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-red-400"
                          disabled={saving}
                        >
                          Decline
                        </button>
                      </>
                    )}
                    {m.status === 'accepted' && (
                      <button
                        onClick={() => updateMeetupStatus(m._id, 'completed')}
                        className="px-3 py-1.5 text-sm rounded-lg bg-[#0b1224] text-white hover:bg-[#151b30] focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0b1224]"
                        disabled={saving}
                      >
                        Mark completed
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="border border-gray-200 rounded-xl bg-white shadow-sm p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm font-semibold text-gray-900">You requested</div>
            </div>
            <div className="space-y-3">
              {(meetups.buying || []).length === 0 && <div className="text-sm text-gray-500">No outgoing requests.</div>}
              {(meetups.buying || []).map((m) => (
                <div key={m._id} className="border border-gray-100 rounded-lg p-3">
                  <div className="flex items-center justify-between">
                    <div className="font-semibold text-gray-900">{m.item?.title || 'Listing'}</div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusStyles[m.status] || 'bg-gray-100 text-gray-700'}`}>{m.status}</span>
                  </div>
                  <div className="text-sm text-gray-600">Seller: {m.sellerName || 'Student'}</div>
                  <div className="text-sm text-gray-600">When: {formatDate(m.proposedTime)}</div>
                  <div className="text-sm text-gray-600">Where: {m.location}</div>
                  {m.message && <div className="text-sm text-gray-500 mt-1 italic">“{m.message}”</div>}
                  {m.status === 'pending' && (
                    <button
                      onClick={() => updateMeetupStatus(m._id, 'cancelled')}
                      className="mt-2 px-3 py-1.5 text-sm rounded-lg border border-gray-200 hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-gray-300"
                      disabled={saving}
                    >
                      Cancel request
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {showPostModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-40 px-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-gray-500">Post a listing</p>
                <h3 className="text-xl font-semibold text-gray-900">Share something to sell</h3>
              </div>
              <button className="text-gray-500 hover:text-gray-800" onClick={() => setShowPostModal(false)} aria-label="Close">×</button>
            </div>
            <form className="space-y-4" onSubmit={handleCreateListing}>
              {/* Essentials first; optional fields stay tucked away */}
              <div className="grid md:grid-cols-2 gap-3">
                <label className="flex flex-col gap-1 text-sm text-gray-700">
                  Title
                  <input
                    type="text"
                    required
                    placeholder="Macroeconomics textbook"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="rounded-lg border border-gray-200 px-3 py-2 text-sm focus:ring-2 focus:ring-[#0b1224]"
                  />
                </label>
                <label className="flex flex-col gap-1 text-sm text-gray-700">
                  Price
                  <div className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 focus-within:ring-2 focus-within:ring-[#0b1224]">
                    <span className="text-gray-500">$</span>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      required
                      placeholder="45"
                      value={form.price}
                      onChange={(e) => setForm({ ...form, price: e.target.value })}
                      className="w-full text-sm outline-none"
                    />
                  </div>
                  <span className="text-[11px] text-gray-500 mt-1">Note: 10% of the sale price is added to your tuition balance.</span>
                </label>
              </div>

              <div className="grid md:grid-cols-2 gap-3">
                <label className="flex flex-col gap-1 text-sm text-gray-700">
                  Pickup spot
                  <input
                    type="text"
                    required
                    placeholder="Library steps, Gate 3, Student Union"
                    value={form.pickupLocation}
                    onChange={(e) => setForm({ ...form, pickupLocation: e.target.value })}
                    className="rounded-lg border border-gray-200 px-3 py-2 text-sm focus:ring-2 focus:ring-[#0b1224]"
                  />
                </label>
                <label className="flex flex-col gap-1 text-sm text-gray-700">
                  Condition
                  <select
                    value={form.condition}
                    onChange={(e) => setForm({ ...form, condition: e.target.value })}
                    className="rounded-lg border border-gray-200 px-3 py-2 text-sm focus:ring-2 focus:ring-[#0b1224]"
                  >
                    {Object.entries(conditionCopy).map(([value, label]) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="border border-dashed border-gray-300 rounded-lg p-3 bg-gray-50/60">
                <label className="flex flex-col gap-2 text-sm text-gray-700 cursor-pointer">
                  <span className="flex items-center justify-between">
                    <span>Photo (optional)</span>
                    <span className="text-xs text-gray-500">Up to 5MB</span>
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoChange}
                    className="text-sm text-gray-700 focus-visible:outline-none"
                  />
                  {photoPreview && (
                    <div className="h-32 w-full rounded-lg overflow-hidden bg-gray-100 border border-gray-200">
                      <img src={photoPreview} alt="Preview" className="h-32 w-full object-cover" />
                    </div>
                  )}
                </label>
              </div>

              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => setShowDetails((v) => !v)}
                  className="text-sm text-[#0b1224] font-medium flex items-center gap-2"
                >
                  {showDetails ? 'Hide' : 'Add'} more details
                  <span aria-hidden="true">{showDetails ? '−' : '+'}</span>
                </button>
                {showDetails && (
                  <div className="grid md:grid-cols-2 gap-3">
                    <label className="flex flex-col gap-1 text-sm text-gray-700">
                      Category (optional)
                      <input
                        type="text"
                        placeholder="Textbooks, Electronics, Furniture..."
                        value={form.category}
                        onChange={(e) => setForm({ ...form, category: e.target.value })}
                        className="rounded-lg border border-gray-200 px-3 py-2 text-sm focus:ring-2 focus:ring-[#0b1224]"
                      />
                    </label>
                    <label className="flex flex-col gap-1 text-sm text-gray-700 md:col-span-2">
                      Notes to buyers (optional)
                      <textarea
                        placeholder="Include what’s included, small defects, or times you’re usually free."
                        value={form.description}
                        onChange={(e) => setForm({ ...form, description: e.target.value })}
                        rows={3}
                        className="rounded-lg border border-gray-200 px-3 py-2 text-sm focus:ring-2 focus:ring-[#0b1224] resize-none"
                      />
                    </label>
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPostModal(false)}
                  className="px-4 py-2 rounded-lg border border-gray-200 text-sm text-gray-800 hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-gray-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#0b1224] text-white text-sm hover:bg-[#151b30] focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0b1224] disabled:opacity-60"
                  disabled={saving}
                >
                  {saving ? 'Publishing...' : 'Publish listing'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedItem && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-40 px-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-gray-500">Schedule meetup</p>
                <h3 className="text-xl font-semibold text-gray-900">{selectedItem.title}</h3>
                <p className="text-sm text-gray-600">Seller: {selectedItem.sellerName}</p>
              </div>
              <button className="text-gray-500 hover:text-gray-800" onClick={() => setSelectedItem(null)} aria-label="Close">×</button>
            </div>
            <div className="space-y-3">
              <label className="block">
                <span className="text-sm text-gray-700">Proposed time</span>
                <input
                  type="datetime-local"
                  min={minDateTime}
                  value={meetupForm.proposedTime}
                  onChange={(e) => setMeetupForm({ ...meetupForm, proposedTime: e.target.value })}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:ring-2 focus:ring-[#0b1224]"
                />
              </label>
              <label className="block">
                <span className="text-sm text-gray-700">Location</span>
                <input
                  type="text"
                  value={meetupForm.location}
                  onChange={(e) => setMeetupForm({ ...meetupForm, location: e.target.value })}
                  placeholder={selectedItem.pickupLocation}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:ring-2 focus:ring-[#0b1224]"
                />
              </label>
              <label className="block">
                <span className="text-sm text-gray-700">Message (optional)</span>
                <textarea
                  value={meetupForm.message}
                  onChange={(e) => setMeetupForm({ ...meetupForm, message: e.target.value })}
                  rows={3}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:ring-2 focus:ring-[#0b1224] resize-none"
                  placeholder="e.g., I can meet after 3pm near the library."
                />
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => setSelectedItem(null)}
                  className="px-4 py-2 rounded-lg border border-gray-200 text-sm hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-gray-300"
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  onClick={submitMeetup}
                  className="px-4 py-2 rounded-lg bg-[#0b1224] text-white text-sm hover:bg-[#151b30] focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0b1224] disabled:opacity-60"
                  disabled={saving}
                >
                  {saving ? 'Sending...' : 'Send request'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
