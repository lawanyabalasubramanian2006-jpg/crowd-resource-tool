import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { ThumbsUp, Check, Lock, Loader2 } from 'lucide-react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function VoteButton({ requestId, currentVotes = 0, onVoteSuccess }) {
  const { user, isAuthenticated, votedRequestId, recordVote } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const isVotedForThis = votedRequestId === requestId;
  const hasVotedForOther = isAuthenticated && votedRequestId && votedRequestId !== requestId;

  const handleVote = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { message: 'Please log in as a community member to cast your vote.' } });
      return;
    }

    if (votedRequestId) {
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const res = await axios.post('/api/votes', { requestId });
      recordVote(requestId);
      if (onVoteSuccess) {
        onVoteSuccess(res.data);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to record vote');
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <button
        onClick={handleVote}
        className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold border border-slate-700 transition-all group"
        title="Log in to vote (1 vote per member)"
      >
        <ThumbsUp className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-400" />
        <span>{currentVotes} votes</span>
      </button>
    );
  }

  if (isVotedForThis) {
    return (
      <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-bold shadow-sm shadow-emerald-500/10">
        <Check className="w-3.5 h-3.5 text-emerald-400" />
        <span>Your Vote ({currentVotes})</span>
      </div>
    );
  }

  if (hasVotedForOther) {
    return (
      <button
        disabled
        className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-800/40 text-slate-500 border border-slate-800 text-xs font-medium cursor-not-allowed"
        title="You have already cast your 1 community vote on another request"
      >
        <Lock className="w-3 h-3 text-slate-600" />
        <span>{currentVotes} votes</span>
      </button>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={handleVote}
        disabled={loading}
        className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-semibold shadow-md shadow-emerald-600/20 transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
      >
        {loading ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <ThumbsUp className="w-3.5 h-3.5" />
        )}
        <span>Vote ({currentVotes})</span>
      </button>
      {error && (
        <div className="absolute top-full mt-1 left-0 z-10 w-48 text-[11px] bg-red-950 text-red-300 p-1.5 rounded border border-red-800 shadow-lg">
          {error}
        </div>
      )}
    </div>
  );
}
