import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { 
  PlusCircle, 
  Sparkles, 
  HeartHandshake, 
  Flame, 
  Package, 
  Tag, 
  FileText, 
  LogIn, 
  CheckCircle2, 
  AlertCircle,
  Loader2
} from 'lucide-react';

export default function Submit() {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Emergency & Power');
  const [needLevel, setNeedLevel] = useState(4);
  const [urgency, setUrgency] = useState(4);
  const [quantityNeeded, setQuantityNeeded] = useState(1);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const categories = [
    'Emergency & Power',
    'Water & Sanitation',
    'Healthcare',
    'Shelter & Warmth',
    'Food & Nutrition',
    'Technology & Education'
  ];

  // Calculated preview points
  const previewNeedScore = needLevel * 8; // Max 40
  const previewUrgencyScore = urgency * 6; // Max 30
  const previewBaselineScore = previewNeedScore + previewUrgencyScore; // Max 70 before community votes & time

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) return;

    try {
      setLoading(true);
      setError(null);

      const payload = {
        title,
        description,
        category,
        need_level: needLevel,
        urgency,
        quantity_needed: Number(quantityNeeded)
      };

      const res = await axios.post('/api/requests', payload);
      setSuccess(true);

      setTimeout(() => {
        navigate('/rankings');
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to submit request.');
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="max-w-xl mx-auto py-12 px-4">
        <div className="glass-panel p-8 rounded-3xl border border-slate-800 text-center space-y-5 shadow-2xl">
          <div className="w-14 h-14 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center mx-auto border border-amber-500/20">
            <LogIn className="w-7 h-7" />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-white">Community Member Login Required</h2>
            <p className="text-sm text-slate-400 leading-relaxed max-w-md mx-auto">
              Only registered community members can submit resource requests and participate in allocation scoring.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              to="/login"
              state={{ from: '/submit' }}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm transition-all shadow-lg shadow-emerald-600/20"
            >
              Sign In to Your Account
            </Link>
            <Link
              to="/register"
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-sm border border-slate-700 transition-all"
            >
              Register as New Member
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-16">
      
      {/* Header */}
      <div>
        <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs font-semibold mb-2">
          <PlusCircle className="w-3.5 h-3.5" />
          <span>New Submission</span>
        </div>
        <h1 className="text-3xl font-extrabold text-white">
          Submit Resource Request
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Provide accurate need and urgency assessments to ensure optimal fair ranking in the community queue.
        </p>
      </div>

      {success ? (
        <div className="glass-panel p-8 rounded-3xl border border-emerald-500/30 text-center space-y-4 shadow-xl">
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-white">Request Successfully Submitted!</h2>
          <p className="text-sm text-slate-300">
            Your request has entered the ranked queue. Redirecting to live rankings...
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-6 shadow-xl">
          
          {error && (
            <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-800 text-rose-300 text-sm flex items-start space-x-2.5">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Title */}
          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-slate-200 flex items-center space-x-2">
              <FileText className="w-4 h-4 text-emerald-400" />
              <span>Resource Title</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g., Portable Solar Generators for Community Clinic"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-slate-800/90 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
            />
          </div>

          {/* Category & Quantity Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-200 flex items-center space-x-2">
                <Tag className="w-4 h-4 text-teal-400" />
                <span>Category</span>
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-slate-800/90 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 transition-all"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-200 flex items-center space-x-2">
                <Package className="w-4 h-4 text-emerald-400" />
                <span>Quantity Needed</span>
              </label>
              <input
                type="number"
                min="1"
                required
                value={quantityNeeded}
                onChange={(e) => setQuantityNeeded(e.target.value)}
                className="w-full bg-slate-800/90 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 transition-all"
              />
            </div>

          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-slate-200">
              Description & Justification
            </label>
            <textarea
              required
              rows={4}
              placeholder="Explain what the resource is needed for, who benefits, and why it is critical..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-slate-800/90 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
            />
          </div>

          {/* Algorithm Factor Sliders */}
          <div className="p-5 rounded-2xl bg-slate-800/40 border border-slate-700/60 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-700/50 pb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Algorithm Factor Inputs
              </span>
              <span className="text-xs font-mono text-emerald-400 font-semibold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                Baseline: {previewBaselineScore}/70 pts
              </span>
            </div>

            {/* Need Level (1–5) */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-slate-200 flex items-center space-x-2">
                  <HeartHandshake className="w-4 h-4 text-emerald-400" />
                  <span>Community Need Level (40% Weight)</span>
                </span>
                <span className="font-bold text-emerald-400">
                  {needLevel} / 5 ({previewNeedScore} pts)
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="5"
                step="1"
                value={needLevel}
                onChange={(e) => setNeedLevel(Number(e.target.value))}
                className="w-full accent-emerald-500 h-2 bg-slate-700 rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-slate-500 font-mono">
                <span>1 (Low impact)</span>
                <span>3 (Moderate)</span>
                <span>5 (Critical community need)</span>
              </div>
            </div>

            {/* Urgency Level (1–5) */}
            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-slate-200 flex items-center space-x-2">
                  <Flame className="w-4 h-4 text-rose-400" />
                  <span>Urgency Level (30% Weight)</span>
                </span>
                <span className="font-bold text-rose-400">
                  {urgency} / 5 ({previewUrgencyScore} pts)
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="5"
                step="1"
                value={urgency}
                onChange={(e) => setUrgency(Number(e.target.value))}
                className="w-full accent-rose-500 h-2 bg-slate-700 rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-slate-500 font-mono">
                <span>1 (Flexible timeline)</span>
                <span>3 (Standard urgency)</span>
                <span>5 (Immediate emergency)</span>
              </div>
            </div>

          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm shadow-lg shadow-emerald-600/30 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 flex items-center justify-center space-x-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Submitting Request...</span>
              </>
            ) : (
              <>
                <PlusCircle className="w-4 h-4" />
                <span>Submit to Ranked Queue</span>
              </>
            )}
          </button>

        </form>
      )}

    </div>
  );
}
