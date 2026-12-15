import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../lib/api.js';

export default function VendorBoothApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      const response = await api.get('/booth-applications/my-applications');
      setApplications(response.data);
    } catch (error) {
      console.error('Error fetching booth applications:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'approved':
        return 'bg-blue-100 text-blue-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      case 'active':
        return 'bg-blue-100 text-blue-800';
      case 'completed':
        return 'bg-gray-100 text-gray-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'pending':
        return '⏳ Pending Review';
      case 'approved':
        return '✅ Approved';
      case 'rejected':
        return '❌ Rejected';
      case 'active':
        return '🚀 Active';
      case 'completed':
        return '✅ Completed';
      case 'cancelled':
        return '❌ Cancelled';
      default:
        return status;
    }
  };

  const formatDuration = (duration) => {
    return `${duration} week${duration > 1 ? 's' : ''}`;
  };

  const getEndDate = (setupDate, duration) => {
    if (!setupDate) return 'Not set';
    const endDate = new Date(setupDate);
    endDate.setDate(endDate.getDate() + (duration * 7));
    return endDate.toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-lg">Loading your booth applications...</div>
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

      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">My Campus Booth Applications</h1>
        <div className="flex space-x-3">
          <Link to="/dashboard/vendor" className="btn btn-secondary">
            Dashboard
          </Link>
          <Link to="/vendor-booth-application" className="btn btn-primary">
            Apply for New Booth
          </Link>
        </div>
      </div>

      {applications.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-500 text-lg mb-4">No booth applications found</div>
          <p className="text-gray-400 mb-6">You haven't applied for any campus booths yet.</p>
          <Link to="/vendor-booth-application" className="btn btn-primary">
            Apply for Your First Booth
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map((application) => (
            <div key={application._id} className="bg-white border rounded-lg p-6 shadow-sm">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">
                    Campus Booth Application
                  </h3>
                  <p className="text-sm text-gray-600">
                    Location: {application.location.zone}
                  </p>
                  <p className="text-sm text-gray-600">
                    Coordinates: ({application.location.coordinates.x}, {application.location.coordinates.y})
                  </p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(application.status)}`}>
                  {getStatusBadge(application.status)}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div>
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">Applied:</span> {new Date(application.appliedAt).toLocaleDateString()}
                  </p>
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">Setup Date:</span> {application.setupDate ? new Date(application.setupDate).toLocaleDateString() : 'Not set'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">Booth Size:</span> {application.boothSize} meters
                  </p>
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">Duration:</span> {formatDuration(application.duration)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">End Date:</span> {getEndDate(application.setupDate, application.duration)}
                  </p>
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">Attendees:</span> {application.attendingIndividuals.length} person(s)
                  </p>
                </div>
              </div>

              {/* Attending Individuals */}
              <div className="mb-4">
                <h4 className="text-sm font-medium text-gray-700 mb-2">Attending Individuals:</h4>
                <div className="space-y-1">
                  {application.attendingIndividuals.map((individual, index) => (
                    <div key={index} className="text-sm text-gray-600">
                      {individual.name} ({individual.email})
                    </div>
                  ))}
                </div>
              </div>

              {/* Notes */}
              {application.notes && (
                <div className="mb-4">
                  <h4 className="text-sm font-medium text-gray-700 mb-1">Your Notes:</h4>
                  <p className="text-sm text-gray-600 bg-gray-50 p-2 rounded">{application.notes}</p>
                </div>
              )}

              {/* Admin Notes */}
              {application.adminNotes && (
                <div className="mb-4">
                  <h4 className="text-sm font-medium text-gray-700 mb-1">Admin Response:</h4>
                  <p className="text-sm text-gray-600 bg-blue-50 p-2 rounded">{application.adminNotes}</p>
                </div>
              )}

              {/* Status-specific information */}
              {application.status === 'active' && (
                <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <h4 className="text-sm font-medium text-blue-800 mb-1">Booth Status</h4>
                  <p className="text-sm text-blue-700">
                    Your booth is currently active! You can start operations from{' '}
                    {application.setupDate ? new Date(application.setupDate).toLocaleDateString() : 'the approved date'}.
                  </p>
                </div>
              )}

              {application.status === 'completed' && (
                <div className="mb-4 p-3 bg-gray-50 border border-gray-200 rounded-lg">
                  <h4 className="text-sm font-medium text-gray-800 mb-1">Booth Completed</h4>
                  <p className="text-sm text-gray-700">
                    Your booth operation has been completed on{' '}
                    {application.deactivatedAt ? new Date(application.deactivatedAt).toLocaleDateString() : 'the end date'}.
                  </p>
                </div>
              )}

              {/* Review Information */}
              {application.reviewedAt && (
                <div className="text-xs text-gray-500 pt-2 border-t">
                  Reviewed on {new Date(application.reviewedAt).toLocaleDateString()}
                  {application.reviewedBy && ` by ${application.reviewedBy.firstName} ${application.reviewedBy.lastName}`}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

