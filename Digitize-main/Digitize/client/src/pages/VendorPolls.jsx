import { useEffect, useMemo, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../hooks/useAuth.js';
import BackButton from '../components/BackButton.jsx';

export default function VendorPolls() {
  const { user } = useAuth();
  const [polls, setPolls] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [voteSubmittingId, setVoteSubmittingId] = useState('');

  const loadPolls = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/vendor-polls');
      setPolls(res.data?.polls || []);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load polls');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPolls();
  }, []);

  const hasVoted = (poll) => poll.votes?.some((v) => String(v.user) === String(user?.id));

  const submitVote = async (pollId, vendorId) => {
    setVoteSubmittingId(pollId);
    try {
      await api.post(`/vendor-polls/${pollId}/vote`, { vendorId });
      await loadPolls();
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to vote');
    } finally {
      setVoteSubmittingId('');
    }
  };

  const renderPoll = (poll) => {
    const userVoted = hasVoted(poll);
    return (
      <div key={poll._id} className="border rounded-lg p-4 bg-white shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">{poll.title}</h3>
            <p className="text-sm text-gray-600">{poll.description}</p>
            <p className="text-xs text-gray-500">
              {new Date(poll.durationStart).toLocaleString()} → {new Date(poll.durationEnd).toLocaleString()}
            </p>
          </div>
          <span className={`text-xs px-2 py-1 rounded ${poll.status === 'open' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}`}>
            {poll.status}
          </span>
        </div>

        <div className="space-y-2">
          {poll.vendors?.map((opt) => (
            <div key={opt.vendor?._id || opt.vendor} className="flex items-center justify-between border rounded px-3 py-2">
              <div>
                <div className="font-medium text-gray-800">
                  {opt.vendor?.companyName || opt.vendor?.name || 'Vendor'}
                </div>
                <div className="text-xs text-gray-500">{opt.vendor?.email}</div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-700">{opt.votes || 0} votes</span>
                {poll.status === 'open' && !userVoted && (
                  <button
                    onClick={() => submitVote(poll._id, opt.vendor?._id || opt.vendor)}
                    disabled={voteSubmittingId === poll._id}
                    className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
                  >
                    {voteSubmittingId === poll._id ? 'Voting...' : 'Vote'}
                  </button>
                )}
                {userVoted && (
                  <span className="text-xs text-green-700">You voted</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-5xl mx-auto p-6">
      <BackButton className="mb-4" />
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Vendor Polls</h1>
          <p className="text-gray-600">Vote for which vendor should set up a booth during overlapping dates.</p>
        </div>
        <button onClick={loadPolls} className="text-sm text-blue-600 hover:text-blue-700">Refresh</button>
      </div>

      {error && (
        <div className="mb-4 rounded border border-red-200 bg-red-50 text-red-700 px-4 py-3">
          {error}
        </div>
      )}

      {loading ? (
        <div>Loading polls...</div>
      ) : polls.length === 0 ? (
        <div className="text-sm text-gray-500">No polls available.</div>
      ) : (
        <div className="space-y-4">{polls.map(renderPoll)}</div>
      )}
    </div>
  );
}
