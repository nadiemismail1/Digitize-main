import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api.js';
import PlatformMap from '../components/PlatformMap.jsx';
import BackButton from '../components/BackButton.jsx';

export default function VendorBoothApplication() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    boothSize: '2x2',
    duration: 1,
    setupDate: '',
    attendingIndividuals: [{ name: '', email: '', idFile: null }],
    notes: ''
  });
  const [selectedLocation, setSelectedLocation] = useState(null);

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

  const handleLocationSelect = (location) => {
    setSelectedLocation(location);
  };

  const validateForm = () => {
    // Check if location is selected
    if (!selectedLocation) {
      alert('Please select a booth location on the platform map');
      return false;
    }

    // Check if setup date is provided
    if (!formData.setupDate) {
      alert('Please select a setup date');
      return false;
    }

    // Check if setup date is in the future
    const setupDate = new Date(formData.setupDate);
    if (setupDate <= new Date()) {
      alert('Setup date must be in the future');
      return false;
    }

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
        duration: parseInt(formData.duration),
        setupDate: formData.setupDate,
        location: selectedLocation,
        attendingIndividuals: formData.attendingIndividuals.map(ind => ({
          name: ind.name,
          email: ind.email
        })),
        notes: formData.notes
      };

      const response = await api.post('/booth-applications/apply', applicationData);
      const newApplicationId = response.data._id || response.data.id;

      // Upload ID documents for each individual that has a file
      const uploadPromises = formData.attendingIndividuals
        .map((individual, index) => {
          if (individual.idFile) {
            const uploadFormData = new FormData();
            uploadFormData.append('idDocument', individual.idFile);
            uploadFormData.append('individualIndex', index.toString());

            return api.post(
              `/booth-applications/application/${newApplicationId}/upload-id`,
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

      alert('Booth application submitted successfully!');
      navigate('/dashboard/vendor');
    } catch (error) {
      console.error('Error submitting booth application:', error);
      alert(error.response?.data?.message || 'Error submitting booth application');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* Back Button */}
      <BackButton className="mb-4" />

      <div className="bg-white rounded-lg shadow-lg p-6">
        {/* Header */}
        <div className="border-b pb-4 mb-6">
          <h1 className="text-2xl font-bold text-gray-800 mb-2">Apply for Campus Booth</h1>
          <p className="text-gray-600">
            Apply for a booth in our campus locations: Platform, Garden in B Building, or Basketball Court Area.
            Select your preferred location, booth size, and duration for setup.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Platform Map Section */}
          <div>
            <h2 className="text-lg font-semibold mb-4">1. Select Booth Location</h2>
            <PlatformMap
              onLocationSelect={handleLocationSelect}
              selectedLocation={selectedLocation}
            />
          </div>

          {/* Booth Configuration Section */}
          <div>
            <h2 className="text-lg font-semibold mb-4">2. Booth Configuration</h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Booth Size */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Booth Size *
                </label>
                <div className="space-y-2">
                  <label className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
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
                  <label className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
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

              {/* Duration */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Duration (weeks) *
                </label>
                <select
                  name="duration"
                  value={formData.duration}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value={1}>1 week</option>
                  <option value={2}>2 weeks</option>
                  <option value={3}>3 weeks</option>
                  <option value={4}>4 weeks</option>
                </select>
                <p className="text-xs text-gray-500 mt-1">
                  Maximum duration: 4 weeks
                </p>
              </div>

              {/* Setup Date */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Setup Date *
                </label>
                <input
                  type="date"
                  name="setupDate"
                  value={formData.setupDate}
                  onChange={handleInputChange}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  When you want to start setting up
                </p>
              </div>
            </div>
          </div>

          {/* Attending Individuals Section */}
          <div>
            <h2 className="text-lg font-semibold mb-4">3. Attending Individuals</h2>

            <div className="flex justify-between items-center mb-3">
              <p className="text-sm text-gray-600">
                List all individuals who will be working at the booth (Max 5)
              </p>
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

          {/* Additional Notes Section */}
          <div>
            <h2 className="text-lg font-semibold mb-4">4. Additional Information</h2>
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
                placeholder="Any additional information about your booth setup, special requirements, or other details..."
              />
            </div>
          </div>

          {/* Summary Section */}
          {selectedLocation && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-semibold text-blue-800 mb-3">Application Summary</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <p><strong>Location:</strong> {selectedLocation.zone}</p>
                  <p><strong>Booth Size:</strong> {formData.boothSize} meters</p>
                </div>
                <div>
                  <p><strong>Duration:</strong> {formData.duration} week{formData.duration > 1 ? 's' : ''}</p>
                  <p><strong>Setup Date:</strong> {formData.setupDate ? new Date(formData.setupDate).toLocaleDateString() : 'Not selected'}</p>
                </div>
                <div className="md:col-span-2">
                  <p><strong>Attendees:</strong> {formData.attendingIndividuals.length} person{formData.attendingIndividuals.length > 1 ? 's' : ''}</p>
                </div>
              </div>
            </div>
          )}

          {/* Submit Button */}
          <div className="flex justify-end space-x-3 pt-4 border-t">
            <button
              type="button"
              onClick={() => navigate('/dashboard/vendor')}
              className="px-6 py-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 transition-colors"
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || !selectedLocation}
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

