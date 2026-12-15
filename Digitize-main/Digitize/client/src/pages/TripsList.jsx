import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import BackButton from "../components/BackButton.jsx";

const TripsList = () => {
  const [trips, setTrips] = useState([]);

  useEffect(() => {
    fetchTrips();
  }, []);

  async function fetchTrips() {
    try {
      const res = await api.get("/public/trips");
      setTrips(res.data || []);
    } catch (err) {
      console.error(err);
    }
  }

  const handleDelete = async (tripId, tripTitle) => {
    if (!window.confirm(`Are you sure you want to delete "${tripTitle}"? This action cannot be undone.`)) {
      return;
    }

    try {
      await api.delete(`/trips/${tripId}`);
      setTrips(trips.filter(t => t._id !== tripId));
    } catch (err) {
      console.error("Delete trip error:", err);
      const errorMessage = err.response?.data?.message || "Failed to delete trip";
      alert(errorMessage);
    }
  };

  return (
    <div className="p-6">
      <BackButton className="mb-4" />
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">Trips</h2>
        <Link to="/events-office/create-trip" className="btn btn-primary">
          + Create Trip
        </Link>
      </div>

      {trips.length === 0 ? (
        <p>No trips found.</p>
      ) : (
        <ul className="space-y-3">
          {trips.map((t) => (
            <li key={t._id} className="p-4 border rounded-md flex justify-between items-start">
              <div>
                <h3 className="font-semibold">{t.title}</h3>
                <p className="text-sm text-gray-500">{t.location}</p>
                <p className="text-sm text-gray-500">Price: ${t.price} | Capacity: {t.capacity}</p>
                {t.professorName && <p className="text-sm text-gray-500">👨‍🏫 Professor: {t.professorName}</p>}
                {t.participatingProfessors && t.participatingProfessors.length > 0 && (
                  <p className="text-sm text-gray-500">👨‍🏫 Professors: {t.participatingProfessors.join(', ')}</p>
                )}
                <p className="text-xs text-gray-500 mt-1">
                  {new Date(t.startDate).toLocaleString()} → {new Date(t.endDate).toLocaleString()}
                </p>
                <p className="text-xs text-red-600 font-medium mt-1">
                  Register by: {new Date(t.registrationDeadline).toLocaleString()}
                </p>
              </div>
              <div className="flex space-x-2">
                <Link to={`/events-office/edit-trip/${t._id}`} className="btn btn-sm btn-outline">
                  Edit
                </Link>
                <button
                  onClick={() => handleDelete(t._id, t.title)}
                  className="btn btn-sm bg-red-100 text-red-700 hover:bg-red-200"
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

// --- THIS LINE WAS MISSING ---
export default TripsList;   