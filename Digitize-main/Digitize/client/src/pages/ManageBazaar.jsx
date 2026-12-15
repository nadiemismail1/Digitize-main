import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../lib/api.js";

export default function ManageBazaar() {
  const navigate = useNavigate();
  const { id } = useParams(); // edit mode if id exists
  const [form, setForm] = useState({
    name: "",
    startDate: "",
    endDate: "",
    location: "",
    description: "",
    registrationDeadline: ""
  });

  useEffect(() => {
    if (id) {
      api.get(`/public/bazaars/${id}`).then((res) => {
        const data = res.data;
        setForm({
          name: data.name,
          startDate: new Date(data.startDate).toISOString().slice(0, 16),
          endDate: new Date(data.endDate).toISOString().slice(0, 16),
          location: data.location,
          description: data.description || "",
          registrationDeadline: new Date(data.registrationDeadline).toISOString().slice(0, 16),
        });
      });
    }
  }, [id]);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (id) {
        await api.put(`/public/bazaars/${id}`, form);
      } else {
        await api.post("/public/bazaars", form);
      }
      navigate("/bazaars");
    } catch (err) {
      alert(err.response?.data?.message || "Something went wrong");
    }
  };

  return (
    <div className="max-w-lg mx-auto p-6 bg-white shadow rounded-2xl space-y-4">
      <h1 className="text-2xl font-bold mb-4">
        {id ? "Edit Bazaar" : "Create Bazaar"}
      </h1>
      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          type="text"
          name="name"
          placeholder="Bazaar Name"
          value={form.name}
          onChange={handleChange}
          required
          className="border p-2 w-full rounded"
        />
        <input
          type="datetime-local"
          name="startDate"
          value={form.startDate}
          onChange={handleChange}
          required
          className="border p-2 w-full rounded"
        />
        <input
          type="datetime-local"
          name="endDate"
          value={form.endDate}
          onChange={handleChange}
          required
          className="border p-2 w-full rounded"
        />
        <input
          type="text"
          name="location"
          placeholder="Location"
          value={form.location}
          onChange={handleChange}
          required
          className="border p-2 w-full rounded"
        />
        <textarea
          name="description"
          placeholder="Description"
          value={form.description}
          onChange={handleChange}
          className="border p-2 w-full rounded"
        />
        <input
          type="datetime-local"
          name="registrationDeadline"
          value={form.registrationDeadline}
          onChange={handleChange}
          required
          className="border p-2 w-full rounded"
        />
        <button
          type="submit"
          className="bg-[#0b1224] text-white w-full p-2 rounded hover:bg-[#151b30]"
        >
          {id ? "Update Bazaar" : "Create Bazaar"}
        </button>
      </form>
    </div>
  );
}
