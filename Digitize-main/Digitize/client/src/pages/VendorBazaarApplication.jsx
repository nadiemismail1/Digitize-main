import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../lib/api.js';
import BackButton from '../components/BackButton.jsx';

export default function VendorBazaarApplication() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [bazaar, setBazaar] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    boothSize: '2x2',
    attendingIndividuals: [{ name: '', email: '', idFile: null }],
    notes: ''
  });

  useEffect(() => {
    fetchBazaar();
  }, [id]);

  const fetchBazaar = async () => {
    try {
      const response = await api.get(`/public/bazaars/${id}`);
      setBazaar(response.data);

      // Check if registration deadline has passed
      const deadline = new Date(response.data.registrationDeadline);
      if (new Date() > deadline) {
        alert('Registration deadline has passed for this bazaar');
        navigate('/bazaars');
        return;
      }
    } catch (error) {
      console.error('Error fetching bazaar:', error);
      alert('Error loading bazaar details');
      navigate('/bazaars');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleIndividualChange = (index, field, value) => {
    setFormData(prev => ({
      ...prev,
      attendingIndividuals: prev.attendingIndividuals.map((individual, i) =>
        i === index ? { ...individual, [field]: value } : individual
      )
    }));
  };

  const handleIdFileChange = (index, file) => {
    setFormData(prev => ({
      ...prev,
      attendingIndividuals: prev.attendingIndividuals.map((individual, i) =>
        i === index ? { ...individual, idFile: file } : individual
      )
    }));
  };

  const addIndividual = () => {
    if (formData.attendingIndividuals.length < 5) {
      setFormData(prev => ({
        ...prev,
        attendingIndividuals: [...prev.attendingIndividuals, { name: '', email: '', idFile: null }]
      }));
    }
  };

  const removeIndividual = (index) => {
    if (formData.attendingIndividuals.length > 1) {
      setFormData(prev => ({
        ...prev,
        attendingIndividuals: prev.attendingIndividuals.filter((_, i) => i !== index)
      }));
    }
  };

  const validateForm = () => {
    // Check if all individuals have name and email
    for (let individual of formData.attendingIndividuals) {
      if (!individual.name.trim() || !individual.email.trim()) {
        alert('All attending individuals must have both name and email');
        return false;
      }

      // Basic email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(individual.email)) {
        alert('Please enter valid email addresses for all individuals');
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setSubmitting(true);
    try {
      // Submit application first (without files)
      const applicationData = {
        boothSize: formData.boothSize,
        attendingIndividuals: formData.attendingIndividuals.map(ind => ({
          name: ind.name,
          email: ind.email
        })),
        notes: formData.notes
      };

      const response = await api.post(`/bazaar-applications/${id}/apply`, applicationData);
      const newApplicationId = response.data._id || response.data.id;

      // Upload ID documents for each individual that has a file
      const uploadPromises = formData.attendingIndividuals
        .map((individual, index) => {
          if (individual.idFile) {
            const uploadFormData = new FormData();
            uploadFormData.append('idDocument', individual.idFile);
            uploadFormData.append('individualIndex', index.toString());

            return api.post(
              `/bazaar-applications/application/${newApplicationId}/upload-id`,
              uploadFormData,
              {
                headers: { 'Content-Type': 'multipart/form-data' }
              }
            ).catch(err => {
              console.error(`Failed to upload ID for individual ${index + 1} (${individual.name}):`, err);
              return null;
            });
          }
          return Promise.resolve(null);
        })
        .filter(p => p !== null);

      if (uploadPromises.length > 0) {
        await Promise.all(uploadPromises);
      }

      alert('Application submitted successfully!');
      navigate('/dashboard/vendor');
    } catch (error) {
      console.error('Error submitting application:', error);
      alert(error.response?.data?.message || 'Error submitting application');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-lg">Loading bazaar details...</div>
      </div>
    );
  }

  if (!bazaar) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-lg text-red-600">Bazaar not found</div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Back Button */}
      <BackButton className="mb-4" />

      <div className="bg-white rounded-lg shadow-lg p-6">
        {/* Bazaar Details Header */}
        <div className="border-b pb-4 mb-6">
          <h1 className="text-2xl font-bold text-gray-800 mb-2">Apply to {bazaar.title}</h1>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
            <div>
              <strong>Date:</strong> {new Date(bazaar.startDate).toLocaleDateString()} - {new Date(bazaar.endDate).toLocaleDateString()}
            </div>
            <div>
              <strong>Location:</strong> {bazaar.location}
            </div>
            <div>
              <strong>Registration Deadline:</strong> {new Date(bazaar.registrationDeadline).toLocaleString()}
            </div>
            {bazaar.description && (
              <div className="md:col-span-2">
                <strong>Description:</strong> {bazaar.description}
              </div>
            )}
          </div>
        </div>

        {/* Application Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Booth Size Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Booth Size *
            </label>
            <div className="grid grid-cols-2 gap-4">
              <label className="flex items-center p-4 border rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="radio"
                  name="boothSize"
                  value="2x2"
                  checked={formData.boothSize === '2x2'}
                  onChange={handleInputChange}
                  className="mr-3"
                />
                <div>
                  <div className="font-medium">2x2 meters</div>
                  <div className="text-sm text-gray-500">Standard booth size</div>
                </div>
              </label>
              <label className="flex items-center p-4 border rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="radio"
                  name="boothSize"
                  value="4x4"
                  checked={formData.boothSize === '4x4'}
                  onChange={handleInputChange}
                  className="mr-3"
                />
                <div>
                  <div className="font-medium">4x4 meters</div>
                  <div className="text-sm text-gray-500">Large booth size</div>
                </div>
              </label>
            </div>
          </div>

          {/* Attending Individuals */}
          <div>
            <div className="flex justify-between items-center mb-3">
              <label className="block text-sm font-medium text-gray-700">
                Attending Individuals * (Max 5)
              </label>
              {formData.attendingIndividuals.length < 5 && (
                <button
                  type="button"
                  onClick={addIndividual}
                  className="text-sm text-[#0b1224] hover:text-[#151b30] font-medium"
                >
                  + Add Individual
                </button>
              )}
            </div>

            <div className="space-y-3">
              {formData.attendingIndividuals.map((individual, index) => (
                <div key={index} className="grid grid-cols-1 md:grid-cols-4 gap-3 p-3 border rounded-lg bg-gray-50">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      value={individual.name}
                      onChange={(e) => handleIndividualChange(index, 'name', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter full name"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      value={individual.email}
                      onChange={(e) => handleIndividualChange(index, 'email', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter email address"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      ID Document (PDF/Image)
                    </label>
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={(e) => handleIdFileChange(index, e.target.files[0] || null)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs"
                    />
                    {individual.idFile && (
                      <p className="text-xs text-green-600 mt-1 font-medium">
                        ✓ {individual.idFile.name}
                      </p>
                    )}
                    <p className="text-xs text-gray-500 mt-1">
                      Max 5MB
                    </p>
                  </div>
                  <div className="flex items-end">
                    {formData.attendingIndividuals.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeIndividual(index)}
                        className="w-full px-3 py-2 text-sm text-red-600 hover:text-red-800 border border-red-300 rounded-md hover:bg-red-50"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Additional Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Additional Notes (Optional)
            </label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleInputChange}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Any additional information you'd like to provide..."
            />
          </div>

          {/* Submit Button */}
          <div className="flex justify-end space-x-3 pt-4 border-t">
            <button
              type="button"
              onClick={() => navigate('/bazaars')}
              className="px-6 py-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 transition-colors"
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2 bg-[#0b1224] text-white rounded-md hover:bg-[#151b30] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? 'Submitting...' : 'Submit Application'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

