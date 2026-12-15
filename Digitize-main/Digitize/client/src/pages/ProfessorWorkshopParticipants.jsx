import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api.js';

export default function ProfessorWorkshopParticipants() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const res = await api.get(`/workshops/${id}/participants`);
        setData(res.data);
        setError('');
      } catch (err) {
        console.error('Failed to load participants', err);
        const message = err?.response?.data?.message || 'Unable to load participants';
        setError(message);
      } finally {
        setLoading(false);
      }
    }
    if (id) {
      load();
    }
  }, [id]);

  if (loading) {
    return <div className="p-6">Loading participants...</div>;
  }

  if (error) {
    return (
      <div className="max-w-3xl mx-auto p-6">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md mb-4">
          {error}
        </div>
        <Link to="/dashboard/professor/workshops" className="text-blue-600 hover:underline">
          ← Back to my workshops
        </Link>
      </div>
    );
  }

  const { workshop, participants } = data || {};
  const remainingSpots = typeof workshop?.remainingSpots === 'number'
    ? workshop.remainingSpots
    : null;

  return (
    <div className="max-w-5xl mx-auto p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{workshop?.title || 'Workshop'}</h1>
          <p className="text-gray-600 mt-1">
            {new Date(workshop?.startDate).toLocaleString()} – {new Date(workshop?.endDate).toLocaleString()}
          </p>
        </div>
        <Link
          to="/dashboard/professor/workshops"
          className="px-4 py-2 text-sm bg-gray-100 text-gray-800 rounded hover:bg-gray-200"
        >
          Back to workshops
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-white border rounded-lg p-4">
          <p className="text-sm text-gray-500">Total Registrations</p>
          <p className="text-2xl font-semibold text-gray-900">{workshop?.totalRegistrations || 0}</p>
        </div>
        <div className="bg-white border rounded-lg p-4">
          <p className="text-sm text-gray-500">Capacity</p>
          <p className="text-2xl font-semibold text-gray-900">{workshop?.capacity ?? '—'}</p>
        </div>
        <div className="bg-white border rounded-lg p-4">
          <p className="text-sm text-gray-500">Remaining Spots</p>
          <p className={`text-2xl font-semibold ${remainingSpots === 0 ? 'text-red-600' : 'text-green-600'}`}>
            {remainingSpots ?? '—'}
          </p>
        </div>
      </div>

      {participants?.length ? (
        <div className="bg-white border rounded-lg shadow-sm overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">University ID</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Registered At</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {participants.map((participant) => (
                <tr key={participant._id}>
                  <td className="px-4 py-3 text-sm text-gray-900">{participant.name}</td>
                  <td className="px-4 py-3 text-sm capitalize text-gray-600">{participant.role}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{participant.email}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{participant.universityId}</td>
                  <td className="px-4 py-3 text-sm text-gray-500">
                    {new Date(participant.createdAt).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="bg-white border rounded-lg p-8 text-center text-gray-600">
          No participants have registered yet.
        </div>
      )}
    </div>
  );
}

