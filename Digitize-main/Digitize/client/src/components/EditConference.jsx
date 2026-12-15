import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../api.js";

export default function EditConference() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [form, setForm] = useState({
    name: "",
    location: "GUC Cairo",
    startDate: "",
    startTime: "",
    endDate: "",
    endTime: "",
    shortDescription: "",
    fullAgenda: "",
    conferenceWebsite: "",
    requiredBudget: "",
    fundingSource: "GUC",
    extraResources: "",
    capacity: "",
    registrationDeadlineDate: "",
    registrationDeadlineTime: ""
  });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchConference();
  }, [id]);

  const fetchConference = async () => {
    try {
      const res = await api.get(`/conferences/${id}`);
      const conference = res.data;
      
      // Format dates for input fields
      const startDate = new Date(conference.startDate);
      const endDate = new Date(conference.endDate);
      const registrationDeadline = new Date(conference.registrationDeadline);
      
      setForm({
        name: conference.title || "",
        location: conference.location || "GUC Cairo",
        startDate: startDate.toISOString().split('T')[0],
        startTime: startDate.toTimeString().slice(0, 5),
        endDate: endDate.toISOString().split('T')[0],
        endTime: endDate.toTimeString().slice(0, 5),
        shortDescription: conference.shortDescription || "",
        fullAgenda: conference.fullAgenda || "",
        conferenceWebsite: conference.conferenceWebsite || "",
        requiredBudget: conference.requiredBudget || "",
        fundingSource: conference.fundingSource || "GUC",
        extraResources: conference.extraResources || "",
        capacity: conference.capacity || "",
        registrationDeadlineDate: registrationDeadline.toISOString().split('T')[0],
        registrationDeadlineTime: registrationDeadline.toTimeString().slice(0, 5)
      });
      setLoading(false);
    } catch (err) {
      console.error("Fetch conference error:", err);
      setError("Failed to load conference details");
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    // Validation
    const startDateTime = new Date(`${form.startDate}T${form.startTime}`);
    const endDateTime = new Date(`${form.endDate}T${form.endTime}`);
    const registrationDeadline = new Date(`${form.registrationDeadlineDate}T${form.registrationDeadlineTime}`);

    if (endDateTime <= startDateTime) {
      return setError("End date must be after the start date.");
    }
    if (registrationDeadline >= startDateTime) {
      return setError("Registration deadline must be before the start date.");
    }
    if (startDateTime < new Date()) {
      return setError("Start date cannot be in the past.");
    }
    if (registrationDeadline < new Date()) {
      return setError("Registration deadline cannot be in the past.");
    }
    if (Number(form.requiredBudget) < 0) {
      return setError("Budget cannot be negative.");
    }
    if (Number(form.capacity) <= 0) {
      return setError("Capacity must be a positive number.");
    }

    // Validate website URL
    try {
      new URL(form.conferenceWebsite);
    } catch {
      return setError("Please enter a valid website URL.");
    }

    try {
      await api.put(`/conferences/${id}`, {
        name: form.name,
        location: form.location,
        startDate: form.startDate,
        endDate: form.endDate,
        startTime: form.startTime,
        endTime: form.endTime,
        shortDescription: form.shortDescription,
        fullAgenda: form.fullAgenda,
        conferenceWebsite: form.conferenceWebsite,
        requiredBudget: Number(form.requiredBudget),
        fundingSource: form.fundingSource,
        extraResources: form.extraResources,
        capacity: Number(form.capacity),
        registrationDeadline: registrationDeadline
      });

      setMessage("✅ Conference updated successfully!");
      setTimeout(() => {
        // Navigate based on user role
        const userRole = JSON.parse(localStorage.getItem('user'))?.role;
        if (userRole === 'professor') {
          navigate("/dashboard/professor/conferences");
        } else if (userRole === 'eventOffice') {
          navigate("/events-office/conferences");
        } else {
          navigate("/events-office/conferences");
        }
      }, 1500);
    } catch (err) {
      console.error("Update Conference error:", err.response?.data || err.message);
      setError(err.response?.data?.message || err.message || "Failed to update conference");
    }
  };

  if (loading) {
    return <div className="p-6">Loading conference details...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-xl shadow-md">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Edit Conference</h1>
      
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}
      
      {message && (
        <div className="bg-blue-100 border border-blue-400 text-blue-700 px-4 py-3 rounded mb-4">
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <div className="bg-gray-50 p-6 rounded-lg">
          <h2 className="text-xl font-semibold mb-4 text-gray-700">Basic Information</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Conference Name *
              </label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter conference name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Location *
              </label>
              <select
                name="location"
                value={form.location}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="GUC Cairo">GUC Cairo</option>
                <option value="GUC Berlin">GUC Berlin</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Start Date *
              </label>
              <input
                type="date"
                name="startDate"
                value={form.startDate}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Start Time *
              </label>
              <input
                type="time"
                name="startTime"
                value={form.startTime}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                End Date *
              </label>
              <input
                type="date"
                name="endDate"
                value={form.endDate}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                End Time *
              </label>
              <input
                type="time"
                name="endTime"
                value={form.endTime}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Registration Deadline Date *
              </label>
              <input
                type="date"
                name="registrationDeadlineDate"
                value={form.registrationDeadlineDate}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Registration Deadline Time *
              </label>
              <input
                type="time"
                name="registrationDeadlineTime"
                value={form.registrationDeadlineTime}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Capacity *
            </label>
            <input
              type="number"
              name="capacity"
              value={form.capacity}
              onChange={handleChange}
              required
              min="1"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter maximum number of participants"
            />
          </div>
        </div>

        {/* Conference Details */}
        <div className="bg-gray-50 p-6 rounded-lg">
          <h2 className="text-xl font-semibold mb-4 text-gray-700">Conference Details</h2>
          
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Short Description *
            </label>
            <textarea
              name="shortDescription"
              value={form.shortDescription}
              onChange={handleChange}
              required
              maxLength="500"
              rows="3"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Brief description of the conference (max 500 characters)"
            />
            <p className="text-sm text-gray-500 mt-1">{form.shortDescription.length}/500 characters</p>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Full Agenda *
            </label>
            <textarea
              name="fullAgenda"
              value={form.fullAgenda}
              onChange={handleChange}
              required
              maxLength="2000"
              rows="6"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Detailed agenda and schedule (max 2000 characters)"
            />
            <p className="text-sm text-gray-500 mt-1">{form.fullAgenda.length}/2000 characters</p>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Conference Website *
            </label>
            <input
              type="url"
              name="conferenceWebsite"
              value={form.conferenceWebsite}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="https://conference-website.com"
            />
            <p className="text-sm text-gray-500 mt-1">The conference website should contain all detailed information</p>
          </div>
        </div>

        {/* Budget and Resources */}
        <div className="bg-gray-50 p-6 rounded-lg">
          <h2 className="text-xl font-semibold mb-4 text-gray-700">Budget and Resources</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Required Budget *
              </label>
              <input
                type="number"
                name="requiredBudget"
                value={form.requiredBudget}
                onChange={handleChange}
                required
                min="0"
                step="0.01"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter budget amount"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Source of Funding *
              </label>
              <select
                name="fundingSource"
                value={form.fundingSource}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="GUC">GUC</option>
                <option value="External">External</option>
              </select>
            </div>
          </div>

          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Extra Required Resources
            </label>
            <textarea
              name="extraResources"
              value={form.extraResources}
              onChange={handleChange}
              maxLength="1000"
              rows="4"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="List any additional resources needed (max 1000 characters)"
            />
            <p className="text-sm text-gray-500 mt-1">{form.extraResources.length}/1000 characters</p>
          </div>
        </div>

        {/* Submit Buttons */}
        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={() => {
              const userRole = JSON.parse(localStorage.getItem('user'))?.role;
              if (userRole === 'professor') {
                navigate("/dashboard/professor/conferences");
              } else if (userRole === 'eventOffice') {
                navigate("/events-office/conferences");
              } else {
                navigate("/events-office/conferences");
              }
            }}
            className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            Update Conference
          </button>
        </div>
      </form>
    </div>
  );
}
