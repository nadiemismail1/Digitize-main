import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../api.js";

const EditTrip = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchTrip() {
      try {
        // FIX: Updated API path for GET request to include /public
        const res = await api.get(`/public/trips/${id}`);
        if (res.data) {
          const t = res.data;
          const start = new Date(t.startDate);
          const end = new Date(t.endDate);
          const reg = new Date(t.registrationDeadline);

          setForm({
            title: t.title || "",
            description: t.description || "",
            location: t.location || "",
            price: t.price ?? 0,
            capacity: t.capacity ?? 0,
            startDate: start.toISOString().split("T")[0],
            startTime: start.toTimeString().slice(0, 5),
            endDate: end.toISOString().split("T")[0],
            endTime: end.toTimeString().slice(0, 5),
            registrationDeadlineDate: reg.toISOString().split("T")[0],
            registrationDeadlineTime: reg.toTimeString().slice(0, 5),
          });
        } else {
          setError("Trip not found");
        }
      } catch (err) {
        setError(err.response?.data?.message || "Error fetching trip");
      }
    }
    fetchTrip();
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

    // --- ADDED VALIDATION ---
    if (endDateTime <= startDateTime) return setError("End date must be after start date.");
    if (registrationDeadline >= startDateTime) return setError("Registration deadline must be before start date.");
    if (registrationDeadline < new Date()) return setError("Registration deadline cannot be in the past.");
    
    // NEW FIX: Add check to prevent setting start date in the past
    if (startDateTime < new Date()) return setError("Start date cannot be in the past.");
    
    if (Number(form.price) < 0) return setError("Price cannot be negative.");
    if (Number(form.capacity) <= 0) return setError("Capacity must be a positive number.");
    // --- END VALIDATION ---

    try {
      // FIX: Updated API path for PUT request to include /public
      await api.put(`/public/trips/${id}`, {
        name: form.title,
        description: form.description,
        location: form.location,
        price: Number(form.price),
        capacity: Number(form.capacity),
        startDate: startDateTime,
        endDate: endDateTime,
        registrationDeadline,
      });
      navigate("/events-office/trips");
    } catch (err) {
      setError(err.response?.data?.message || "Error updating trip");
    }
  };

  if (error) {
    return (
      <div className="p-4 text-red-600 flex flex-col items-center justify-center">
        <p className="text-lg mb-4">{error}</p>
        <button onClick={() => navigate(-1)} className="btn btn-primary">Go Back</button>
      </div>
    );
  }
  if (!form) return <div className="p-4">Loading...</div>;

  return (
    <div className="max-w-lg mx-auto p-6 bg-white rounded-xl shadow-md">
      <h2 className="text-2xl font-bold mb-4">Edit Trip</h2>
      <form onSubmit={handleSubmit} className="space-y-3">
         <input name="title" value={form.title} onChange={handleChange} placeholder="Trip Title" className="input input-bordered w-full" required />
        <textarea name="description" value={form.description} onChange={handleChange} placeholder="Description" className="textarea textarea-bordered w-full" required />
        <input name="location" value={form.location} onChange={handleChange} placeholder="Location" className="input input-bordered w-full" required />
        <div className="grid grid-cols-2 gap-2">
           <input type="number" name="price" value={form.price} onChange={handleChange} placeholder="Price" className="input input-bordered w-full" required />
           <input type="number" name="capacity" value={form.capacity} onChange={handleChange} placeholder="Capacity" className="input input-bordered w-full" required />
        </div>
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
        <button type="submit" className="btn btn-primary w-full">Save Changes</button>
      </form>
    </div>
  );
};

export default EditTrip;
