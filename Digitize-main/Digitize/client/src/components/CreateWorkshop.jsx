import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api.js";

export default function CreateWorkshop() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    location: "GUC Cairo",
    startDate: "",
    startTime: "",
    endDate: "",
    endTime: "",
    shortDescription: "",
    fullAgenda: "",
    facultyResponsible: "MET",
    participatingProfessors: [],
    requiredBudget: "",
    fundingSource: "GUC",
    extraResources: "",
    capacity: "",
    registrationDeadlineDate: "",
    registrationDeadlineTime: ""
    ,
    allowedRoles: []
  });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "participatingProfessors") {
      // Handle comma-separated list of professors
      const professors = value.split(',').map(p => p.trim()).filter(p => p);
      setForm({ ...form, [name]: professors });
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const toggleRole = (role) => {
    const set = new Set(form.allowedRoles || []);
    if (set.has(role)) set.delete(role);
    else set.add(role);
    setForm({ ...form, allowedRoles: Array.from(set) });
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

    try {
      await api.post("/workshops", {
        name: form.name,
        location: form.location,
        startDate: startDateTime,
        endDate: endDateTime,
        shortDescription: form.shortDescription,
        fullAgenda: form.fullAgenda,
        facultyResponsible: form.facultyResponsible,
        participatingProfessors: form.participatingProfessors,
        requiredBudget: Number(form.requiredBudget),
        fundingSource: form.fundingSource,
        extraResources: form.extraResources,
        capacity: Number(form.capacity),
        registrationDeadline: registrationDeadline
        ,allowedRoles: form.allowedRoles
      });

      setMessage("✅ Workshop created successfully!");
      setTimeout(() => navigate("/dashboard/professor/workshops"), 1500);
    } catch (err) {
      console.error("Create Workshop error:", err.response?.data || err.message);
      setError(err.response?.data?.message || err.message || "Failed to create workshop");
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-xl shadow-md">
      <h2 className="text-2xl font-bold mb-6">Create New Workshop</h2>
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Workshop Name *</label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Enter workshop name"
              className="input input-bordered w-full"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Location *</label>
            <select
              name="location"
              value={form.location}
              onChange={handleChange}
              className="input input-bordered w-full"
              required
            >
              <option value="GUC Cairo">GUC Cairo</option>
              <option value="GUC Berlin">GUC Berlin</option>
            </select>
          </div>
        </div>

        {/* Dates and Times */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Start Date & Time *</label>
            <input
              type="date"
              name="startDate"
              value={form.startDate}
              onChange={handleChange}
              className="input input-bordered w-full mb-2"
              required
            />
            <input
              type="time"
              name="startTime"
              value={form.startTime}
              onChange={handleChange}
              className="input input-bordered w-full"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">End Date & Time *</label>
            <input
              type="date"
              name="endDate"
              value={form.endDate}
              onChange={handleChange}
              className="input input-bordered w-full mb-2"
              required
            />
            <input
              type="time"
              name="endTime"
              value={form.endTime}
              onChange={handleChange}
              className="input input-bordered w-full"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Registration Deadline *</label>
          <input
            type="date"
            name="registrationDeadlineDate"
            value={form.registrationDeadlineDate}
            onChange={handleChange}
            className="input input-bordered w-full mb-2"
            required
          />
          <input
            type="time"
            name="registrationDeadlineTime"
            value={form.registrationDeadlineTime}
            onChange={handleChange}
            className="input input-bordered w-full"
            required
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Short Description *</label>
          <textarea
            name="shortDescription"
            value={form.shortDescription}
            onChange={handleChange}
            placeholder="Brief description of the workshop"
            className="textarea textarea-bordered w-full"
            rows="3"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Full Agenda *</label>
          <textarea
            name="fullAgenda"
            value={form.fullAgenda}
            onChange={handleChange}
            placeholder="Detailed agenda and schedule"
            className="textarea textarea-bordered w-full"
            rows="5"
            required
          />
        </div>

        {/* Faculty Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Faculty Responsible *</label>
            <select
              name="facultyResponsible"
              value={form.facultyResponsible}
              onChange={handleChange}
              className="input input-bordered w-full"
              required
            >
              <option value="MET">MET</option>
              <option value="IET">IET</option>
              <option value="BME">BME</option>
              <option value="CS">CS</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Participating Professors</label>
            <input
              name="participatingProfessors"
              value={form.participatingProfessors.join(', ')}
              onChange={handleChange}
              placeholder="Comma-separated list of professor names"
              className="input input-bordered w-full"
            />
          </div>
        </div>

        {/* Budget Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Required Budget (EGP) *</label>
            <input
              type="number"
              name="requiredBudget"
              value={form.requiredBudget}
              onChange={handleChange}
              placeholder="Enter budget amount"
              className="input input-bordered w-full"
              min="0"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Funding Source *</label>
            <select
              name="fundingSource"
              value={form.fundingSource}
              onChange={handleChange}
              className="input input-bordered w-full"
              required
            >
              <option value="GUC">GUC</option>
              <option value="External">External</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Extra Resources</label>
          <textarea
            name="extraResources"
            value={form.extraResources}
            onChange={handleChange}
            placeholder="Any additional resources or requirements"
            className="textarea textarea-bordered w-full"
            rows="3"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Capacity *</label>
          <input
            type="number"
            name="capacity"
            value={form.capacity}
            onChange={handleChange}
            placeholder="Maximum number of participants"
            className="input input-bordered w-full"
            min="1"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Allowed Roles (optional)</label>
          <div className="grid grid-cols-2 gap-2">
            {['student','staff','ta','professor'].map(r => (
              <label key={r} className="inline-flex items-center gap-2">
                <input type="checkbox" checked={form.allowedRoles.includes(r)} onChange={() => toggleRole(r)} />
                <span className="capitalize">{r}</span>
              </label>
            ))}
          </div>
          <p className="text-xs text-gray-500 mt-1">If none selected the workshop is open to all roles.</p>
        </div>

        {error && <div className="text-red-600 text-sm bg-red-100 p-2 rounded">{error}</div>}
        {message && <div className="text-blue-600 text-sm bg-blue-100 p-2 rounded">{message}</div>}

        <div className="flex gap-4">
          <button type="submit" className="btn btn-primary">
            Create Workshop
          </button>
          <button
            type="button"
            onClick={() => navigate("/dashboard/professor/workshops")}
            className="btn btn-outline"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
