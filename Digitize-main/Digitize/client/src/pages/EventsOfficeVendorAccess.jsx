import { useEffect, useMemo, useState } from 'react';
import { fetchVendorAccessList, sendVendorAccessQr } from '../lib/api.js';

export default function EventsOfficeVendorAccess() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sendingId, setSendingId] = useState(null);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [message, setMessage] = useState(null);

  useEffect(() => {
    loadApplications();
  }, []);

  async function loadApplications() {
    try {
      setLoading(true);
      setError('');
      const { data } = await fetchVendorAccessList();
      setApplications(data || []);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to load approved vendors';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  const filteredApplications = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return applications.filter(application => {
      if (typeFilter !== 'all' && application.type !== typeFilter) {
        return false;
      }
      if (!keyword) return true;
      const vendorName = `${application.vendor?.firstName || ''} ${application.vendor?.lastName || ''}`.toLowerCase();
      const company = application.vendor?.companyName?.toLowerCase() || '';
      const eventTitle = (application.event?.title || '').toLowerCase();
      return vendorName.includes(keyword) || company.includes(keyword) || eventTitle.includes(keyword);
    });
  }, [applications, search, typeFilter]);

  async function handleSend(application) {
    try {
      setSendingId(application._id);
      await sendVendorAccessQr({
        applicationId: application._id,
        applicationType: application.type
      });
      setMessage({ type: 'success', text: `QR code sent to ${application.vendor?.email}` });
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to send QR code';
      setMessage({ type: 'error', text: msg });
    } finally {
      setSendingId(null);
      setTimeout(() => setMessage(null), 4000);
    }
  }

  const approvedBazaarCount = applications.filter(app => app.type === 'bazaar').length;
  const approvedBoothCount = applications.filter(app => app.type === 'booth').length;

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-gray-900">Vendor Access</h1>
          <p className="text-gray-500">Send QR codes to approved vendors for external visitor access.</p>
        </div>
        <button
          onClick={loadApplications}
          className="inline-flex items-center gap-2 rounded-md border border-gray-200 px-4 py-2 text-sm font-medium text-[#0b1224] hover:bg-gray-50"
          disabled={loading}
        >
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Total Approved" value={applications.length} />
        <StatCard label="Approved Bazaars" value={approvedBazaarCount} />
        <StatCard label="Approved Booths" value={approvedBoothCount} />
      </section>

      <section className="rounded-lg border bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by vendor, company, or event"
            className="w-full rounded-md border border-gray-200 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-200"
          />
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-md border border-gray-200 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-200"
          >
            <option value="all">All Types</option>
            <option value="bazaar">Bazaar</option>
            <option value="booth">Booth</option>
          </select>
        </div>
      </section>

      {message && (
        <div className={`rounded-md border px-4 py-3 text-sm ${message.type === 'success' ? 'border-green-200 bg-green-50 text-green-700' : 'border-red-200 bg-red-50 text-red-700'}`}>
          {message.text}
        </div>
      )}

      <section className="rounded-lg border bg-white shadow-sm">
        {loading ? (
          <div className="p-8 text-center text-gray-500">Loading approved vendors...</div>
        ) : error ? (
          <div className="p-8 text-center text-red-600">{error}</div>
        ) : filteredApplications.length === 0 ? (
          <div className="p-8 text-center text-gray-500">No approved applications match your filters.</div>
        ) : (
          <ul className="divide-y divide-gray-100">
            {filteredApplications.map((application) => (
              <li key={application._id} className="p-5">
                <div className="flex flex-col gap-4 md:flex-row md:justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`rounded-full px-2 py-0.5 text-xs uppercase tracking-wide ${application.type === 'bazaar' ? 'bg-purple-100 text-purple-700' : 'bg-amber-100 text-amber-700'}`}>
                        {application.type}
                      </span>
                      <span className="text-sm text-gray-400">#{application._id.slice(-6)}</span>
                    </div>
                    <p className="mt-1 text-lg font-semibold text-gray-900">
                      {application.vendor?.companyName || 'Unknown Company'}
                    </p>
                    <p className="text-sm text-gray-500">
                      {application.vendor?.firstName} {application.vendor?.lastName} • {application.vendor?.email}
                    </p>
                    {application.type === 'bazaar' && application.event && (
                      <p className="mt-2 text-sm text-gray-600">
                        Event: <span className="font-medium">{application.event.title}</span> • {application.event.location} •{' '}
                        {application.event.startDate ? new Date(application.event.startDate).toLocaleDateString() : 'Date TBD'}
                      </p>
                    )}
                    {application.type === 'booth' && application.location && (
                      <p className="mt-2 text-sm text-gray-600">
                        Booth Location: <span className="font-medium">{application.location.zone}</span> ({application.location.coordinates?.x}, {application.location.coordinates?.y})
                      </p>
                    )}
                    <p className="mt-2 text-sm text-gray-500">
                      Booth Size: {application.boothSize} • Attendees: {application.attendingIndividuals?.length || 0}
                    </p>
                    {application.attendingIndividuals?.length > 0 && (
                      <div className="mt-2 text-xs text-gray-500">
                        Visitors:{' '}
                        {application.attendingIndividuals.map(person => person.name).join(', ')}
                      </div>
                    )}
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={() => handleSend(application)}
                      disabled={sendingId === application._id}
                      className="inline-flex items-center justify-center rounded-md bg-[#0b1224] px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-[#151b30] disabled:cursor-not-allowed disabled:bg-gray-300"
                    >
                      {sendingId === application._id ? 'Sending...' : 'Send QR'}
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="rounded-lg border border-gray-100 bg-white p-4 shadow-sm">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="mt-2 text-3xl font-semibold text-gray-900">{value}</p>
    </div>
  );
}
