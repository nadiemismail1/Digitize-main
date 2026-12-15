import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../lib/api.js';

export default function VendorParticipationDashboard() {
  const [participations, setParticipations] = useState([]);
  const [groupedParticipations, setGroupedParticipations] = useState({});
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('upcoming');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchParticipations = async () => {
      try {
        const response = await api.get('/vendor/participations');
        const { grouped, summary } = response.data;
        setGroupedParticipations(grouped);
        setSummary(summary);
      } catch (error) {
        console.error('Error fetching participations:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchParticipations();
  }, []);
  const getStatusColor = (status, type) => {
    if (type === 'booth' && status === 'active') {
      return 'bg-blue-100 text-blue-800';
    }

    switch (status) {
      case 'approved':
        return 'bg-blue-100 text-blue-800';
      case 'active':
        return 'bg-blue-100 text-blue-800';
      case 'completed':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  const getStatusBadge = (status, type) => {
    if (type === 'booth' && status === 'active') {
      return '🚀 Active Booth';
    }

    switch (status) {
      case 'approved':
        return '✅ Approved';
      case 'active':
        return '🚀 Active';
      case 'completed':
        return '✅ Completed';
      default:
        return '⏳ Pending';
    }
  };

  const formatDuration = (duration) => {
    return `${duration} week${duration > 1 ? 's' : ''}`;
  };

  const getTimeUntilEvent = (date) => {
    const eventDate = new Date(date);
    const now = new Date();
    const diffTime = eventDate - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return 'Past event';
    } else if (diffDays === 0) {
      return 'Today';
    } else if (diffDays === 1) {
      return 'Tomorrow';
    } else if (diffDays < 7) {
      return `${diffDays} days`;
    } else {
      const weeks = Math.floor(diffDays / 7);
      return `${weeks} week${weeks > 1 ? 's' : ''}`;
    }
  };

  const renderParticipationCard = (participation) => (
    <div key={participation.id} className="bg-white border rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-800 mb-1">
            {participation.title}
          </h3>
          <p className="text-sm text-gray-600 mb-2">
            {participation.description}
          </p>
          <div className="flex items-center space-x-4 text-sm text-gray-500">
            <span>📍 {participation.location}</span>
            {participation.type === 'booth' && participation.coordinates && (
              <span>📍 ({participation.coordinates.x}, {participation.coordinates.y})</span>
            )}
          </div>
        </div>
        <div className="flex flex-col items-end space-y-2">
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(participation.status, participation.type)}`}>
            {getStatusBadge(participation.status, participation.type)}
          </span>
          <span className="text-xs text-gray-500">
            {getTimeUntilEvent(participation.startDate || participation.setupDate)}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        <div>
          <p className="text-sm text-gray-600">
            <span className="font-medium">
              {participation.type === 'bazaar' ? 'Bazaar Date:' : 'Setup Date:'}
            </span>
          </p>
          <p className="text-sm text-gray-800">
            {new Date(participation.startDate || participation.setupDate).toLocaleDateString()}
          </p>
          {participation.type === 'bazaar' && participation.endDate && (
            <p className="text-sm text-gray-800">
              to {new Date(participation.endDate).toLocaleDateString()}
            </p>
          )}
        </div>

        <div>
          <p className="text-sm text-gray-600">
            <span className="font-medium">Booth Size:</span>
          </p>
          <p className="text-sm text-gray-800">
            {participation.boothSize} meters
          </p>
          {participation.type === 'booth' && participation.duration && (
            <p className="text-sm text-gray-800">
              Duration: {formatDuration(participation.duration)}
            </p>
          )}
        </div>

        <div>
          <p className="text-sm text-gray-600">
            <span className="font-medium">Attendees:</span>
          </p>
          <p className="text-sm text-gray-800">
            {participation.attendingIndividuals.length} person{participation.attendingIndividuals.length > 1 ? 's' : ''}
          </p>
        </div>
      </div>

      {/* Attending Individuals */}
      <div className="mb-4">
        <h4 className="text-sm font-medium text-gray-700 mb-2">Attending Individuals:</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {participation.attendingIndividuals.map((individual, index) => (
            <div key={index} className="text-sm text-gray-600 bg-gray-50 p-2 rounded">
              <strong>{individual.name}</strong> - {individual.email}
            </div>
          ))}
        </div>
      </div>

      {/* Additional Information */}
      {participation.type === 'booth' && participation.endDate && (
        <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-800">
            <strong>End Date:</strong> {new Date(participation.endDate).toLocaleDateString()}
          </p>
          {participation.isActive && (
            <p className="text-sm text-blue-700 mt-1">
              Your booth is currently active and operational.
            </p>
          )}
        </div>
      )}

      {participation.type === 'bazaar' && participation.registrationDeadline && (
        <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-800">
            <strong>Registration Deadline:</strong> {new Date(participation.registrationDeadline).toLocaleDateString()}
          </p>
        </div>
      )}

      {/* Notes */}
      {participation.notes && (
        <div className="mb-4">
          <h4 className="text-sm font-medium text-gray-700 mb-1">Your Notes:</h4>
          <p className="text-sm text-gray-600 bg-gray-50 p-2 rounded">{participation.notes}</p>
        </div>
      )}

      {/* Admin Notes */}
      {participation.adminNotes && (
        <div className="mb-4">
          <h4 className="text-sm font-medium text-gray-700 mb-1">Admin Notes:</h4>
          <p className="text-sm text-gray-600 bg-blue-50 p-2 rounded">{participation.adminNotes}</p>
        </div>
      )}

      {/* Payment Info */}
      {participation.status === 'approved' && (
        <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-sm">
          <div className="flex items-center justify-between">
            <div>
              <div>Fee: <b className="text-gray-900">{Number(participation.feeAmount || 0).toLocaleString()} {import.meta.env.VITE_CURRENCY || 'USD'}</b></div>
              {participation.paymentDueAt && (
                <div>Payment Due: <b>{new Date(participation.paymentDueAt).toLocaleString()}</b></div>
              )}
              {participation.paymentStatus === 'paid' && participation.paidAt && (
                <div className="text-green-700">Paid on {new Date(participation.paidAt).toLocaleString()}</div>
              )}
            </div>
            {participation.paymentStatus !== 'paid' && (
              <div className="flex gap-2">
                <button
                  className="px-3 py-2 bg-[#0b1224] text-white rounded"
                  onClick={async () => {
                    try {
                      const type = participation.type === 'bazaar' ? 'bazaar' : 'booth'
                      await api.post('/payments/vendor/wallet', { type, id: participation.id })
                      const response = await api.get('/vendor/participations')
                      const { grouped, summary } = response.data
                      setGroupedParticipations(grouped)
                      setSummary(summary)
                    } catch (err) {
                      alert(err?.response?.data?.message || 'Wallet payment failed')
                    }
                  }}
                >
                  Pay with Wallet
                </button>
                <button
                  className="px-3 py-2 bg-green-600 text-white rounded"
                  onClick={async () => {
                    try {
                      const type = participation.type === 'bazaar' ? 'bazaar' : 'booth'
                      const res = await api.post('/payments/vendor/checkout-session', { type, id: participation.id })
                      if (res.data?.url) {
                        window.location.href = res.data.url
                      }
                    } catch (err) {
                      alert(err?.response?.data?.message || 'Card payment failed')
                    }
                  }}
                >
                  Pay with Card
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex justify-between items-center pt-4 border-t">
        <span className="text-xs text-gray-500">
          Applied: {new Date(participation.appliedAt).toLocaleDateString()}
        </span>
        <div className="flex space-x-2">
          {participation.type === 'bazaar' && (
            <Link
              to={`/bazaar-application/${participation.id}`}
              className="text-sm text-[#0b1224] hover:text-[#151b30]"
            >
              View Details
            </Link>
          )}
          {participation.type === 'booth' && (
            <Link
              to="/vendor-booth-applications"
              className="text-sm text-[#0b1224] hover:text-[#151b30]"
            >
              View Details
            </Link>
          )}
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-lg">Loading your participations...</div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Back Button */}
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
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-2xl font-bold">My Upcoming Events</h1>
          <Link to="/dashboard/vendor" className="btn btn-secondary">
            Dashboard
          </Link>
        </div>
        <p className="text-gray-600 mb-6">
          View all your upcoming bazaars and booth setups where you have accepted applications.
        </p>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white p-4 rounded-lg shadow-sm border">
            <div className="text-2xl font-bold text-[#0b1224]">{summary.upcoming || 0}</div>
            <div className="text-sm text-gray-600">Upcoming</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm border">
            <div className="text-2xl font-bold text-[#0b1224]">{summary.active || 0}</div>
            <div className="text-sm text-gray-600">Active</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm border">
            <div className="text-2xl font-bold text-gray-600">{summary.completed || 0}</div>
            <div className="text-sm text-gray-600">Completed</div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex space-x-4 border-b mb-6">
          <button
            onClick={() => setActiveTab('upcoming')}
            className={`pb-2 px-1 text-sm font-medium ${activeTab === 'upcoming'
              ? 'text-[#0b1224] border-b-2 border-[#0b1224]'
              : 'text-gray-500 hover:text-gray-700'
              }`}
          >
            Upcoming ({groupedParticipations.upcoming?.length || 0})
          </button>
          <button
            onClick={() => setActiveTab('active')}
            className={`pb-2 px-1 text-sm font-medium ${activeTab === 'active'
              ? 'text-[#0b1224] border-b-2 border-[#0b1224]'
              : 'text-gray-500 hover:text-gray-700'
              }`}
          >
            Active ({groupedParticipations.active?.length || 0})
          </button>
          <button
            onClick={() => setActiveTab('completed')}
            className={`pb-2 px-1 text-sm font-medium ${activeTab === 'completed'
              ? 'text-[#0b1224] border-b-2 border-[#0b1224]'
              : 'text-gray-500 hover:text-gray-700'
              }`}
          >
            Completed ({groupedParticipations.completed?.length || 0})
          </button>
        </div>
      </div>

      {/* Participations List */}
      {(!groupedParticipations[activeTab] || groupedParticipations[activeTab].length === 0) ? (
        <div className="text-center py-12">
          <div className="text-gray-500 text-lg mb-4">
            No {activeTab} participations found
          </div>
          <p className="text-gray-400 mb-6">
            {activeTab === 'upcoming'
              ? 'You don\'t have any upcoming participations. Apply to bazaars or booths to get started!'
              : `You don't have any ${activeTab} participations.`
            }
          </p>
          <div className="flex justify-center space-x-4">
            <Link to="/bazaars" className="btn btn-primary">
              Browse Bazaars
            </Link>
            <Link to="/vendor-booth-application" className="btn btn-secondary">
              Apply for Booth
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {groupedParticipations[activeTab].map(renderParticipationCard)}
        </div>
      )}
    </div>
  );
}

