import { useState } from "react";
import { api } from "../api.js";

export default function WorkshopApprovalModal({ 
  isOpen, 
  onClose, 
  workshop, 
  action, 
  onSuccess 
}) {
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      if (action === "approve") {
        await api.patch(`/workshops/${workshop._id}/approve`, {
          approvalNotes: notes || "Approved by Events Office"
        });
      } else if (action === "reject") {
        if (!notes.trim()) {
          setError("Please provide a reason for rejection");
          setLoading(false);
          return;
        }
        await api.patch(`/workshops/${workshop._id}/reject`, {
          rejectionReason: notes
        });
      }
      
      onSuccess();
      onClose();
    } catch (err) {
      console.error("Error processing workshop:", err);
      setError(err.response?.data?.message || "Failed to process workshop");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
        <h3 className="text-lg font-semibold mb-4">
          {action === "approve" ? "Approve Workshop" : "Reject Workshop"}
        </h3>
        
        <div className="mb-4">
          <p className="text-sm text-gray-600 mb-2">
            <strong>Workshop:</strong> {workshop?.title || workshop?.name}
          </p>
          <p className="text-sm text-gray-600">
            <strong>Professor:</strong> {workshop?.createdBy?.firstName} {workshop?.createdBy?.lastName}
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {action === "approve" ? "Approval Notes (Optional)" : "Rejection Reason *"}
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={
                action === "approve" 
                  ? "Add any notes about the approval..."
                  : "Please explain why this workshop is being rejected..."
              }
              className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows="3"
              required={action === "reject"}
            />
          </div>

          {error && (
            <div className="mb-4 text-red-600 text-sm bg-red-100 p-2 rounded">
              {error}
            </div>
          )}

          <div className="flex gap-3 justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className={`px-4 py-2 text-white rounded-md ${
                action === "approve"
                  ? "bg-blue-600 hover:bg-blue-700"
                  : "bg-red-600 hover:bg-red-700"
              } disabled:opacity-50`}
              disabled={loading}
            >
              {loading ? "Processing..." : action === "approve" ? "Approve" : "Reject"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
