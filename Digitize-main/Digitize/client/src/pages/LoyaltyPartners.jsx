import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllLoyaltyPartners } from '../lib/api.js';

export default function LoyaltyPartners() {
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    loadPartners();
  }, []);

  async function loadPartners() {
    try {
      setLoading(true);
      setError(null);
      const { data } = await getAllLoyaltyPartners();
      setPartners(data || []);
    } catch (err) {
      console.error('Failed to load loyalty partners', err);
      setError('Unable to load loyalty partners. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  const getVendorName = (vendor) => {
    if (vendor?.companyName) return vendor.companyName;
    if (vendor?.firstName || vendor?.lastName) {
      return `${vendor.firstName || ''} ${vendor.lastName || ''}`.trim();
    }
    return vendor?.email || 'Unknown Vendor';
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-lg">Loading loyalty partners...</div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Back Button */}
      <div className="mb-4">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center text-blue-600 hover:text-blue-800 text-sm font-medium"
        >
          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back
        </button>
      </div>

      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">GUC Loyalty Program Partners</h1>
        <p className="text-gray-600">View all vendors offering discounts through the GUC loyalty program</p>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
          {error}
        </div>
      )}

      {partners.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-500 text-lg mb-4">No active loyalty partners found</div>
          <p className="text-gray-400">Check back later for new partners joining the program.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {partners.map((partner) => (
            <div
              key={partner._id}
              className="bg-white border rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="mb-4">
                <h3 className="text-xl font-semibold text-gray-800 mb-2">
                  {getVendorName(partner.vendor)}
                </h3>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-2xl font-bold text-blue-600">
                    {partner.discountRate}%
                  </span>
                  <span className="text-sm text-gray-600">discount</span>
                </div>
              </div>

              <div className="space-y-3 mb-4">
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Promo Code
                  </label>
                  <div className="mt-1 p-2 bg-gray-50 border border-gray-200 rounded font-mono text-sm font-semibold text-gray-800">
                    {partner.promoCode}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Terms & Conditions
                  </label>
                  <p className="mt-1 text-sm text-gray-700 whitespace-pre-wrap">
                    {partner.termsAndConditions}
                  </p>
                </div>
              </div>

              {partner.activatedAt && (
                <div className="pt-3 border-t text-xs text-gray-500">
                  Active since {new Date(partner.activatedAt).toLocaleDateString()}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}


