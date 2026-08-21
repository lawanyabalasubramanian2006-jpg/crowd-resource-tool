import React, { useState, useEffect } from 'react';
import axios from 'axios';
import RankingCard from '../components/RankingCard';
import ScoreBreakdown from '../components/ScoreBreakdown';
import { 
  Award, 
  Sparkles, 
  HelpCircle, 
  HeartHandshake, 
  Flame, 
  ThumbsUp, 
  Clock, 
  Filter, 
  RefreshCw 
} from 'lucide-react';

export default function Rankings() {
  const [rankedList, setRankedList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalVotesCast, setTotalVotesCast] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedRequestForExplain, setSelectedRequestForExplain] = useState(null);

  const categories = [
    'All',
    'Emergency & Power',
    'Water & Sanitation',
    'Healthcare',
    'Shelter & Warmth',
    'Food & Nutrition',
    'Technology & Education'
  ];

  const fetchRankings = async () => {
    try {
      setLoading(true);
      const params = {};
      if (selectedCategory !== 'All') params.category = selectedCategory;

      const res = await axios.get('/api/ranking', { params });
      setRankedList(res.data.rankedRequests || []);
      setTotalVotesCast(res.data.totalVotesCast || 0);
    } catch (err) {
      console.error('Failed to load rankings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRankings();
  }, [selectedCategory]);

  return (
    <div className="space-y-8 pb-16">
      
      {/* Header Banner */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs font-semibold mb-2">
              <Award className="w-3.5 h-3.5" />
              <span>Ranked Resource Priority</span>
            </div>
            <h1 className="text-3xl font-extrabold text-white">
              Dynamic Weighted Allocations
            </h1>
            <p className="text-sm text-slate-400 max-w-2xl mt-1 leading-relaxed">
              Every position on this leaderboard is mathematically calculated in real-time. Click <strong>"Explain"</strong> on any item to view its exact score computation and multi-factor breakdown.
            </p>
          </div>

          <button
            onClick={fetchRankings}
            className="self-start sm:self-center px-4 py-2 rounded-xl bg-slate-850 hover:bg-slate-800 text-slate-300 hover:text-white text-xs font-semibold border border-slate-700 flex items-center space-x-2 transition-all shadow-sm"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh Table</span>
          </button>
        </div>

        {/* Algorithm Factor Cards Mini-Summary */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-4 border-t border-slate-800">
          <div className="p-3 rounded-xl bg-emerald-950/20 border border-emerald-800/40 flex items-center space-x-3">
            <HeartHandshake className="w-6 h-6 text-emerald-400 flex-shrink-0" />
            <div>
              <div className="text-xs font-semibold text-emerald-300">Need Factor (40%)</div>
              <div className="text-[11px] text-slate-400">Score = Level × 8</div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-rose-950/20 border border-rose-800/40 flex items-center space-x-3">
            <Flame className="w-6 h-6 text-rose-400 flex-shrink-0" />
            <div>
              <div className="text-xs font-semibold text-rose-300">Urgency Factor (30%)</div>
              <div className="text-[11px] text-slate-400">Score = Level × 6</div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-blue-950/20 border border-blue-800/40 flex items-center space-x-3">
            <ThumbsUp className="w-6 h-6 text-blue-400 flex-shrink-0" />
            <div>
              <div className="text-xs font-semibold text-blue-300">Community Votes (20%)</div>
              <div className="text-[11px] text-slate-400">Score = (Votes/Total) × 20</div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-amber-950/20 border border-amber-800/40 flex items-center space-x-3">
            <Clock className="w-6 h-6 text-amber-400 flex-shrink-0" />
            <div>
              <div className="text-xs font-semibold text-amber-300">Waiting Time (10%)</div>
              <div className="text-[11px] text-slate-400">min(Days, 30) × 10/30</div>
            </div>
          </div>
        </div>
      </div>

      {/* Category Tabs */}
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

      {/* Ranked Items List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-28 rounded-2xl bg-slate-800/40 animate-pulse border border-slate-800" />
          ))}
        </div>
      ) : rankedList.length === 0 ? (
        <div className="text-center py-16 glass-card rounded-2xl border border-slate-800 space-y-3">
          <Award className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="text-lg font-bold text-slate-300">No ranked requests found</h3>
          <p className="text-sm text-slate-500 max-w-sm mx-auto">
            No resource requests currently match the selected criteria.
          </p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {rankedList.map((item) => (
            <RankingCard
              key={item.id}
              item={item}
              onExplain={(req) => setSelectedRequestForExplain(req)}
              onVoteSuccess={() => fetchRankings()}
            />
          ))}
        </div>
      )}

      {/* Explainability Breakdown Modal */}
      {selectedRequestForExplain && (
        <ScoreBreakdown
          request={selectedRequestForExplain}
          onClose={() => setSelectedRequestForExplain(null)}
        />
      )}

    </div>
  );
}
