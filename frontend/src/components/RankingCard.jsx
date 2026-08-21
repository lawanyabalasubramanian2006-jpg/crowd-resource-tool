import React from 'react';
import { 
  Trophy, 
  Sparkles, 
  HelpCircle, 
  ChevronRight, 
  Package, 
  Tag, 
  HeartHandshake, 
  Flame, 
  ThumbsUp, 
  Clock 
} from 'lucide-react';
import VoteButton from './VoteButton';

export default function RankingCard({ item, onExplain, onVoteSuccess }) {
  const {
    rank,
    id,
    title,
    category,
    quantity_needed,
    totalScore,
    breakdown,
    vote_count,
    need_level,
    urgency
  } = item;

  // Visual medal styles for top 3
  const getRankBadge = (pos) => {
    if (pos === 1) {
      return (
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-yellow-300 text-slate-950 font-black text-xl flex items-center justify-center shadow-lg shadow-amber-500/20 ring-2 ring-yellow-400/50">
          #1
        </div>
      );
    }
    if (pos === 2) {
      return (
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-slate-400 to-slate-200 text-slate-950 font-black text-xl flex items-center justify-center shadow-md ring-2 ring-slate-300/40">
          #2
        </div>
      );
    }
    if (pos === 3) {
      return (
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-700 to-amber-600 text-amber-100 font-black text-xl flex items-center justify-center shadow-md ring-2 ring-amber-600/40">
          #3
        </div>
      );
    }
    return (
      <div className="w-12 h-12 rounded-2xl bg-slate-800 text-slate-400 font-bold text-lg flex items-center justify-center border border-slate-700">
        #{pos}
      </div>
    );
  };

  return (
    <div className={`p-5 rounded-2xl transition-all glass-card border ${
      rank === 1 
        ? 'border-amber-500/40 shadow-xl shadow-amber-500/5 bg-slate-900/90' 
        : 'border-slate-800/80 hover:border-slate-700'
    }`}>
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        
        {/* Left: Rank + Info */}
        <div className="flex items-start space-x-4">
          <div className="flex-shrink-0 mt-0.5">
            {getRankBadge(rank)}
          </div>

          <div className="space-y-1.5 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-800 text-teal-300 border border-teal-500/20">
                {category}
              </span>
              <span className="text-xs text-slate-400 flex items-center space-x-1">
                <Package className="w-3 h-3 text-slate-500" />
                <span>{quantity_needed} units requested</span>
              </span>
            </div>

            <h3 className="text-lg font-bold text-white hover:text-emerald-300 transition-colors">
              {title}
            </h3>

            {/* Quick Scoring Factor Tags */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="inline-flex items-center space-x-1 text-xs px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <HeartHandshake className="w-3 h-3" />
                <span>Need: {breakdown?.need?.score || 0} pts</span>
              </span>
              <span className="inline-flex items-center space-x-1 text-xs px-2 py-0.5 rounded bg-rose-500/10 text-rose-400 border border-rose-500/20">
                <Flame className="w-3 h-3" />
                <span>Urgency: {breakdown?.urgency?.score || 0} pts</span>
              </span>
              <span className="inline-flex items-center space-x-1 text-xs px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
                <ThumbsUp className="w-3 h-3" />
                <span>Votes: {breakdown?.communityVotes?.score || 0} pts</span>
              </span>
              <span className="inline-flex items-center space-x-1 text-xs px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
                <Clock className="w-3 h-3" />
                <span>Time: {breakdown?.waitingTime?.score || 0} pts</span>
              </span>
            </div>
          </div>
        </div>

        {/* Right: Total Score + Actions */}
        <div className="flex items-center justify-between lg:justify-end space-x-4 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-800">
          
          {/* Score Display */}
          <div className="text-left lg:text-right pr-2">
            <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
              Weighted Score
            </div>
            <div className="text-2xl font-black text-transparent bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text">
              {totalScore} <span className="text-xs font-normal text-slate-400">/100</span>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {/* Explain Rationale button */}
            <button
              onClick={() => onExplain(item)}
              className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-all hover:scale-105"
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              <span>Explain</span>
            </button>

            {/* Vote button */}
            <VoteButton 
              requestId={id} 
              currentVotes={vote_count || 0} 
              onVoteSuccess={onVoteSuccess} 
            />
          </div>

        </div>

      </div>
    </div>
  );
}
