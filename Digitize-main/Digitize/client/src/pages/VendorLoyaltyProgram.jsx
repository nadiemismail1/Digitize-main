import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { applyVendorLoyalty, cancelVendorLoyalty, getVendorLoyalty } from '../lib/api.js';
import BackButton from '../components/BackButton.jsx';

const initialFormState = {
  discountRate: '',
  promoCode: '',
  termsAndConditions: ''
};

export default function VendorLoyaltyProgram() {
  const [form, setForm] = useState(initialFormState);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [participation, setParticipation] = useState(null);
  const [alert, setAlert] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    loadParticipation();
  }, []);

  async function loadParticipation() {
    try {
      setLoading(true);
      const { data } = await getVendorLoyalty();
      if (data) {
        setParticipation(data);
        setForm({
          discountRate: data.discountRate ?? '',
          promoCode: data.promoCode ?? '',
          termsAndConditions: data.termsAndConditions ?? ''
        });
      } else {
        setParticipation(null);
        setForm(initialFormState);
      }
    } catch (err) {
      console.error('Failed to fetch loyalty info', err);
      setAlert({ type: 'error', text: 'Unable to load loyalty program details. Please try again.' });
    } finally {
      setLoading(false);
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setAlert(null);
    try {
      const payload = {
        discountRate: Number(form.discountRate),
        promoCode: form.promoCode.trim(),
        termsAndConditions: form.termsAndConditions.trim()
      };
      await applyVendorLoyalty(payload);
      setAlert({ type: 'success', text: 'Your loyalty application has been submitted for review.' });
      await loadParticipation();
    } catch (err) {
      console.error('Failed to apply for loyalty program', err);
      const message = err.response?.data?.message || 'Submission failed. Please review the form and try again.';
      setAlert({ type: 'error', text: message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelParticipation = async () => {
    const confirmed = window.confirm('Cancel your participation in the GUC Loyalty Program?');
    if (!confirmed) return;

    setSubmitting(true);
    setAlert(null);
    try {
      await cancelVendorLoyalty();
      setAlert({ type: 'success', text: 'Your loyalty participation was cancelled.' });
      await loadParticipation();
      setForm(initialFormState);
    } catch (err) {
      console.error('Failed to cancel loyalty participation', err);
      const message = err.response?.data?.message || 'Unable to cancel right now. Please try again.';
      setAlert({ type: 'error', text: message });
    } finally {
      setSubmitting(false);
    }
  };

  const canCancel = participation && ['pending', 'active'].includes(participation.status);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-lg">Loading loyalty program...</div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <BackButton className="mb-4" />

      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">GUC Loyalty Program</h1>
        <p className="text-gray-600">
          Offer exclusive perks to the GUC community by joining the loyalty program. Provide your promo details below.
        </p>
      </div>

      {alert && (
        <div className={`rounded-md border px-4 py-3 text-sm ${alert.type === 'success' ? 'border-green-200 bg-green-50 text-green-700' : 'border-red-200 bg-red-50 text-red-700'}`}>
          {alert.text}
        </div>
      )}

      {participation && (
        <div className="bg-white border rounded-lg shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Current Status</p>
              <p className="text-xl font-semibold capitalize text-gray-900">{participation.status}</p>
            </div>
            {canCancel && (
              <button
                onClick={handleCancelParticipation}
                disabled={submitting}
                className="px-4 py-2 bg-red-600 text-white rounded-md text-sm font-medium hover:bg-red-700 disabled:opacity-60"
              >
                {submitting ? 'Processing...' : 'Cancel Participation'}
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
            <div>
              <p className="font-medium text-gray-800">Discount Rate</p>
              <p>{participation.discountRate}%</p>
            </div>
            <div>
              <p className="font-medium text-gray-800">Promo Code</p>
              <p>{participation.promoCode}</p>
            </div>
            <div className="md:col-span-2">
              <p className="font-medium text-gray-800 mb-1">Terms &amp; Conditions</p>
              <p className="whitespace-pre-wrap">{participation.termsAndConditions}</p>
            </div>
          </div>
          {participation.appliedAt && (
            <p className="text-xs text-gray-500">
              Applied on {new Date(participation.appliedAt).toLocaleDateString()}
            </p>
          )}
        </div>
      )}

      <div className="bg-white border rounded-lg shadow-sm p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Apply / Update Details</h2>
        <form className="space-y-5" onSubmit={handleSubmit}>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Discount Rate (%)
            </label>
            <input
              type="number"
              name="discountRate"
              min="0"
              max="100"
              step="0.5"
              value={form.discountRate}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="e.g. 15"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Promo Code
            </label>
            <input
              type="text"
              name="promoCode"
              value={form.promoCode}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="e.g. GUC-LOYAL15"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Terms &amp; Conditions
            </label>
            <textarea
              name="termsAndConditions"
              value={form.termsAndConditions}
              onChange={handleChange}
              rows="5"
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Describe the rules of your offer, redemption details, exclusions, etc."
              required
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2 bg-[#0b1224] text-white rounded-md font-medium hover:bg-[#151b30] disabled:opacity-60"
            >
              {submitting ? 'Submitting...' : 'Submit Application'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
