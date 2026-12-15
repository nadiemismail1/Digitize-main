import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api.js';
import BackButton from '../components/BackButton.jsx';

export default function VendorDashboard() {
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [documents, setDocuments] = useState({ taxCard: null, logo: null });
  const [uploading, setUploading] = useState({ taxCard: false, logo: false });
  const [uploadError, setUploadError] = useState('');

  useEffect(() => {
    fetchStats();
    fetchDocuments();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await api.get('/vendor/stats');
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching vendor stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchDocuments = async () => {
    try {
      const response = await api.get('/vendor-documents/me');
      setDocuments({
        taxCard: response.data?.taxCard || null,
        logo: response.data?.logo || null,
      });
    } catch (error) {
      console.error('Error fetching vendor documents:', error);
    }
  };

  const handleFileUpload = async (e, type) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      setUploadError('');
      setUploading((prev) => ({ ...prev, [type]: true }));
      const formData = new FormData();
      const field = type === 'logo' ? 'profilePhoto' : 'taxDocument';
      formData.append(field, file);
      const endpoint = type === 'logo' ? '/vendor-documents/logo' : '/vendor-documents/tax-card';
      await api.post(endpoint, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      await fetchDocuments();
    } catch (error) {
      console.error('Upload error:', error);
      const message = error?.response?.data?.message || 'Failed to upload document.';
      setUploadError(message);
    } finally {
      setUploading((prev) => ({ ...prev, [type]: false }));
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-lg">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <BackButton className="mb-4" />
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Vendor Dashboard</h1>
        <p className="text-gray-600">
          Manage your bazaar and booth applications, view your participations, and track your requests.
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        {/* Total Participations */}
        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Participations</p>
              <p className="text-2xl font-semibold text-gray-900">
                {stats.totals?.totalParticipations || 0}
              </p>
            </div>
          </div>
        </div>

        {/* Bazaars */}
        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Bazaars</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.totals?.totalBazaars || 0}</p>
            </div>
          </div>
        </div>

        {/* Booths */}
        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Booths</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.totals?.totalBooths || 0}</p>
            </div>
          </div>
        </div>

        {/* Pending */}
        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Pending</p>
              <p className="text-2xl font-semibold text-gray-900">
                {(stats.bazaarStats?.pending || 0) + (stats.boothStats?.pending || 0)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Link
          to="/bazaars"
          className="card hover:shadow-md transition-shadow"
        >
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-semibold text-gray-800">Browse Bazaars</h3>
              <p className="text-sm text-gray-600">Find and apply to upcoming bazaars</p>
            </div>
          </div>
        </Link>

        <Link
          to="/vendor-booth-application"
          className="card hover:shadow-md transition-shadow"
        >
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-semibold text-gray-800">Apply for Booth</h3>
              <p className="text-sm text-gray-600">Set up a permanent booth on campus</p>
            </div>
          </div>
        </Link>

        <Link
          to="/vendor/participations"
          className="card hover:shadow-md transition-shadow"
        >
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                />
              </svg>
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-semibold text-gray-800">My Participations</h3>
              <p className="text-sm text-gray-600">View accepted applications</p>
            </div>
          </div>
        </Link>

        <Link
          to="/vendor-requests"
          className="card hover:shadow-md transition-shadow"
        >
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-semibold text-gray-800">My Requests</h3>
              <p className="text-sm text-gray-600">Track pending applications</p>
            </div>
          </div>
        </Link>
        <Link
          to="/vendor/loyalty-program"
          className="card hover:shadow-md transition-shadow"
        >
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8c-1.657 0-3 1.343-3 3 0 2.25 3 5 3 5s3-2.75 3-5c0-1.657-1.343-3-3-3z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-semibold text-gray-800">Loyalty Program</h3>
              <p className="text-sm text-gray-600">Manage GUC loyalty perks</p>
            </div>
          </div>
        </Link>
      </div>

      {/* Quick Access */}
      <div className="card mb-8">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Quick Access</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 border rounded-lg">
            <h3 className="font-medium text-gray-800 mb-2">Bazaar Applications</h3>
            <p className="text-sm text-gray-600 mb-3">
              Apply to participate in upcoming bazaars with your products or services.
            </p>
            <Link to="/bazaars" className="text-[#0b1224] hover:text-[#151b30] text-sm font-medium">
              Browse Available Bazaars →
            </Link>
          </div>

          <div className="p-4 border rounded-lg">
            <h3 className="font-medium text-gray-800 mb-2">Campus Booth</h3>
            <p className="text-sm text-gray-600 mb-3">
              Set up a permanent booth on campus for extended periods (1-4 weeks).
            </p>
            <Link to="/vendor-booth-application" className="text-[#0b1224] hover:text-[#151b30] text-sm font-medium">
              Apply for Booth →
            </Link>
          </div>
        </div>
      </div>

      {/* Vendor Documents Section */}
      <div className="card">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Vendor Documents</h2>
        <p className="text-sm text-gray-600 mb-6">
          Upload your business tax card and logo. These help identify your brand in future applications.
        </p>
        {uploadError && (
          <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2">
            {uploadError}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Tax Card Upload */}
          <div className="border rounded-lg p-4 flex flex-col items-center justify-center text-center">
            <h3 className="font-medium text-gray-800 mb-2">Tax Card</h3>
            <p className="text-sm text-gray-600 mb-4">Upload a PDF or image of your tax card.</p>
            <label
              htmlFor="taxCardUpload"
              className="cursor-pointer btn btn-primary transition-colors"
            >
              {uploading.taxCard ? 'Uploading...' : 'Choose File'}
            </label>
            <input
              id="taxCardUpload"
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              className="hidden"
              onChange={(e) => handleFileUpload(e, 'taxCard')}
              disabled={uploading.taxCard}
            />
            {documents.taxCard && (
              <p className="mt-3 text-sm text-green-600 font-medium">
                ✅ {documents.taxCard.fileName}
              </p>
            )}
          </div>

          {/* Logo Upload */}
          <div className="border rounded-lg p-4 flex flex-col items-center justify-center text-center">
            <h3 className="font-medium text-gray-800 mb-2">Business Logo</h3>
            <p className="text-sm text-gray-600 mb-4">Upload a square image (PNG or JPG preferred).</p>
            <label
              htmlFor="logoUpload"
              className="cursor-pointer btn btn-primary transition-colors"
            >
              {uploading.logo ? 'Uploading...' : 'Choose Image'}
            </label>
            <input
              id="logoUpload"
              type="file"
              accept=".jpg,.jpeg,.png"
              className="hidden"
              onChange={(e) => handleFileUpload(e, 'logo')}
              disabled={uploading.logo}
            />
            {documents.logo && (
              <div className="mt-4 flex flex-col items-center">
                <img
                  src={documents.logo.url}
                  alt="Uploaded Logo"
                  className="w-24 h-24 object-cover rounded-full border mb-2"
                />
                <p className="text-sm text-green-600 font-medium">
                  ✅ {documents.logo.fileName}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
