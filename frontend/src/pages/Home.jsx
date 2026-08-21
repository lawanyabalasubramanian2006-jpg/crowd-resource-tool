import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import RequestCard from '../components/RequestCard';
import { 
  Layers, 
  Award, 
  PlusCircle, 
  Search, 
  Filter, 
  Sparkles, 
  ShieldCheck, 
  BarChart3, 
  CheckCircle2,
  Users,
  Vote,
  Clock
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [stats, setStats] = useState(null);
  const { isAuthenticated, user } = useAuth();

  const categories = [
    'All',
    'Emergency & Power',
    'Water & Sanitation',
    'Healthcare',
    'Shelter & Warmth',
    'Food & Nutrition',
    'Technology & Education'
  ];

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const params = {};
      if (selectedCategory !== 'All') params.category = selectedCategory;
      if (searchQuery.trim()) params.search = searchQuery.trim();

      const res = await axios.get('/api/requests', { params });
      setRequests(res.data.requests || []);
    } catch (err) {
      console.error('Failed to load requests:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await axios.get('/api/auth/stats');
      setStats(res.data);
    } catch (e) {
      // ignore
    }
  };

  useEffect(() => {
    fetchRequests();
    fetchStats();
  }, [selectedCategory]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchRequests();
  };

  return (
    <div className="space-y-10 pb-16">
      
      {/* Hero Section */}
      <section className="relative rounded-3xl overflow-hidden glass-panel border border-slate-800 p-8 sm:p-12">
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-950/40 via-slate-900/40 to-teal-950/30 -z-10" />
        
        <div className="max-w-3xl space-y-5">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Community-Driven • 100% Transparent Allocation</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight leading-tight">
            Fair Resource Distribution Powered by <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">Explainable Scoring</span>
          </h1>

          <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
            Community members submit critical resource needs and cast their single vote. Our multi-factor algorithm dynamically ranks requests based on <strong>Need (40%)</strong>, <strong>Urgency (30%)</strong>, <strong>Votes (20%)</strong>, and <strong>Waiting Time (10%)</strong> with complete mathematical transparency.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              to="/rankings"
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm shadow-lg shadow-emerald-600/30 transition-all hover:scale-105 flex items-center space-x-2"
            >
              <Award className="w-4 h-4" />
              <span>View Ranked Allocations</span>
            </Link>

            <Link
              to="/submit"
              className="px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-sm border border-slate-700 transition-all flex items-center space-x-2"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Submit a Request</span>
            </Link>
          </div>
        </div>

        {/* Algorithm Factor Pill Badges */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-8 pt-8 border-t border-slate-800/80">
          <div className="p-3.5 rounded-xl bg-slate-800/50 border border-slate-700/50">
            <div className="text-emerald-400 font-extrabold text-lg">40%</div>
            <div className="text-xs font-semibold text-slate-200">Need Level</div>
            <div className="text-[11px] text-slate-400">Severity & impact (1–5)</div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-800/50 border border-slate-700/50">
            <div className="text-rose-400 font-extrabold text-lg">30%</div>
            <div className="text-xs font-semibold text-slate-200">Urgency Level</div>
            <div className="text-[11px] text-slate-400">Time-sensitivity (1–5)</div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-800/50 border border-slate-700/50">
            <div className="text-blue-400 font-extrabold text-lg">20%</div>
            <div className="text-xs font-semibold text-slate-200">Community Votes</div>
            <div className="text-[11px] text-slate-400">1 vote per member share</div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-800/50 border border-slate-700/50">
            <div className="text-amber-400 font-extrabold text-lg">10%</div>
            <div className="text-xs font-semibold text-slate-200">Waiting Time</div>
            <div className="text-[11px] text-slate-400">Queue fairness (up to 30d)</div>
          </div>
        </div>
      </section>

      {/* Community Stats Bar */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="glass-card p-4 rounded-2xl border border-slate-800 flex items-center space-x-3">
            <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xl font-bold text-white">{stats.totalMembers} <span className="text-xs font-normal text-slate-500">/ {stats.maxMembers}</span></div>
              <div className="text-xs text-slate-400">Community Members</div>
            </div>
          </div>

          <div className="glass-card p-4 rounded-2xl border border-slate-800 flex items-center space-x-3">
            <div className="p-3 rounded-xl bg-teal-500/10 text-teal-400">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xl font-bold text-white">{stats.totalRequests}</div>
              <div className="text-xs text-slate-400">Resource Requests</div>
            </div>
          </div>

          <div className="glass-card p-4 rounded-2xl border border-slate-800 flex items-center space-x-3">
            <div className="p-3 rounded-xl bg-blue-500/10 text-blue-400">
              <Vote className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xl font-bold text-white">{stats.totalVotes}</div>
              <div className="text-xs text-slate-400">Total Votes Cast</div>
            </div>
          </div>

          <div className="glass-card p-4 rounded-2xl border border-slate-800 flex items-center space-x-3">
            <div className="p-3 rounded-xl bg-amber-500/10 text-amber-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xl font-bold text-white">100%</div>
              <div className="text-xs text-slate-400">Explainable Scores</div>
            </div>
          </div>
        </div>
      )}

      {/* Main Requests Section */}
      <section className="space-y-6">
        
        {/* Search & Category Filter */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-white flex items-center space-x-2">
              <Layers className="w-6 h-6 text-emerald-400" />
              <span>Community Resource Requests</span>
            </h2>
            <p className="text-sm text-slate-400 mt-0.5">
              Explore submitted needs or vote for the requests you support.
            </p>
          </div>

          {/* Search Form */}
          <form onSubmit={handleSearchSubmit} className="relative w-full md:w-72">
            <input
              type="text"
              placeholder="Search requests..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-800/80 border border-slate-700 rounded-xl pl-9 pr-4 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          </form>
        </div>

        {/* Category Pills */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                  : 'bg-slate-800/80 text-slate-400 hover:text-slate-200 hover:bg-slate-700 border border-slate-700/60'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Requests Feed Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-64 rounded-2xl bg-slate-800/40 animate-pulse border border-slate-800" />
            ))}
          </div>
        ) : requests.length === 0 ? (
          <div className="text-center py-16 glass-card rounded-2xl border border-slate-800 space-y-3">
            <Layers className="w-12 h-12 text-slate-600 mx-auto" />
            <h3 className="text-lg font-bold text-slate-300">No requests found</h3>
            <p className="text-sm text-slate-500 max-w-sm mx-auto">
              No community resource requests match your selected category or search query.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {requests.map((req) => (
              <RequestCard 
                key={req.id} 
                request={req} 
                onVoteSuccess={() => {
                  fetchRequests();
                  fetchStats();
                }} 
              />
            ))}
          </div>
        )}

      </section>

    </div>
  );
}
