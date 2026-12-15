import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../lib/api.js';

export default function VendorPendingRequests() {
  const [requests, setRequests] = useState([]);
  const [groupedRequests, setGroupedRequests] = useState({});
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('pending');
  const [alert, setAlert] = useState(null);
  const [actionId, setActionId] = useState(null);
  const navigate = useNavigate();

  const fetchRequests = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get('/vendor/requests');
      setRequests(response.data.requests);
      setGroupedRequests(response.data.grouped);
    } catch (error) {
      console.error('Error fetching pending requests:', error);
      setAlert({ type: 'error', text: 'Failed to load your requests. Please try again.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const canCancelRequest = (request) => {
    if (request.status !== 'pending') return false;
    const timelineDate = request.startDate || request.setupDate || request.endDate;
    if (!timelineDate) return false;
    return new Date(timelineDate) > new Date();
  };

  const handleCancelRequest = async (request) => {
    const confirmed = window.confirm('Cancel this application? This cannot be undone.');
    if (!confirmed) return;

    try {
      setActionId(request.id);
      setAlert(null);
      await api.post(`/vendor/requests/${request.id}/cancel`, { type: request.type });
      setAlert({ type: 'success', text: 'Request cancelled successfully.' });
      await fetchRequests();
    } catch (error) {
      console.error('Error cancelling request:', error);
      const message = error.response?.data?.message || 'Failed to cancel request. Please try again.';
      setAlert({ type: 'error', text: message });
    } finally {
      setActionId(null);
    }
  };

  const renderRequestCard = (request) => (
    <div key={request.id} className="bg-white border rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-800 mb-1">
            {request.title}
          </h3>
          <p className="text-sm text-gray-600 mb-2">
            {request.description}
          </p>
          <div className="flex items-center space-x-4 text-sm text-gray-500">
            <span>📍 {request.location}</span>
          </div>
        </div>
        <div className="flex flex-col items-end space-y-2">
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${request.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}`}>
            {request.status === 'pending' ? '⏳ Pending' : '❌ Rejected'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        <div>
          <p className="text-sm text-gray-600">
            <span className="font-medium">
              {request.type === 'bazaar' ? 'Bazaar Date:' : 'Setup Date:'}
            </span>
          </p>
          <p className="text-sm text-gray-800">
            {new Date(request.startDate || request.setupDate).toLocaleDateString()}
          </p>
        </div>

        <div>
          <p className="text-sm text-gray-600">
            <span className="font-medium">Booth Size:</span>
          </p>
          <p className="text-sm text-gray-800">
            {request.boothSize} meters
          </p>
        </div>

        <div>
          <p className="text-sm text-gray-600">
            <span className="font-medium">Attendees:</span>
          </p>
          <p className="text-sm text-gray-800">
            {request.attendingIndividuals.length} person{request.attendingIndividuals.length > 1 ? 's' : ''}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3 pt-4 border-t md:flex-row md:items-center md:justify-between">
        <span className="text-xs text-gray-500">
          Applied: {new Date(request.appliedAt).toLocaleDateString()}
        </span>
        {canCancelRequest(request) && (
          <div className="flex items-center gap-2 text-sm">
            {/* Once payments launch, gate this action by checking request.hasPaid (or similar) before enabling the button. */}
            <button
              onClick={() => handleCancelRequest(request)}
              disabled={actionId === request.id}
              className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {actionId === request.id ? 'Cancelling...' : 'Cancel Request'}
            </button>
          </div>
        )}
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-lg">Loading your requests...</div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-4">
        <button
          onClick={() => navigate('/dashboard/vendor')}
          className="flex items-center text-[#0b1224] hover:text-[#151b30] text-sm font-medium"
        >
          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Dashboard
        </button>
      </div>

      <div className="mb-8">
        <h1 className="text-2xl font-bold">My Requests</h1>
        <p className="text-gray-600 mb-6">
          These are your applications that are currently awaiting approval or have been rejected.
        </p>
      </div>

      <div className="flex space-x-4 border-b mb-6">
        <button
          onClick={() => setActiveTab('pending')}
          className={`pb-2 px-1 text-sm font-medium ${activeTab === 'pending'
              ? 'text-[#0b1224] border-b-2 border-[#0b1224]'
              : 'text-gray-500 hover:text-gray-700'
            }`}
        >
          Pending ({groupedRequests.pending?.length || 0})
        </button>
        <button
          onClick={() => setActiveTab('rejected')}
          className={`pb-2 px-1 text-sm font-medium ${activeTab === 'rejected'
              ? 'text-red-600 border-b-2 border-red-600'
              : 'text-gray-500 hover:text-gray-700'
            }`}
        >
          Rejected ({groupedRequests.rejected?.length || 0})
        </button>
      </div>

      {alert && (
        <div className={`mb-6 rounded-md border px-4 py-3 text-sm ${alert.type === 'success' ? 'border-green-200 bg-green-50 text-green-700' : 'border-red-200 bg-red-50 text-red-700'}`}>
          {alert.text}
        </div>
      )}

      {(!groupedRequests[activeTab] || groupedRequests[activeTab].length === 0) ? (
        <div className="text-center py-12">
          <div className="text-gray-500 text-lg mb-4">
            No {activeTab} requests found
          </div>
          <p className="text-gray-400 mb-6">
            You don't have any {activeTab} requests at the moment.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {groupedRequests[activeTab].map(renderRequestCard)}
        </div>
      )}
    </div>
  );
}
