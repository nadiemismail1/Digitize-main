import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../lib/api.js";
import { useAuth } from "../hooks/useAuth.js";
import BackButton from "../components/BackButton.jsx";

export default function BazaarsList() {
  const [bazaars, setBazaars] = useState([]);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchBazaars();
  }, []);

  async function fetchBazaars() {
    try {
      // FINAL FIX: Reverting to the simplest public path, assuming 
      // the backend has the definitive path /api/public/bazaars mounted.
      const res = await api.get("/public/bazaars");
      setBazaars(res.data || []);
    } catch (err) {
      console.error(err);
    }
  }

  const canApplyForBazaar = (bazaar) => {
    if (!user || user.role !== 'vendor') return false;
    const deadline = new Date(bazaar.registrationDeadline);
    return new Date() <= deadline;
  };

  const getBazaarStatus = (bazaar) => {
    const now = new Date();
    const deadline = new Date(bazaar.registrationDeadline);
    const startDate = new Date(bazaar.startDate);
    const endDate = new Date(bazaar.endDate);

    if (now > endDate) {
      return { text: 'Event Ended', color: 'text-gray-500', bgColor: 'bg-gray-100' };
    } else if (now >= startDate && now <= endDate) {
      return { text: 'Event In Progress', color: 'text-green-600', bgColor: 'bg-green-100' };
    } else if (now > deadline) {
      return { text: 'Registration Closed', color: 'text-red-600', bgColor: 'bg-red-100' };
    } else {
      return { text: 'Applications Open', color: 'text-blue-600', bgColor: 'bg-blue-100' };
    }
  };

  const isEventOfficeOrAdmin = () => {
    return user && ['eventOffice', 'admin'].includes(user.role);
  };

  const canEditBazaar = (bazaar) => {
    if (!isEventOfficeOrAdmin()) return false;
    const now = new Date();
    const startDate = new Date(bazaar.startDate);
    return now < startDate; // Can only edit if bazaar hasn't started yet
  };

  const handleDelete = async (bazaarId, bazaarTitle) => {
    if (!window.confirm(`Are you sure you want to delete "${bazaarTitle}"? This action cannot be undone.`)) {
      return;
    }

    try {
      await api.delete(`/bazaars/${bazaarId}`);
      setBazaars(bazaars.filter(b => b._id !== bazaarId));
    } catch (err) {
      console.error("Delete bazaar error:", err);
      const errorMessage = err.response?.data?.message || "Failed to delete bazaar";
      alert(errorMessage);
    }
  };

  // ... (rest of the component remains the same)
  // ...

  return (
    <div className="p-6">
      {/* Back Button */}
      <BackButton className="mb-4" />

      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">Browse Bazaars</h2>
        <div className="flex space-x-3">
          {user?.role === 'vendor' && (
            <Link to="/dashboard/vendor" className="btn btn-secondary">
              Dashboard
            </Link>
          )}
          {isEventOfficeOrAdmin() && (
            <Link to="/events-office/create-bazaar" className="btn btn-primary">
              + Create Bazaar
            </Link>
          )}
        </div>
      </div>

      {bazaars.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-500 text-lg mb-4">No bazaars found</div>
          <p className="text-gray-400">Check back later for upcoming bazaars.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {bazaars.map((bazaar) => (
            <div key={bazaar._id} className="bg-white border rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow">
              <div className="mb-4">
                <h3 className="text-lg font-semibold text-gray-800 mb-2">{bazaar.title}</h3>
                <p className="text-sm text-gray-600 mb-2">{bazaar.location}</p>
                <p className="text-sm text-gray-500">
                  {new Date(bazaar.startDate).toLocaleDateString()} - {new Date(bazaar.endDate).toLocaleDateString()}
                </p>
                {bazaar.professorName && <p className="text-sm text-gray-500">👨‍🏫 Professor: {bazaar.professorName}</p>}
                {bazaar.participatingProfessors && bazaar.participatingProfessors.length > 0 && (
                  <p className="text-sm text-gray-500">👨‍🏫 Professors: {bazaar.participatingProfessors.join(', ')}</p>
                )}
                {bazaar.description && (
                  <p className="text-sm text-gray-600 mt-2 line-clamp-2">{bazaar.description}</p>
                )}
              </div>

              <div className="flex justify-between items-center pt-4 border-t">
                <div className={`text-xs px-2 py-1 rounded-full ${getBazaarStatus(bazaar).color} ${getBazaarStatus(bazaar).bgColor}`}>
                  {getBazaarStatus(bazaar).text}
                </div>
                <div className="flex space-x-2">
                  {canEditBazaar(bazaar) ? (
                    <Link
                      to={`/events-office/edit-bazaar/${bazaar._id}`}
                      className="px-3 py-1 text-sm text-[#0b1224] hover:text-[#151b30] border border-gray-300 rounded hover:bg-gray-50"
                    >
                      Edit
                    </Link>
                  ) : isEventOfficeOrAdmin() && (
                    <span className="px-3 py-1 text-sm text-gray-400 border border-gray-300 rounded bg-gray-100">
                      Cannot Edit (Started)
                    </span>
                  )}
                  {isEventOfficeOrAdmin() && (
                    <button
                      onClick={() => handleDelete(bazaar._id, bazaar.title)}
                      className="px-3 py-1 text-sm text-red-600 hover:text-red-800 border border-red-300 rounded hover:bg-red-50"
                    >
                      Delete
                    </button>
                  )}
                  {canApplyForBazaar(bazaar) && (
                    <Link
                      to={`/bazaar-application/${bazaar._id}`}
                      className="px-3 py-1 text-sm text-white bg-[#0b1224] hover:bg-[#151b30] rounded"
                    >
                      Apply Now
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
