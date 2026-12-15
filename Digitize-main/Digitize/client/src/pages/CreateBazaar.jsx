import { useState } from "react";
import { api } from "../api";
import { useNavigate } from "react-router-dom";

export default function CreateBazaar() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: "",
    description: "",
    location: "",
    startDate: "",
    startTime: "",
    endDate: "",
    endTime: "",
    registrationDeadlineDate: "",
    registrationDeadlineTime: "",
    allowedRoles: [],
    vendorFee: ''
  });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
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

    // --- ADDED VALIDATION ---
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
    // --- END OF VALIDATION ---

    try {
      // FIX: Updated API path to match the backend mount point /api/public/bazaars
      await api.post("/public/bazaars", {
        name: form.title,
        description: form.description,
        location: form.location,
        startDate: startDateTime,
        endDate: endDateTime,
        registrationDeadline,
        allowedRoles: form.allowedRoles,
        vendorFee: Number(form.vendorFee || 0)
      });

      setMessage("✅ Bazaar created successfully!");
      setTimeout(() => navigate("/events-office/bazaars"), 1500);
    } catch (err) {
      console.error("🟥 Create Bazaar error:", err.response?.data || err.message);
      setError(err.response?.data?.message || err.message || "Failed to create bazaar");
    }
  };

  // ... (rest of the component's return statement is the same)
  return (
    <div className="max-w-lg mx-auto p-6 bg-white rounded-xl shadow-md">
      <h2 className="text-2xl font-bold mb-4">Create New Bazaar</h2>
      <form onSubmit={handleSubmit} className="space-y-3">
        <input name="title" value={form.title} onChange={handleChange} placeholder="Bazaar Title" className="input input-bordered w-full" required />
        <textarea name="description" value={form.description} onChange={handleChange} placeholder="Description" className="textarea textarea-bordered w-full" required />
        <input name="location" value={form.location} onChange={handleChange} placeholder="Location" className="input input-bordered w-full" required />
        <input type="number" name="vendorFee" value={form.vendorFee} onChange={handleChange} placeholder="Vendor Fee (optional)" className="input input-bordered w-full" />

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-sm">Start Date & Time</label>
            <input type="date" name="startDate" value={form.startDate} onChange={handleChange} className="input input-bordered w-full" required />
            <input type="time" name="startTime" value={form.startTime} onChange={handleChange} className="input input-bordered w-full mt-1" required />
          </div>
          <div>
            <label className="text-sm">End Date & Time</label>
            <input type="date" name="endDate" value={form.endDate} onChange={handleChange} className="input input-bordered w-full" required />
            <input type="time" name="endTime" value={form.endTime} onChange={handleChange} className="input input-bordered w-full mt-1" required />
          </div>
        </div>
        <div>
          <label className="text-sm">Registration Deadline</label>
          <input type="date" name="registrationDeadlineDate" value={form.registrationDeadlineDate} onChange={handleChange} className="input input-bordered w-full" required />
          <input type="time" name="registrationDeadlineTime" value={form.registrationDeadlineTime} onChange={handleChange} className="input input-bordered w-full mt-1" required />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Allowed User Roles (optional)</label>
          <div className="grid grid-cols-2 gap-2">
            {['student','staff','ta','professor'].map(r => (
              <label key={r} className="inline-flex items-center gap-2">
                <input type="checkbox" checked={form.allowedRoles.includes(r)} onChange={() => toggleRole(r)} />
                <span className="capitalize text-sm">{r}</span>
              </label>
            ))}
          </div>
          <p className="text-xs text-gray-500 mt-1">If none selected, the bazaar is open to all roles.</p>
        </div>
        
        {error && <div className="text-red-600 text-sm bg-red-100 p-2 rounded">{error}</div>}
        {message && <div className="text-blue-600 text-sm bg-blue-100 p-2 rounded">{message}</div>}

        <button type="submit" className="btn btn-primary w-full">
          Create Bazaar
        </button>
      </form>
    </div>
  );
}
