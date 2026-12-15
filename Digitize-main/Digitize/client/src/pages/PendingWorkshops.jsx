import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";

export default function PendingWorkshops() {
  const [workshops, setWorkshops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchPendingWorkshops();
  }, []);

  async function fetchPendingWorkshops() {
    try {
      const res = await api.get("/workshops/pending");
      setWorkshops(res.data || []);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setError("Failed to load pending workshops");
      setLoading(false);
    }
  }

  const handleApprove = async (id) => {
    try {
      await api.patch(`/workshops/${id}/approve`, { approvalNotes: "Approved by Events Office" });
      setMessage("Workshop approved successfully!");
      fetchPendingWorkshops(); // Refresh the list
    } catch (err) {
      console.error("Error approving workshop:", err);
      setError("Failed to approve workshop.");
    }
  };

  const handleReject = async (id) => {
    const reason = prompt("Please provide a reason for rejection:");
    if (!reason) return;
    
    try {
      await api.patch(`/workshops/${id}/reject`, { rejectionReason: reason });
      setMessage("Workshop rejected successfully!");
      fetchPendingWorkshops(); // Refresh the list
    } catch (err) {
      console.error("Error rejecting workshop:", err);
      setError("Failed to reject workshop.");
    }
  };

  if (loading) {
    return <div className="p-6">Loading pending workshops...</div>;
  }

  if (error) {
    return <div className="p-6 text-red-600">{error}</div>;
  }

  if (message) {
    return (
      <div className="p-6">
        <div className="bg-blue-100 border border-blue-400 text-blue-700 px-4 py-3 rounded mb-4">
          {message}
        </div>
        <button onClick={() => { setMessage(""); fetchPendingWorkshops(); }} className="btn btn-primary">
          Back to Pending Workshops
        </button>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">Pending Workshop Approvals</h2>
        <Link to="/events-office/workshops" className="btn btn-outline">
          All Workshops
        </Link>
      </div>

      {workshops.length === 0 ? (
        <div className="text-center p-8 bg-gray-50 rounded-lg">
          <p className="text-gray-600">No pending workshops found.</p>
          <p className="text-sm text-gray-500 mt-2">All workshops have been reviewed.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {workshops.map((w) => (
            <div key={w._id} className="p-4 border rounded-md bg-white shadow-sm">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="font-semibold text-lg">{w.title}</h3>
                    <span className="px-2 py-1 text-xs font-semibold rounded bg-yellow-100 text-yellow-800">
                      Pending
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">{w.shortDescription}</p>
                  
                  <div className="grid grid-cols-2 gap-2 text-sm text-gray-500 mb-2">
                    <p>📍 {w.location}</p>
                    <p>🏛️ {w.facultyResponsible}</p>
                    <p>💰 Budget: {w.requiredBudget} EGP ({w.fundingSource})</p>
                    <p>👥 Capacity: {w.capacity}</p>
                    {w.professorName && <p>👨‍🏫 {w.professorName}</p>}
                    {w.participatingProfessors && w.participatingProfessors.length > 0 && (
                      <p>👨‍🏫 {w.participatingProfessors.join(', ')}</p>
                    )}
                  </div>
                  
                  <p className="text-xs text-gray-500 mb-1">
                    📅 {new Date(w.startDate).toLocaleString()} → {new Date(w.endDate).toLocaleString()}
                  </p>
                  <p className="text-xs text-red-600 font-medium mb-2">
                    ⏰ Register by: {new Date(w.registrationDeadline).toLocaleString()}
                  </p>
                  
                  {w.createdBy && (
                    <p className="text-xs text-gray-500">
                      👤 Created by: {w.createdBy.firstName} {w.createdBy.lastName} ({w.createdBy.email})
                    </p>
                  )}
                  
                  <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded">
                    <h4 className="text-sm font-medium text-blue-900 mb-1">Full Agenda:</h4>
                    <p className="text-sm text-blue-800">{w.fullAgenda}</p>
                  </div>
                  
                  {w.participatingProfessors && w.participatingProfessors.length > 0 && (
                    <div className="mt-2">
                      <p className="text-xs text-gray-500">
                        <strong>Participating Professors:</strong> {w.participatingProfessors.join(', ')}
                      </p>
                    </div>
                  )}
                  
                  {w.extraResources && (
                    <div className="mt-2">
                      <p className="text-xs text-gray-500">
                        <strong>Extra Resources:</strong> {w.extraResources}
                      </p>
                    </div>
                  )}
                </div>
                
                <div className="ml-4 flex gap-2">
                  <Link 
                    to={`/events-office/approve-workshop/${w._id}`} 
                    className="btn btn-sm btn-primary"
                  >
                    Approve
                  </Link>
                  <Link 
                    to={`/events-office/reject-workshop/${w._id}`} 
                    className="btn btn-sm btn-outline"
                  >
                    Reject
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
