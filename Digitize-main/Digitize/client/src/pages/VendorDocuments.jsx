import { useEffect, useState } from 'react';
import { api } from '../api.js';
import BackButton from '../components/BackButton.jsx';

export default function VendorDocuments() {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const res = await api.get('/vendors/documents');
        setVendors(res.data.vendors || []);
        setError('');
      } catch (err) {
        setError(err?.response?.data?.message || 'Failed to load vendor documents');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <div className="max-w-5xl mx-auto p-6">
      <BackButton className="mb-4" />
      <h1 className="text-2xl font-bold mb-6">Vendor Documents</h1>
      {loading ? (
        <div>Loading...</div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md mb-4">{error}</div>
      ) : (
        <table className="min-w-full border rounded-lg overflow-hidden">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-2 text-left">Company Name</th>
              <th className="px-4 py-2 text-left">Email</th>
              <th className="px-4 py-2 text-left">Tax Card</th>
              <th className="px-4 py-2 text-left">Logo</th>
              <th className="px-4 py-2 text-left">Status</th>
            </tr>
          </thead>
          <tbody>
            {vendors.map((v) => (
              <tr key={v.email} className="border-b">
                <td className="px-4 py-2">{v.companyName}</td>
                <td className="px-4 py-2">{v.email}</td>
                <td className="px-4 py-2">
                  {v.taxDocument ? (
                    <a href={v.taxDocument} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">Download</a>
                  ) : (
                    <span className="text-gray-400">—</span>
                  )}
                </td>
                <td className="px-4 py-2">
                  {v.logo ? (
                    <a href={v.logo} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">Download</a>
                  ) : (
                    <span className="text-gray-400">—</span>
                  )}
                </td>
                <td className="px-4 py-2">{v.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
