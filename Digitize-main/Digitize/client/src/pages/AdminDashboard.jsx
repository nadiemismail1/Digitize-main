import { useEffect, useState } from 'react'
import { api } from '../api'

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('verify')
  const [pending, setPending] = useState([])
  const [admins, setAdmins] = useState([])
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [editRequests, setEditRequests] = useState([])

  // Form states for creating accounts
  const [newAccount, setNewAccount] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    role: 'admin'
  })

  async function loadPending() {
    try {
      const res = await api.get('/auth/pending')
      setPending(res.data.users || [])
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load pending users')
    }
  }

  async function loadAdmins() {
    try {
      const res = await api.get('/auth/admins')
      setAdmins(res.data.users || [])
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load admin accounts')
    }
  }

  useEffect(() => {
    if (activeTab === 'verify') {
      loadPending()
    } else if (activeTab === 'accounts') {
      loadAdmins()
    } else if (activeTab === 'edit-requests') {
      loadEditRequests()
    }
  }, [activeTab])

  async function verify(userId, role) {
    try {
      await api.post('/auth/verify', { userId, role })
      await loadPending()
      if (role === 'vendor') {
        setSuccess('Vendor approved successfully! They can now login immediately.')
      } else {
        setSuccess('User verified successfully! They will receive an email to verify their account.')
      }
    } catch (err) {
      setError(err?.response?.data?.message || 'Verification failed')
    }
  }

  async function createAccount() {
    try {
      setError('')
      setSuccess('')
      await api.post('/auth/create-admin', newAccount)
      setSuccess('Account created successfully')
      setNewAccount({ firstName: '', lastName: '', email: '', password: '', role: 'admin' })
      await loadAdmins()
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to create account')
    }
  }

  async function deleteAccount(userId) {
    if (!confirm('Are you sure you want to delete this account?')) return

    try {
      await api.delete(`/auth/delete-admin/${userId}`)
      setSuccess('Account deleted successfully')
      await loadAdmins()
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to delete account')
    }
  }

  async function loadEditRequests() {
    try {
      const res = await api.get('/public/events/edit-requests')
      setEditRequests(res.data.requests || [])
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load edit requests')
    }
  }

  async function decide(requestId, status) {
    try {
      await api.post(`/public/events/edit-requests/${requestId}/decide`, { status })
      await loadEditRequests()
      setSuccess('Request updated')
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to update request')
    }
  }

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-2xl font-semibold mb-6">Admin Dashboard</h1>

      {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">{error}</div>}
      {success && <div className="bg-blue-100 border border-blue-400 text-blue-700 px-4 py-3 rounded mb-4">{success}</div>}

      <div className="flex flex-col md:flex-row gap-6">
        {/* Sidebar */}
        <div className="w-full md:w-64 bg-white p-4 rounded-2xl border border-zinc-200 h-fit">
          <nav className="space-y-2">
            <button
              onClick={() => setActiveTab('verify')}
              className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${activeTab === 'verify' ? 'bg-blue-50 text-blue-700 font-medium' : 'hover:bg-zinc-50 text-zinc-600'
                }`}
            >
              Verify Roles
            </button>
            <button
              onClick={() => setActiveTab('accounts')}
              className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${activeTab === 'accounts' ? 'bg-blue-50 text-blue-700 font-medium' : 'hover:bg-zinc-50 text-zinc-600'
                }`}
            >
              Manage Accounts
            </button>
            <button
              onClick={() => setActiveTab('edit-requests')}
              className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${activeTab === 'edit-requests' ? 'bg-blue-50 text-blue-700 font-medium' : 'hover:bg-zinc-50 text-zinc-600'
                }`}
            >
              Edit Requests
            </button>
            <button
              onClick={() => setActiveTab('vendor-requests')}
              className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${activeTab === 'vendor-requests' ? 'bg-blue-50 text-blue-700 font-medium' : 'hover:bg-zinc-50 text-zinc-600'
                }`}
            >
              Vendor Requests
            </button>
            <button
              onClick={() => setActiveTab('skill-swap')}
              className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${activeTab === 'skill-swap' ? 'bg-blue-50 text-blue-700 font-medium' : 'hover:bg-zinc-50 text-zinc-600'
                }`}
            >
              Skill Swap
            </button>
          </nav>
        </div>

        {/* Main Content */}
        <div className="flex-1">
          {activeTab === 'verify' && (
            <div className="card">
              <h2 className="text-xl font-semibold mb-4">Pending Verifications</h2>
              <div className="space-y-3">
                {pending.length === 0 ? (
                  <div>No pending users.</div>
                ) : pending.map(u => (
                  <div key={u.id} className="border rounded p-3 flex items-center justify-between">
                    <div>
                      <div className="font-medium">{u.firstName} {u.lastName} <span className="text-xs text-gray-500">({u.email})</span></div>
                      <div className="text-xs">
                        {u.studentOrStaffId && `ID: ${u.studentOrStaffId}`}
                        {u.companyName && `Company: ${u.companyName}`}
                      </div>
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      {/*<button className="btn" onClick={() => verify(u.id, 'student')}>Mark Student</button>*/}
                      <button className="btn text-xs" onClick={() => verify(u.id, 'staff')}>Mark Staff</button>
                      <button className="btn text-xs" onClick={() => verify(u.id, 'ta')}>Mark TA</button>
                      <button className="btn text-xs" onClick={() => verify(u.id, 'professor')}>Mark Professor</button>
                      <button className="btn btn-primary text-xs" onClick={() => verify(u.id, 'vendor')}>Mark Vendor</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'accounts' && (
            <div className="space-y-6">
              {/* Create Account Form */}
              <div className="card">
                <h2 className="text-xl font-semibold mb-4">Create Admin/Events Office Account</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    className="input"
                    placeholder="First Name"
                    value={newAccount.firstName}
                    onChange={e => setNewAccount({ ...newAccount, firstName: e.target.value })}
                  />
                  <input
                    className="input"
                    placeholder="Last Name"
                    value={newAccount.lastName}
                    onChange={e => setNewAccount({ ...newAccount, lastName: e.target.value })}
                  />
                  <input
                    className="input"
                    placeholder="Email"
                    value={newAccount.email}
                    onChange={e => setNewAccount({ ...newAccount, email: e.target.value })}
                  />
                  <input
                    className="input"
                    type="password"
                    placeholder="Password"
                    value={newAccount.password}
                    onChange={e => setNewAccount({ ...newAccount, password: e.target.value })}
                  />
                  <select
                    className="input"
                    value={newAccount.role}
                    onChange={e => setNewAccount({ ...newAccount, role: e.target.value })}
                  >
                    <option value="admin">Admin</option>
                    <option value="eventOffice">Events Office</option>
                  </select>
                  <button className="btn btn-primary" onClick={createAccount}>Create Account</button>
                </div>
              </div>

              {/* Existing Accounts */}
              <div className="card">
                <h2 className="text-xl font-semibold mb-4">Existing Admin/Events Office Accounts</h2>
                <div className="space-y-3">
                  {admins.length === 0 ? (
                    <div>No admin accounts found.</div>
                  ) : admins.map(admin => (
                    <div key={admin.id} className="border rounded p-3 flex items-center justify-between">
                      <div>
                        <div className="font-medium">{admin.firstName} {admin.lastName}</div>
                        <div className="text-sm text-gray-600">{admin.email}</div>
                        <div className="text-xs text-gray-500">Role: {admin.role}</div>
                      </div>
                      <button
                        className="btn btn-danger text-xs"
                        onClick={() => deleteAccount(admin.id)}
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'edit-requests' && (
            <div className="card">
              <h2 className="text-xl font-semibold mb-4">Pending Edit Requests</h2>
              <div className="space-y-3">
                {editRequests.length === 0 ? (
                  <div>No pending requests.</div>
                ) : editRequests.map(r => (
                  <div key={r._id} className="border rounded p-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium">{r.event?.title}</div>
                        <div className="text-xs text-gray-600">Requested by: {r.requestedBy?.email}</div>
                      </div>
                      <div className="text-xs">{new Date(r.createdAt).toLocaleString()}</div>
                    </div>
                    <pre className="bg-gray-50 p-2 mt-2 text-xs rounded overflow-x-auto">{JSON.stringify(r.proposedChanges, null, 2)}</pre>
                    <div className="flex gap-2 mt-2">
                      <button className="btn btn-primary text-xs" onClick={() => decide(r._id, 'approved')}>Approve</button>
                      <button className="btn btn-danger text-xs" onClick={() => decide(r._id, 'rejected')}>Reject</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'vendor-requests' && (
            <div className="card">
              <h2 className="text-xl font-semibold mb-4">Vendor Participation Requests</h2>
              <div className="text-center py-8">
                <p className="text-gray-600 mb-4">Manage vendor applications for bazaars and campus booths</p>
                <a
                  href="/admin/vendor-requests"
                  className="btn btn-primary"
                >
                  View Vendor Requests Dashboard
                </a>
              </div>
            </div>
          )}

          {activeTab === 'skill-swap' && (
            <div className="card">
              <h2 className="text-xl font-semibold mb-4">Skill Swap Proposals</h2>
              <div className="text-center py-8">
                <p className="text-gray-600 mb-4">Review and approve student workshop proposals</p>
                <a
                  href="/admin/workshop-proposals"
                  className="btn btn-primary"
                >
                  Manage Proposals
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div >
  )
}


