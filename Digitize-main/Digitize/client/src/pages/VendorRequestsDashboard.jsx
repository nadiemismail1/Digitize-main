import { useState, useEffect } from 'react';
import { api } from '../api.js';

export default function VendorRequestsDashboard() {
  const [activeTab, setActiveTab] = useState('bazaar');
  const [bazaarApplications, setBazaarApplications] = useState([]);
  const [boothApplications, setBoothApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [modalAction, setModalAction] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchApplications();
  }, [activeTab]);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      setError('');

      if (activeTab === 'bazaar') {
        const response = await api.get('/bazaar-applications/applications');
        setBazaarApplications(response.data.applications || []);
      } else {
        const response = await api.get('/booth-applications/applications');
        setBoothApplications(response.data.applications || []);
      }
    } catch (err) {
      console.error('Error fetching applications:', err);
      setError('Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (applicationId, status) => {
    try {
      setError('');
      setSuccess('');

      // Show confirmation dialog
      const action = status === 'approved' ? 'approve' : 'reject';
      const confirmed = window.confirm(
        `Are you sure you want to ${action} this application? This action cannot be undone.`
      );

      if (!confirmed) {
        setShowModal(false);
        setAdminNotes('');
        return;
      }

      const endpoint = activeTab === 'bazaar'
        ? `/bazaar-applications/application/${applicationId}/status`
        : `/booth-applications/application/${applicationId}/status`;

      await api.put(endpoint, {
        status,
        adminNotes: adminNotes.trim() || undefined
      });

      setSuccess(`Application ${status} successfully!`);
      setShowModal(false);
      setAdminNotes('');
      await fetchApplications();
    } catch (err) {
      console.error('Error updating status:', err);
      setError(err.response?.data?.message || 'Failed to update application status');
    }
  };

  const openModal = (application, action) => {
    setSelectedApplication(application);
    setModalAction(action);
    setAdminNotes(application.adminNotes || '');
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedApplication(null);
    setModalAction('');
    setAdminNotes('');
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-blue-100 text-blue-800',
      rejected: 'bg-red-100 text-red-800',
      active: 'bg-blue-100 text-blue-800',
      completed: 'bg-gray-100 text-gray-800',
      cancelled: 'bg-red-100 text-red-800'
    };
    return (
      <span className={`px-2 py-1 text-xs font-semibold rounded ${badges[status] || 'bg-gray-100 text-gray-800'}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const filterApplications = (applications) => {
    if (statusFilter === 'all') return applications;
    return applications.filter(app => app.status === statusFilter);
  };

  const renderBazaarApplication = (application) => (
    <div key={application._id} className="bg-white border rounded-lg p-6 shadow-sm">
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-800 mb-2">
            {application.bazaar.title}
          </h3>
          <div className="flex items-center space-x-4 text-sm text-gray-600 mb-2">
            <span>📍 {application.bazaar.location}</span>
            <span>📅 {formatDate(application.bazaar.startDate)}</span>
            <span>🏪 {application.boothSize} booth</span>
          </div>
          <div className="text-sm text-gray-500">
            <p><strong>Vendor:</strong> {application.vendor.firstName} {application.vendor.lastName}</p>
            <p><strong>Email:</strong> {application.vendor.email}</p>
            {application.vendor.companyName && (
              <p><strong>Company:</strong> {application.vendor.companyName}</p>
            )}
          </div>
        </div>
        <div className="flex items-center space-x-2">
          {getStatusBadge(application.status)}
        </div>
      </div>

      <div className="mb-4">
        <h4 className="text-sm font-medium text-gray-700 mb-2">Attending Individuals ({application.attendingIndividuals.length}):</h4>
        <div className="space-y-1">
          {application.attendingIndividuals.map((individual, index) => (
            <div key={index} className="text-sm text-gray-600">
              {individual.name} ({individual.email})
            </div>
          ))}
        </div>
      </div>

      {application.notes && (
        <div className="mb-4">
          <h4 className="text-sm font-medium text-gray-700 mb-1">Vendor Notes:</h4>
          <p className="text-sm text-gray-600 bg-gray-50 p-2 rounded">{application.notes}</p>
        </div>
      )}

      {application.adminNotes && (
        <div className="mb-4">
          <h4 className="text-sm font-medium text-gray-700 mb-1">Admin Notes:</h4>
          <p className="text-sm text-gray-600 bg-blue-50 p-2 rounded">{application.adminNotes}</p>
        </div>
      )}

      <div className="flex justify-between items-center pt-4 border-t border-gray-200">
        <div className="text-sm text-gray-500">
          Applied: {formatDate(application.appliedAt)}
          {application.reviewedAt && (
            <span> • Reviewed: {formatDate(application.reviewedAt)}</span>
          )}
        </div>
        <div className="flex space-x-2">
          {application.status === 'pending' && (
            <>
              <button
                onClick={() => openModal(application, 'approve')}
                className="px-4 py-2 text-sm font-medium bg-[#0b1224] text-white rounded-md hover:bg-[#151b30] focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
              >
                ✓ Approve
              </button>
              <button
                onClick={() => openModal(application, 'reject')}
                className="px-4 py-2 text-sm font-medium bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors"
              >
                ✗ Reject
              </button>
            </>
          )}
          <button
            onClick={() => openModal(application, 'view')}
            className="px-3 py-2 text-sm font-medium bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors"
          >
            👁️ View Details
          </button>
        </div>
      </div>
    </div>
  );

  const renderBoothApplication = (application) => (
    <div key={application._id} className="bg-white border rounded-lg p-6 shadow-sm">
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-800 mb-2">
            Campus Booth Application
          </h3>
          <div className="flex items-center space-x-4 text-sm text-gray-600 mb-2">
            <span>📍 {application.location.zone}</span>
            <span>📏 {application.boothSize} booth</span>
            <span>⏱️ {application.duration} week{application.duration > 1 ? 's' : ''}</span>
          </div>
          <div className="text-sm text-gray-500">
            <p><strong>Vendor:</strong> {application.vendor.firstName} {application.vendor.lastName}</p>
            <p><strong>Email:</strong> {application.vendor.email}</p>
            {application.vendor.companyName && (
              <p><strong>Company:</strong> {application.vendor.companyName}</p>
            )}
            <p><strong>Location:</strong> Zone {application.location.zone} at ({application.location.coordinates.x}, {application.location.coordinates.y})</p>
            {application.setupDate && (
              <p><strong>Setup Date:</strong> {formatDate(application.setupDate)}</p>
            )}
          </div>
        </div>
        <div className="flex items-center space-x-2">
          {getStatusBadge(application.status)}
        </div>
      </div>

      <div className="mb-4">
        <h4 className="text-sm font-medium text-gray-700 mb-2">Attending Individuals ({application.attendingIndividuals.length}):</h4>
        <div className="space-y-1">
          {application.attendingIndividuals.map((individual, index) => (
            <div key={index} className="text-sm text-gray-600">
              {individual.name} ({individual.email})
            </div>
          ))}
        </div>
      </div>

      {application.notes && (
        <div className="mb-4">
          <h4 className="text-sm font-medium text-gray-700 mb-1">Vendor Notes:</h4>
          <p className="text-sm text-gray-600 bg-gray-50 p-2 rounded">{application.notes}</p>
        </div>
      )}

      {application.adminNotes && (
        <div className="mb-4">
          <h4 className="text-sm font-medium text-gray-700 mb-1">Admin Notes:</h4>
          <p className="text-sm text-gray-600 bg-blue-50 p-2 rounded">{application.adminNotes}</p>
        </div>
      )}

      <div className="flex justify-between items-center pt-4 border-t border-gray-200">
        <div className="text-sm text-gray-500">
          Applied: {formatDate(application.appliedAt)}
          {application.reviewedAt && (
            <span> • Reviewed: {formatDate(application.reviewedAt)}</span>
          )}
        </div>
        <div className="flex space-x-2">
          {application.status === 'pending' && (
            <>
              <button
                onClick={() => openModal(application, 'approve')}
                className="px-4 py-2 text-sm font-medium bg-[#0b1224] text-white rounded-md hover:bg-[#151b30] focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
              >
                ✓ Approve
              </button>
              <button
                onClick={() => openModal(application, 'reject')}
                className="px-4 py-2 text-sm font-medium bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors"
              >
                ✗ Reject
              </button>
            </>
          )}
          <button
            onClick={() => openModal(application, 'view')}
            className="px-3 py-2 text-sm font-medium bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors"
          >
            👁️ View Details
          </button>
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex justify-center items-center min-h-64">
          <div className="text-lg">Loading vendor requests...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Vendor Participation Requests</h1>
        <div className="text-sm text-gray-600">
          Manage vendor applications for bazaars and campus booths
        </div>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4 flex items-center justify-between">
          <span>{error}</span>
          <button
            onClick={() => setError('')}
            className="text-red-500 hover:text-red-700 ml-2"
          >
            ✕
          </button>
        </div>
      )}

      {success && (
        <div className="bg-blue-100 border border-blue-400 text-blue-700 px-4 py-3 rounded mb-4 flex items-center justify-between">
          <span>{success}</span>
          <button
            onClick={() => setSuccess('')}
            className="text-blue-500 hover:text-blue-700 ml-2"
          >
            ✕
          </button>
        </div>
      )}

      {/* Tab Navigation and Filters */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg w-fit">
          <button
            onClick={() => setActiveTab('bazaar')}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${activeTab === 'bazaar'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
              }`}
          >
            Bazaar Applications ({bazaarApplications.length})
          </button>
          <button
            onClick={() => setActiveTab('booth')}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${activeTab === 'booth'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
              }`}
          >
            Booth Applications ({boothApplications.length})
          </button>
        </div>

        <div className="flex items-center space-x-2">
          <label className="text-sm font-medium text-gray-700">Filter by status:</label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border border-gray-300 rounded-md px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Applications List */}
      {activeTab === 'bazaar' ? (
        (() => {
          const filteredApplications = filterApplications(bazaarApplications);
          return filteredApplications.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-gray-500 text-lg mb-4">
                {statusFilter === 'all'
                  ? 'No bazaar applications found'
                  : `No ${statusFilter} bazaar applications found`}
              </div>
              <p className="text-gray-400">
                {statusFilter === 'all'
                  ? 'Vendor applications will appear here once they are submitted'
                  : 'Try changing the status filter to see more applications'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredApplications.map(renderBazaarApplication)}
            </div>
          );
        })()
      ) : (
        (() => {
          const filteredApplications = filterApplications(boothApplications);
          return filteredApplications.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-gray-500 text-lg mb-4">
                {statusFilter === 'all'
                  ? 'No booth applications found'
                  : `No ${statusFilter} booth applications found`}
              </div>
              <p className="text-gray-400">
                {statusFilter === 'all'
                  ? 'Vendor applications will appear here once they are submitted'
                  : 'Try changing the status filter to see more applications'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredApplications.map(renderBoothApplication)}
            </div>
          );
        })()
      )}

      {/* Modal */}
      {showModal && selectedApplication && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-lg w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold text-gray-900">
                {modalAction === 'view' ? '📋 Application Details' :
                  modalAction === 'approve' ? '✅ Approve Application' : '❌ Reject Application'}
              </h3>
              <button
                onClick={closeModal}
                className="text-gray-400 hover:text-gray-600 text-xl"
              >
                ✕
              </button>
            </div>

            {/* Application Summary */}
            <div className="mb-6 p-4 bg-gray-50 rounded-lg">
              <h4 className="font-medium text-gray-900 mb-2">Application Summary</h4>
              <div className="text-sm text-gray-600 space-y-1">
                <p><strong>Vendor:</strong> {selectedApplication.vendor.firstName} {selectedApplication.vendor.lastName}</p>
                <p><strong>Email:</strong> {selectedApplication.vendor.email}</p>
                {selectedApplication.vendor.companyName && (
                  <p><strong>Company:</strong> {selectedApplication.vendor.companyName}</p>
                )}
                <p><strong>Applied:</strong> {formatDate(selectedApplication.appliedAt)}</p>
                <p><strong>Status:</strong> {getStatusBadge(selectedApplication.status)}</p>
              </div>
            </div>

            {modalAction !== 'view' && (
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Admin Notes (Optional)
                </label>
                <textarea
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows="4"
                  placeholder="Add notes for the vendor (e.g., reason for approval/rejection, special instructions, etc.)..."
                />
                <p className="text-xs text-gray-500 mt-1">
                  These notes will be visible to the vendor
                </p>
              </div>
            )}

            <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
              <button
                onClick={closeModal}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors"
              >
                Cancel
              </button>
              {modalAction !== 'view' && (
                <button
                  onClick={() => handleStatusUpdate(selectedApplication._id, modalAction === 'approve' ? 'approved' : 'rejected')}
                  className={`px-6 py-2 text-sm font-medium text-white rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 transition-colors ${modalAction === 'approve'
                      ? 'bg-[#0b1224] hover:bg-[#151b30] focus:ring-blue-500'
                      : 'bg-red-600 hover:bg-red-700 focus:ring-red-500'
                    }`}
                >
                  {modalAction === 'approve' ? '✓ Approve Application' : '✗ Reject Application'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}