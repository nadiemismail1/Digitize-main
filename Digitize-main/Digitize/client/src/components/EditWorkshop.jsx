import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../api.js";

export default function EditWorkshop() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function fetchWorkshop() {
      try {
        const res = await api.get(`/workshops/${id}`);
        // Handle both response formats: { workshop: data } or direct data
        const workshopData = res.data.workshop || res.data;
        
        if (workshopData) {
          const w = workshopData;
          const start = new Date(w.startDate);
          const end = new Date(w.endDate);
          const reg = new Date(w.registrationDeadline);

          setForm({
            name: w.name || "",
            location: w.location || "GUC Cairo",
            startDate: start.toISOString().split("T")[0],
            startTime: start.toTimeString().slice(0, 5),
            endDate: end.toISOString().split("T")[0],
            endTime: end.toTimeString().slice(0, 5),
            shortDescription: w.shortDescription || "",
            fullAgenda: w.fullAgenda || "",
            facultyResponsible: w.facultyResponsible || "MET",
            participatingProfessors: w.participatingProfessors || [],
            requiredBudget: w.requiredBudget || 0,
            fundingSource: w.fundingSource || "GUC",
            extraResources: w.extraResources || "",
            capacity: w.capacity || 1,
            registrationDeadlineDate: reg.toISOString().split("T")[0],
            registrationDeadlineTime: reg.toTimeString().slice(0, 5)
          });
        } else {
          setError("Workshop not found");
        }
      } catch (err) {
        console.error(err);
        setError(err.response?.data?.message || "Error fetching workshop details");
      }
    }

    fetchWorkshop();
  }, [id]);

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
      await api.put(`/workshops/${id}`, {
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
      });

      setMessage("✅ Workshop updated successfully!");
      setTimeout(() => navigate("/dashboard/professor/workshops"), 1500);
    } catch (err) {
      console.error("Edit Workshop error:", err.response?.data || err.message);
      setError(err.response?.data?.message || err.message || "Failed to update workshop");
    }
  };

  if (error && !form) {
    return (
      <div className="p-4 text-red-600 flex flex-col items-center justify-center min-h-screen">
        <p className="text-lg mb-4">{error}</p>
        <button onClick={() => navigate(-1)} className="btn btn-primary">Go Back</button>
      </div>
    );
  }

  if (!form) {
    return <div className="p-4">Loading...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-xl shadow-md">
      <h2 className="text-2xl font-bold mb-6">Edit Workshop</h2>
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

        {error && <div className="text-red-600 text-sm bg-red-100 p-2 rounded">{error}</div>}
        {message && <div className="text-blue-600 text-sm bg-blue-100 p-2 rounded">{message}</div>}

        <div className="flex gap-4">
          <button type="submit" className="btn btn-primary">
            Save Changes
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
