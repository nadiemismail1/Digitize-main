import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../lib/api.js';
import BackButton from '../components/BackButton.jsx';

export default function VendorApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      const response = await api.get('/bazaar-applications/my-applications');
      setApplications(response.data);
    } catch (error) {
      console.error('Error fetching applications:', error);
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
      default:
        return status;
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-lg">Loading your applications...</div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Back Button */}
      <BackButton className="mb-4" />

      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">My Bazaar Applications</h1>
        <div className="flex space-x-3">
          <Link to="/dashboard/vendor" className="btn btn-secondary">
            Dashboard
          </Link>
          <Link to="/bazaars" className="btn btn-primary">
            Browse Bazaars
          </Link>
        </div>
      </div>

      {applications.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-500 text-lg mb-4">No applications found</div>
          <p className="text-gray-400 mb-6">You haven't applied to any bazaars yet.</p>
          <Link to="/bazaars" className="btn btn-primary">
            Browse Bazaars
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map((application) => (
            <div key={application._id} className="bg-white border rounded-lg p-6 shadow-sm">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">
                    {application.bazaar.title}
                  </h3>
                  <p className="text-sm text-gray-600">{application.bazaar.location}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(application.status)}`}>
                  {getStatusBadge(application.status)}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">Applied:</span> {new Date(application.appliedAt).toLocaleDateString()}
                  </p>
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">Bazaar Date:</span> {new Date(application.bazaar.startDate).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">Booth Size:</span> {application.boothSize} meters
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

