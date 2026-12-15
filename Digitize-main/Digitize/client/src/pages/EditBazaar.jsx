import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../lib/api.js";

export default function EditBazaar() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchBazaar() {
      try {
        // FIX CHECKED: This GET path is already correct: /public/bazaars/{id}
        const res = await api.get(`/public/bazaars/${id}`);
        if (res.data) {
          const b = res.data;
          const start = new Date(b.startDate);
          const end = new Date(b.endDate);
          const reg = new Date(b.registrationDeadline);

          setForm({
            title: b.title || "",
            description: b.description || "",
            location: b.location || "",
            startDate: start.toISOString().split("T")[0],
            startTime: start.toTimeString().slice(0, 5),
            endDate: end.toISOString().split("T")[0],
            endTime: end.toTimeString().slice(0, 5),
            registrationDeadlineDate: reg.toISOString().split("T")[0],
            registrationDeadlineTime: reg.toTimeString().slice(0, 5),
            vendorFee: b.vendorFee ?? ''
          });
        } else {
          setError("Bazaar not found");
        }
      } catch (err) {
        console.error(err);
        // This is where the "Cannot edit a bazaar that has already started." error would be caught.
        setError(err.response?.data?.message || "Error fetching bazaar details");
      }
    }

    fetchBazaar();
  }, [id]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const startDateTime = new Date(`${form.startDate}T${form.startTime}`);
    const endDateTime = new Date(`${form.endDate}T${form.endTime}`);
    const registrationDeadline = new Date(`${form.registrationDeadlineDate}T${form.registrationDeadlineTime}`);

    if (endDateTime <= startDateTime) {
      return setError("End date must be after the start date.");
    }
    if (registrationDeadline >= startDateTime) {
      return setError("Registration deadline must be before the start date.");
    }
    // FIX: Prevents editing the Start Date to the past
    if (startDateTime < new Date()) { 
      return setError("Start date cannot be in the past.");
    }
    // FIX: Prevents editing the Registration Deadline to the past
    if (registrationDeadline < new Date()) {
      return setError("Registration deadline cannot be in the past.");
    }

    try {
      // FIX: Updated API path for PUT request to include /public
      await api.put(`/public/bazaars/${id}`, {
        name: form.title,
        description: form.description,
        location: form.location,
        startDate: startDateTime,
        endDate: endDateTime,
        registrationDeadline,
        vendorFee: Number(form.vendorFee || 0)
      });

      navigate("/events-office/bazaars");
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Error updating bazaar");
    }
  };

  if (error) {
    return (
      <div className="p-4 text-red-600 flex flex-col items-center justify-center min-h-screen-nav"> {/* min-h-screen-nav needs to be defined in CSS for full height excluding nav */}
        <p className="text-lg mb-4">{error}</p>
        <button onClick={() => navigate(-1)} className="btn btn-primary">Go Back</button>
        </div>
    );
  }
  if (!form) return <div className="p-4">Loading...</div>;

  return (
    <div className="max-w-lg mx-auto p-6 bg-white rounded-xl shadow-md">
      <h2 className="text-2xl font-bold mb-4">Edit Bazaar</h2>
      <form onSubmit={handleSubmit} className="space-y-3">
        <input name="title" value={form.title} onChange={handleChange} placeholder="Bazaar Title" className="input input-bordered w-full" required />
        <textarea name="description" value={form.description} onChange={handleChange} placeholder="Description" className="textarea textarea-bordered w-full" required />
        <input name="location" value={form.location} onChange={handleChange} placeholder="Location" className="input input-bordered w-full" required />
        <input type="number" name="vendorFee" value={form.vendorFee} onChange={handleChange} placeholder="Vendor Fee (optional)" className="input input-bordered w-full" />

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-sm">Start Date</label>
            <input type="date" name="startDate" value={form.startDate} onChange={handleChange} className="input input-bordered w-full" required />
            <input type="time" name="startTime" value={form.startTime} onChange={handleChange} className="input input-bordered w-full mt-1" required />
          </div>
          <div>
            <label className="text-sm">End Date</label>
            <input type="date" name="endDate" value={form.endDate} onChange={handleChange} className="input input-bordered w-full" required />
            <input type="time" name="endTime" value={form.endTime} onChange={handleChange} className="input input-bordered w-full mt-1" required />
          </div>
        </div>

        <div>
          <label className="text-sm">Registration Deadline</label>
          <input type="date" name="registrationDeadlineDate" value={form.registrationDeadlineDate} onChange={handleChange} className="input input-bordered w-full" required />
          <input type="time" name="registrationDeadlineTime" value={form.registrationDeadlineTime} onChange={handleChange} className="input input-bordered w-full mt-1" required />
        </div>

        {error && <div className="text-red-600 text-sm bg-red-100 p-2 rounded">{error}</div>}

        <button type="submit" className="btn btn-primary w-full">
          Save Changes
        </button>
      </form>
    </div>
  );
}