import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function EventsOfficeVendorDocuments() {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {
    try {
      setLoading(true);
      const res = await api.get('/vendor-documents');
      setVendors(res.data || []);
      setError('');
    } catch (err) {
      console.error('Failed to load vendor documents', err);
      const message = err?.response?.data?.message || 'Unable to load vendor documents.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const renderDocStatus = (doc) => {
    if (!doc) {
      return <span className="text-sm text-gray-500">Not uploaded</span>;
    }
    return (
      <a
        href={doc.url}
        target="_blank"
        rel="noopener noreferrer"
        className="text-sm text-blue-600 hover:text-blue-800 underline"
      >
        {doc.fileName}
      </a>
    );
  };

  if (loading) {
    return <div className="p-6">Loading vendor documents...</div>;
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">{error}</div>
        <button
          onClick={loadDocuments}
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Vendor Documents</h1>
          <p className="text-sm text-gray-600">Review vendor tax cards and logos for due diligence.</p>
        </div>
        <button
          onClick={loadDocuments}
          className="px-4 py-2 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200"
        >
          Refresh
        </button>
      </div>

      {vendors.length === 0 ? (
        <div className="bg-white border rounded-lg p-8 text-center text-gray-600">
          No vendor uploads available yet.
        </div>
      ) : (
        <div className="bg-white border rounded-lg shadow-sm overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Vendor
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Contact
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Email
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Tax Card
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Logo
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {vendors.map((vendor) => (
                <tr key={vendor.vendorId}>
                  <td className="px-4 py-3 text-sm font-medium text-gray-900">{vendor.companyName || '—'}</td>
                  <td className="px-4 py-3 text-sm text-gray-700">{vendor.contactName || '—'}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{vendor.email}</td>
                  <td className="px-4 py-3">{renderDocStatus(vendor.taxCard)}</td>
                  <td className="px-4 py-3">{renderDocStatus(vendor.logo)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

