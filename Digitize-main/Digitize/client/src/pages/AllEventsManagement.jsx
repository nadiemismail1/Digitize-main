import { useEffect, useState, useCallback } from "react";
import { api } from "../api.js";

export default function AllEventsManagement() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showArchived, setShowArchived] = useState(false);
  const [archiving, setArchiving] = useState(null);

  const fetchEvents = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get("/events/all-with-counts", {
        params: { includeArchived: showArchived }
      });
      setEvents(res.data || []);
      setError("");
    } catch (err) {
      console.error(err);
      setError("Failed to load events");
    } finally {
      setLoading(false);
    }
  }, [showArchived]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getEventTypeBadge = (type) => {
    const badges = {
      workshop: "bg-blue-100 text-blue-800",
      conference: "bg-purple-100 text-purple-800",
      trip: "bg-blue-100 text-blue-800",
      bazaar: "bg-yellow-100 text-yellow-800",
      booth: "bg-gray-100 text-gray-800"
    };
    return (
      <span className={`px-2 py-1 text-xs font-semibold rounded ${badges[type] || 'bg-gray-100 text-gray-800'}`}>
        {type.charAt(0).toUpperCase() + type.slice(1)}
      </span>
    );
  };

  const getStatusBadge = (event) => {
    const now = new Date();
    const startDate = new Date(event.startDate);
    const endDate = new Date(event.endDate);

    if (event.archived) {
      return (
        <span className="px-2 py-1 text-xs font-semibold rounded bg-gray-200 text-gray-700">
          Archived
        </span>
      );
    }
    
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

  const handleDelete = async (eventId, eventTitle, eventType) => {
    if (!window.confirm(`Are you sure you want to delete "${eventTitle}"? This action cannot be undone.`)) {
      return;
    }

    try {
      await api.delete(`/events/${eventId}`);
      setEvents(events.filter(e => e._id !== eventId));
    } catch (err) {
      console.error("Delete event error:", err);
      const errorMessage = err.response?.data?.message || "Failed to delete event";
      alert(errorMessage);
    }
  };

  const [exporting, setExporting] = useState(null);

  const handleExport = async (eventId, title) => {
    try {
      setExporting(eventId);
      const res = await api.get(`/events-office/events/${eventId}/registrants/export`, { responseType: 'blob' });
      const blob = new Blob([res.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const safeTitle = (title || 'registrants').replace(/[^a-z0-9]/gi, '_').toLowerCase();
      a.download = `registrants_${safeTitle}.xlsx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Export error', err);
      alert(err.response?.data?.message || 'Failed to export registrants');
    } finally {
      setExporting(null);
    }
  };

  const handleArchive = async (eventId, title) => {
    if (!window.confirm(`Archive "${title}"? Archived events stay read-only but visible when filtering.`)) {
      return;
    }
    try {
      setArchiving(eventId);
      const res = await api.post(`/events/${eventId}/archive`);
      const updated = res.data?.event;
      setEvents((prev) => {
        if (!showArchived) {
          return prev.filter((event) => event._id !== eventId);
        }
        return prev.map((event) => (event._id === eventId ? { ...event, ...updated } : event));
      });
    } catch (err) {
      console.error("Archive event error:", err);
      const message = err.response?.data?.message || "Failed to archive event";
      alert(message);
    } finally {
      setArchiving(null);
    }
  };

  const getRegistrationCountColor = (count) => {
    if (count === 0) return "text-blue-600 font-semibold";
    if (count < 5) return "text-yellow-600 font-semibold";
    return "text-red-600 font-semibold";
  };

  if (loading) {
    return <div className="p-6">Loading events...</div>;
  }

  if (error) {
    return <div className="p-6 text-red-600">{error}</div>;
  }

  return (
    <div className="p-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">All Events Management</h2>
          <div className="text-sm text-gray-600">
            Total Events: <span className="font-semibold">{events.length}</span>
          </div>
        </div>
        <label className="inline-flex items-center space-x-2 text-sm text-gray-600">
          <input
            type="checkbox"
            checked={showArchived}
            onChange={(e) => setShowArchived(e.target.checked)}
            className="h-4 w-4 text-indigo-600 border-gray-300 rounded"
          />
          <span>Show archived events</span>
        </label>
      </div>

      {events.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-500 text-lg mb-4">No events found</div>
          <p className="text-gray-400">Events will appear here once they are created</p>
        </div>
      ) : (
        <div className="grid gap-6">
          {events.map((event) => (
            <div key={event._id} className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="text-xl font-semibold text-gray-800">
                      {event.title}
                    </h3>
                    {getEventTypeBadge(event.type)}
                    {getStatusBadge(event)}
                  </div>
                  
                  <div className="flex items-center space-x-4 text-sm text-gray-600 mb-2">
                    <span>📍 {event.location}</span>
                    {event.capacity && <span>👥 Capacity: {event.capacity}</span>}
                    {event.price && <span>💰 Price: ${event.price}</span>}
                    {event.professorName && <span>👨‍🏫 {event.professorName}</span>}
                    {event.participatingProfessors && event.participatingProfessors.length > 0 && (
                      <span>👨‍🏫 {event.participatingProfessors.join(', ')}</span>
                    )}
                  </div>
                  
                  {event.createdBy && (
                    <div className="text-sm text-gray-500">
                      Created by: {event.createdBy.firstName} {event.createdBy.lastName}
                    </div>
                  )}
                </div>
              </div>

              <div className="mb-4">
                <p className="text-gray-700 mb-2">{event.description || event.shortDescription}</p>
                <div className="text-sm text-gray-600">
                  <p><strong>Start:</strong> {formatDate(event.startDate)}</p>
                  <p><strong>End:</strong> {formatDate(event.endDate)}</p>
                  {event.registrationDeadline && (
                    <p><strong>Registration Deadline:</strong> {formatDate(event.registrationDeadline)}</p>
                  )}
                </div>
              </div>

              {/* Registration Count and Delete Section */}
              <div className="flex justify-between items-center pt-4 border-t border-gray-200">
                <div className="flex items-center space-x-4">
                  <div className="text-sm">
                    <span className="text-gray-600">Registrations: </span>
                    <span className={getRegistrationCountColor(event.registrationCount)}>
                      {event.registrationCount}
                    </span>
                  </div>
                  {event.registrationCount === 0 && (
                    <span className="text-xs text-blue-600 font-medium">✓ Safe to delete</span>
                  )}
                  {event.registrationCount > 0 && (
                    <span className="text-xs text-red-600 font-medium">⚠ Cannot delete - has registrations</span>
                  )}
                </div>
                
                <div className="flex space-x-2">
                  {event.type !== 'conference' ? (
                    <button
                      onClick={() => handleExport(event._id, event.title)}
                      className="px-4 py-2 text-sm bg-green-100 text-green-700 rounded hover:bg-green-200 transition-colors"
                      disabled={exporting === event._id}
                    >
                      {exporting === event._id ? 'Exporting...' : 'Export XLSX'}
                    </button>
                  ) : (
                    <button
                      disabled
                      title="Export disabled for conferences"
                      className="px-4 py-2 text-sm bg-gray-100 text-gray-400 rounded cursor-not-allowed"
                    >
                      Export Disabled
                    </button>
                  )}

                  {event.archived ? (
                    <span className="px-4 py-2 text-sm bg-gray-100 text-gray-500 rounded">
                      Archived
                    </span>
                  ) : (
                    <>
                      {event.registrationCount === 0 ? (
                        <button
                          onClick={() => handleDelete(event._id, event.title, event.type)}
                          className="px-4 py-2 text-sm bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors"
                        >
                          Delete Event
                        </button>
                      ) : (
                        <button
                          disabled
                          className="px-4 py-2 text-sm bg-gray-100 text-gray-400 rounded cursor-not-allowed"
                        >
                          Cannot Delete
                        </button>
                      )}
                      {new Date(event.endDate) < new Date() && (
                        <button
                          onClick={() => handleArchive(event._id, event.title)}
                          className="px-4 py-2 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
                          disabled={archiving === event._id}
                        >
                          {archiving === event._id ? 'Archiving...' : 'Archive'}
                        </button>
                      )}
                    </>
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


