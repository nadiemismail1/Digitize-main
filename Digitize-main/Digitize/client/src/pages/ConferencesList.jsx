import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import BackButton from "../components/BackButton.jsx";

const ConferencesList = () => {
  const [conferences, setConferences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchConferences();
  }, []);

  async function fetchConferences() {
    try {
      const res = await api.get("/conferences/my");
      setConferences(res.data || []);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setError("Failed to load conferences");
      setLoading(false);
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusBadge = (conference) => {
    const now = new Date();
    const startDate = new Date(conference.startDate);
    const endDate = new Date(conference.endDate);

    if (now < startDate) {
      return (
        <span className="px-2 py-1 text-xs font-semibold rounded bg-blue-100 text-blue-800">
          Upcoming
        </span>
      );
    } else if (now >= startDate && now <= endDate) {
      return (
        <span className="px-2 py-1 text-xs font-semibold rounded bg-blue-100 text-blue-800">
          Ongoing
        </span>
      );
    } else {
      return (
        <span className="px-2 py-1 text-xs font-semibold rounded bg-gray-100 text-gray-800">
          Completed
        </span>
      );
    }
  };

  const canEdit = (conference) => {
    const now = new Date();
    const startDate = new Date(conference.startDate);
    return now < startDate;
  };

  const canDelete = (conference) => {
    const now = new Date();
    const startDate = new Date(conference.startDate);
    return now < startDate;
  };

  const handleDelete = async (conferenceId) => {
    if (!window.confirm("Are you sure you want to delete this conference?")) {
      return;
    }

    try {
      await api.delete(`/conferences/${conferenceId}`);
      setConferences(conferences.filter(c => c._id !== conferenceId));
    } catch (err) {
      console.error("Delete conference error:", err);
      alert("Failed to delete conference");
    }
  };

  if (loading) {
    return <div className="p-6">Loading conferences...</div>;
  }

  if (error) {
    return <div className="p-6 text-red-600">{error}</div>;
  }

  return (
    <div className="p-6">
      <BackButton className="mb-4" />
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">My Conferences</h2>
        <Link to="/dashboard/professor/create-conference" className="btn btn-primary">
          + Create Conference
        </Link>
      </div>

      {conferences.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-500 text-lg mb-4">No conferences found</div>
          <p className="text-gray-400 mb-6">Create your first conference to get started</p>
          <Link to="/dashboard/professor/create-conference" className="btn btn-primary">
            Create Conference
          </Link>
        </div>
      ) : (
        <div className="grid gap-6">
          {conferences.map((conference) => (
            <div key={conference._id} className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-gray-800 mb-2">
                    {conference.title}
                  </h3>
                  <div className="flex items-center space-x-4 text-sm text-gray-600 mb-2">
                    <span>📍 {conference.location}</span>
                    <span>👥 Capacity: {conference.capacity}</span>
                    <span>💰 Budget: ${conference.requiredBudget}</span>
                    <span>🏦 {conference.fundingSource}</span>
                    {conference.professorName && <span>👨‍🏫 {conference.professorName}</span>}
                    {conference.participatingProfessors && conference.participatingProfessors.length > 0 && (
                      <span>👨‍🏫 {conference.participatingProfessors.join(', ')}</span>
                    )}
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {getStatusBadge(conference)}
                </div>
              </div>

              <div className="mb-4">
                <p className="text-gray-700 mb-2">{conference.shortDescription}</p>
                <div className="text-sm text-gray-600">
                  <p><strong>Start:</strong> {formatDate(conference.startDate)}</p>
                  <p><strong>End:</strong> {formatDate(conference.endDate)}</p>
                  <p><strong>Registration Deadline:</strong> {formatDate(conference.registrationDeadline)}</p>
                </div>
              </div>

              {conference.conferenceWebsite && (
                <div className="mb-4">
                  <a
                    href={conference.conferenceWebsite}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-800 underline text-sm"
                  >
                    🌐 Visit Conference Website
                  </a>
                </div>
              )}

              {conference.extraResources && (
                <div className="mb-4">
                  <p className="text-sm text-gray-600">
                    <strong>Extra Resources:</strong> {conference.extraResources}
                  </p>
                </div>
              )}

              <div className="flex justify-between items-center pt-4 border-t border-gray-200">
                <div className="text-sm text-gray-500">
                  Created: {formatDate(conference.createdAt)}
                </div>
                <div className="flex space-x-2">
                  {canEdit(conference) && (
                    <Link
                      to={`/dashboard/professor/edit-conference/${conference._id}`}
                      className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded hover:bg-blue-200"
                    >
                      Edit
                    </Link>
                  )}
                  {canDelete(conference) && (
                    <button
                      onClick={() => handleDelete(conference._id)}
                      className="px-3 py-1 text-sm bg-red-100 text-red-700 rounded hover:bg-red-200"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ConferencesList;


