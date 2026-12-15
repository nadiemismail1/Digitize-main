import { useState, useEffect } from 'react';
import { api } from '../../lib/api.js';

export default function VendorRequestsManager() {
  const [requests, setRequests] = useState({ bazaars: [], booths: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const response = await api.get('/admin/vendor-requests');
      setRequests(response.data);
    } catch (error) {
      console.error('Error fetching vendor requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRequest = async (type, id, status) => {
    try {
      let url = '';
      if (type === 'bazaar') {
        url = `/bazaar-applications/application/${id}/status`;
      } else if (type === 'booth') {
        url = `/booth-applications/application/${id}/status`;
      }
      await api.put(url, { status });
      fetchRequests();
    } catch (error) {
      console.error(`Error ${status}ing request:`, error);
    }
  };

  const renderBazaarRequestCard = (request) => (
    <div key={request._id} className="bg-white p-4 rounded-lg shadow">
      <p><strong>Vendor:</strong> {request.vendor.name}</p>
      <p><strong>Bazaar:</strong> {request.bazaar.title}</p>
      <p><strong>Booth Size:</strong> {request.boothSize}</p>
      <p><strong>Attending Individuals:</strong></p>
      <ul>
        {request.attendingIndividuals.map((person, index) => (
          <li key={index}>{person.name} ({person.email})</li>
        ))}
      </ul>
      <p><strong>Notes:</strong> {request.notes}</p>
      <div className="mt-4">
        <button onClick={() => handleRequest('bazaar', request._id, 'approved')} className="bg-green-500 text-white px-4 py-2 rounded mr-2">Approve</button>
        <button onClick={() => handleRequest('bazaar', request._id, 'rejected')} className="bg-red-500 text-white px-4 py-2 rounded">Reject</button>
      </div>
    </div>
  );

  const renderBoothRequestCard = (request) => (
    <div key={request._id} className="bg-white p-4 rounded-lg shadow">
      <p><strong>Vendor:</strong> {request.vendor.name}</p>
      <p><strong>Booth Size:</strong> {request.boothSize}</p>
      <p><strong>Attending Individuals:</strong></p>
      <ul>
        {request.attendingIndividuals.map((person, index) => (
          <li key={index}>{person.name} ({person.email})</li>
        ))}
      </ul>
      <p><strong>Notes:</strong> {request.notes}</p>
      <div className="mt-4">
        <button onClick={() => handleRequest('booth', request._id, 'approved')} className="bg-green-500 text-white px-4 py-2 rounded mr-2">Approve</button>
        <button onClick={() => handleRequest('booth', request._id, 'rejected')} className="bg-red-500 text-white px-4 py-2 rounded">Reject</button>
      </div>
    </div>
  );

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Vendor Requests</h1>

      <div className="mb-8">
        <h2 className="text-xl font-bold mb-2">Bazaar Applications</h2>
        {requests.bazaars.length > 0 ? (
          <div className="space-y-4">
            {requests.bazaars.map(renderBazaarRequestCard)}
          </div>
        ) : (
          <p>No pending bazaar applications.</p>
        )}
      </div>

      <div>
        <h2 className="text-xl font-bold mb-2">Booth Applications</h2>
        {requests.booths.length > 0 ? (
          <div className="space-y-4">
            {requests.booths.map(renderBoothRequestCard)}
          </div>
        ) : (
          <p>No pending booth applications.</p>
        )}
      </div>
    </div>
  );
}
