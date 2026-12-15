import { useEffect, useMemo, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../hooks/useAuth.js';

export default function EventsOfficeVendorPolls() {
  const { user } = useAuth();
  const [vendors, setVendors] = useState([]);
  const [polls, setPolls] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    durationStart: '',
    durationEnd: '',
    vendorIds: []
  });

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [vendorsRes, pollsRes] = await Promise.all([
        api.get('/events-office/vendor-access'),
        api.get('/vendor-polls')
      ]);
      setVendors(vendorsRes.data || []);
      setPolls(pollsRes.data?.polls || []);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load polls/vendors');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCheckbox = (vendorId) => {
    setForm((prev) => {
      const exists = prev.vendorIds.includes(vendorId);
      const vendorIds = exists ? prev.vendorIds.filter((id) => id !== vendorId) : [...prev.vendorIds, vendorId];
      return { ...prev, vendorIds };
    });
  };

  const submitPoll = async (e) => {
    e.preventDefault();
    if (form.vendorIds.length < 2) {
      setError('Select at least 2 vendors for a poll');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await api.post('/vendor-polls', {
        title: form.title,
        description: form.description,
        durationStart: form.durationStart,
        durationEnd: form.durationEnd,
        vendors: form.vendorIds.map((vendor) => ({ vendor }))
      });
      setForm({ title: '', description: '', durationStart: '', durationEnd: '', vendorIds: [] });
      await loadData();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to create poll');
    } finally {
      setSubmitting(false);
    }
  };

  const closePoll = async (pollId) => {
    try {
      await api.post(`/vendor-polls/${pollId}/close`);
      await loadData();
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to close poll');
    }
  };

  const vendorLookup = useMemo(() => {
    const map = {};
    vendors.forEach((v) => {
      if (v.vendor?._id) map[v.vendor._id] = v.vendor;
    });
    return map;
  }, [vendors]);

  return (
    <div className="max-w-5xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Vendor Polls</h1>
          <p className="text-gray-600">Create polls to pick a vendor for overlapping booth durations</p>
        </div>
        {user?.role === 'admin' && (
          <span className="text-xs px-3 py-1 bg-gray-100 rounded">Admin</span>
        )}
      </div>

      {error && (
        <div className="mb-4 rounded border border-red-200 bg-red-50 text-red-700 px-4 py-3">
          {error}
        </div>
      )}

      <div className="bg-white rounded-lg shadow p-6 mb-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Create Poll</h2>
        <form onSubmit={submitPoll} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
                className="w-full border rounded px-3 py-2"
                placeholder="Select vendor for Week 1 booths"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <input
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full border rounded px-3 py-2"
                placeholder="Optional context"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Start</label>
              <input
                type="datetime-local"
                value={form.durationStart}
                onChange={(e) => setForm({ ...form, durationStart: e.target.value })}
                required
                className="w-full border rounded px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">End</label>
              <input
                type="datetime-local"
                value={form.durationEnd}
                onChange={(e) => setForm({ ...form, durationEnd: e.target.value })}
                required
                className="w-full border rounded px-3 py-2"
              />
            </div>
          </div>

          <div>
            <p className="text-sm font-medium text-gray-700 mb-2">Vendors (select at least 2)</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-56 overflow-y-auto border rounded p-3">
              {vendors.length === 0 && <div className="text-sm text-gray-500">No approved vendor applications yet.</div>}
              {vendors.map((v) => (
                <label key={v._id} className="flex items-center gap-2 text-sm text-gray-800">
                  <input
                    type="checkbox"
                    checked={form.vendorIds.includes(v.vendor?._id)}
                    onChange={() => handleCheckbox(v.vendor?._id)}
                  />
                  <span className="font-medium">{v.vendor?.companyName || v.vendor?.name || 'Vendor'}</span>
                  <span className="text-gray-500 text-xs">{v.vendor?.email}</span>
                  <span className="text-xs text-blue-600">{v.type?.toUpperCase?.()}</span>
                </label>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
          >
            {submitting ? 'Creating...' : 'Create Poll'}
          </button>
        </form>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Open Polls</h2>
          <button onClick={loadData} className="text-sm text-blue-600 hover:text-blue-700">Refresh</button>
        </div>
        {polls.length === 0 ? (
          <div className="text-sm text-gray-500">No polls yet.</div>
        ) : (
          <div className="space-y-4">
            {polls.map((poll) => (
              <div key={poll._id} className="border rounded p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-gray-900">{poll.title}</h3>
                    <p className="text-sm text-gray-600">{poll.description}</p>
                    <p className="text-xs text-gray-500">
                      {new Date(poll.durationStart).toLocaleString()} → {new Date(poll.durationEnd).toLocaleString()}
                    </p>
                  </div>
                  {poll.status === 'open' && (
                    <button
                      onClick={() => closePoll(poll._id)}
                      className="px-3 py-1 text-sm rounded bg-gray-100 hover:bg-gray-200"
                    >
                      Close poll
                    </button>
                  )}
                </div>
                <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-2">
                  {poll.vendors?.map((opt) => {
                    const vendor = vendorLookup[opt.vendor?._id || opt.vendor] || opt.vendor;
                    return (
                      <div key={opt.vendor?._id || opt.vendor} className="flex justify-between items-center border rounded px-3 py-2">
                        <div>
                          <div className="font-medium text-gray-800">{vendor?.companyName || vendor?.name || 'Vendor'}</div>
                          <div className="text-xs text-gray-500">{vendor?.email || ''}</div>
                        </div>
                        <div className="text-sm font-semibold text-blue-700">
                          {opt.votes || 0} vote{(opt.votes || 0) === 1 ? '' : 's'}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
