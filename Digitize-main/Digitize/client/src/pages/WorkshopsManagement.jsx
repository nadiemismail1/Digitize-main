import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import WorkshopApprovalModal from "../components/WorkshopApprovalModal.jsx";

export default function WorkshopsManagement() {
  const [workshops, setWorkshops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedWorkshop, setSelectedWorkshop] = useState(null);
  const [modalAction, setModalAction] = useState("");

  useEffect(() => {
    fetchWorkshops();
  }, []);

  async function fetchWorkshops() {
    try {
      const res = await api.get("/workshops/all");
      setWorkshops(res.data || []);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setError("Failed to load workshops");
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

  const handleApprove = (workshop) => {
    setSelectedWorkshop(workshop);
    setModalAction("approve");
    setModalOpen(true);
  };

  const handleReject = (workshop) => {
    setSelectedWorkshop(workshop);
    setModalAction("reject");
    setModalOpen(true);
  };

  const handleModalSuccess = () => {
    setMessage(`Workshop ${modalAction === "approve" ? "approved" : "rejected"} successfully!`);
    fetchWorkshops(); // Refresh the list
  };

  const closeModal = () => {
    setModalOpen(false);
    setSelectedWorkshop(null);
    setModalAction("");
  };

  const handleDelete = async (workshopId, workshopTitle) => {
    if (!window.confirm(`Are you sure you want to delete "${workshopTitle}"? This action cannot be undone.`)) {
      return;
    }

    try {
      await api.delete(`/workshops/${workshopId}`);
      setWorkshops(workshops.filter(w => w._id !== workshopId));
      setMessage("Workshop deleted successfully!");
    } catch (err) {
      console.error("Delete workshop error:", err);
      const errorMessage = err.response?.data?.message || "Failed to delete workshop";
      alert(errorMessage);
    }
  };

  if (loading) {
    return <div className="p-6">Loading workshops...</div>;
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
        <button onClick={() => { setMessage(""); fetchWorkshops(); }} className="btn btn-primary">
          Back to Workshops
        </button>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">Workshop Management</h2>
        <div className="flex gap-2">
          <Link to="/events-office/pending-workshops" className="btn btn-outline">
            Pending Approvals
          </Link>
          <Link to="/events-office/create-workshop" className="btn btn-primary">
            + Create Workshop
          </Link>
        </div>
      </div>

      {workshops.length === 0 ? (
        <div className="text-center p-8 bg-gray-50 rounded-lg">
          <p className="text-gray-600">No workshops found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {workshops.map((w) => (
            <div key={w._id} className="p-4 border rounded-md bg-white shadow-sm">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="font-semibold text-lg">{w.title}</h3>
                    {getStatusBadge(w.workshopStatus)}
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
                  
                  {w.workshopStatus === 'rejected' && w.approvalNotes && (
                    <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-sm text-red-700">
                      <strong>Rejection Reason:</strong> {w.approvalNotes}
                    </div>
                  )}
                  
                  {w.workshopStatus === 'approved' && w.approvalNotes && (
                    <div className="mt-2 p-2 bg-blue-50 border border-blue-200 rounded text-sm text-blue-700">
                      <strong>Approval Notes:</strong> {w.approvalNotes}
                    </div>
                  )}
                </div>
                
                <div className="ml-4 flex gap-2">
                  {w.workshopStatus === 'pending' && (
                    <>
                      <button 
                        onClick={() => handleApprove(w)}
                        className="btn btn-sm btn-primary"
                      >
                        Approve
                      </button>
                      <button 
                        onClick={() => handleReject(w)}
                        className="btn btn-sm btn-outline"
                      >
                        Reject
                      </button>
                    </>
                  )}
                  <Link 
                    to={`/events-office/edit-workshop/${w._id}`} 
                    className="btn btn-sm btn-outline"
                  >
                    Edit
                  </Link>
                  <button
                    onClick={() => handleDelete(w._id, w.title)}
                    className="btn btn-sm bg-red-100 text-red-700 hover:bg-red-200"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Workshop Approval Modal */}
      <WorkshopApprovalModal
        isOpen={modalOpen}
        onClose={closeModal}
        workshop={selectedWorkshop}
        action={modalAction}
        onSuccess={handleModalSuccess}
      />
    </div>
  );
}
