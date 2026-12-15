import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import BackButton from "../components/BackButton.jsx";

const WorkshopsList = () => {
  const [workshops, setWorkshops] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWorkshops();
  }, []);

  async function fetchWorkshops() {
    try {
      const res = await api.get("/workshops/my");
      setWorkshops(res.data || []);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  }

  const getStatusBadge = (status) => {
    const badges = {
      pending: "bg-yellow-100 text-yellow-800",
      approved: "bg-blue-100 text-blue-800",
      rejected: "bg-red-100 text-red-800"
    };
    return (
      <span className={`px-2 py-1 text-xs font-semibold rounded ${badges[status] || ''}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  if (loading) {
    return <div className="p-6">Loading workshops...</div>;
  }

  return (
    <div className="p-6">
      <BackButton className="mb-4" />
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">My Workshops</h2>
        <Link to="/dashboard/professor/create-workshop" className="btn btn-primary">
          + Create Workshop
        </Link>
      </div>

      {workshops.length === 0 ? (
        <div className="text-center p-8 bg-gray-50 rounded-lg">
          <p className="text-gray-600">No workshops found.</p>
          <p className="text-sm text-gray-500 mt-2">Create your first workshop to get started!</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {workshops.map((w) => (
            <li key={w._id} className="p-4 border rounded-md bg-white shadow-sm">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="font-semibold text-lg">{w.title}</h3>
                    {getStatusBadge(w.workshopStatus)}
                  </div>
                  <p className="text-sm text-gray-600">{w.shortDescription}</p>
                  <div className="grid grid-cols-2 gap-2 mt-2 text-sm text-gray-500">
                    <p>📍 {w.location}</p>
                    <p>🏛️ {w.facultyResponsible}</p>
                    <p>💰 Budget: {w.requiredBudget} EGP ({w.fundingSource})</p>
                    <p>👥 Capacity: {w.capacity}</p>
                    {w.professorName && <p>👨‍🏫 {w.professorName}</p>}
                    {w.participatingProfessors && w.participatingProfessors.length > 0 && (
                      <p>👨‍🏫 {w.participatingProfessors.join(', ')}</p>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    📅 {new Date(w.startDate).toLocaleString()} → {new Date(w.endDate).toLocaleString()}
                  </p>
                  <p className="text-xs text-red-600 font-medium mt-1">
                    ⏰ Register by: {new Date(w.registrationDeadline).toLocaleString()}
                  </p>
                  {w.workshopStatus === 'rejected' && w.approvalNotes && (
                    <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-sm text-red-700">
                      <strong>Rejection Reason:</strong> {w.approvalNotes}
                    </div>
                  )}
                </div>
                <div className="ml-4 flex flex-col gap-2">
                  {w.workshopStatus === 'pending' && (
                    <Link
                      to={`/dashboard/professor/edit-workshop/${w._id}`}
                      className="btn btn-sm btn-outline"
                    >
                      Edit
                    </Link>
                  )}
                  <Link
                    to={`/dashboard/professor/workshops/${w._id}/participants`}
                    className="btn btn-sm bg-blue-600 text-white hover:bg-blue-700"
                  >
                    View Participants
                  </Link>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default WorkshopsList;

