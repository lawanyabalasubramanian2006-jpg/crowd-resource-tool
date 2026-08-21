import React from 'react';
import VoteButton from './VoteButton';
import { 
  Package, 
  Flame, 
  HeartHandshake, 
  Calendar, 
  User, 
  Tag,
  ArrowUpRight
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function RequestCard({ request, onVoteSuccess }) {
  const {
    id,
    title,
    description,
    category,
    need_level,
    urgency,
    quantity_needed,
    submitter_name,
    created_at,
    vote_count
  } = request;

  // Format relative date or simple string
  const formatDate = (dateStr) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  const getUrgencyBadge = (level) => {
    if (level >= 4) {
      return <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-semibold flex items-center space-x-1"><Flame className="w-3 h-3" /><span>Urgency: {level}/5</span></span>;
    }
    return <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-semibold flex items-center space-x-1"><Flame className="w-3 h-3" /><span>Urgency: {level}/5</span></span>;
  };

  const getNeedBadge = (level) => {
    return (
      <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-semibold flex items-center space-x-1">
        <HeartHandshake className="w-3 h-3" />
        <span>Need: {level}/5</span>
      </span>
    );
  };

  return (
    <div className="glass-card rounded-2xl p-5 border border-slate-800/80 hover:border-slate-700 transition-all flex flex-col justify-between group shadow-lg">
      <div>
        {/* Top Badges */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center space-x-1.5 text-xs font-semibold px-2.5 py-1 rounded-md bg-slate-800 text-teal-300 border border-teal-500/20">
            <Tag className="w-3 h-3" />
            <span>{category}</span>
          </div>

          <div className="flex items-center space-x-1.5">
            {getNeedBadge(need_level)}
            {getUrgencyBadge(urgency)}
          </div>
        </div>

        {/* Title */}
        <h3 className="text-lg font-bold text-white group-hover:text-emerald-300 transition-colors line-clamp-1 mb-2">
          {title}
        </h3>

        {/* Description */}
        <p className="text-sm text-slate-400 line-clamp-3 leading-relaxed mb-4">
          {description}
        </p>
      </div>

      {/* Footer Info */}
      <div className="pt-4 border-t border-slate-800/80 mt-auto">
        <div className="flex items-center justify-between text-xs text-slate-400 mb-3">
          <div className="flex items-center space-x-1 font-medium text-slate-300">
            <Package className="w-3.5 h-3.5 text-emerald-400" />
            <span>Quantity: <strong className="text-white">{quantity_needed}</strong> units</span>
          </div>

          <div className="flex items-center space-x-1 text-slate-400">
            <User className="w-3.5 h-3.5" />
            <span>{submitter_name || 'Community Member'}</span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center space-x-1 text-[11px] text-slate-500">
            <Calendar className="w-3 h-3" />
            <span>{formatDate(created_at)}</span>
          </div>

          <div className="flex items-center space-x-2">
            <Link
              to="/rankings"
              className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-400 hover:bg-slate-800 transition-colors"
              title="View position in Ranked Allocations"
            >
              <ArrowUpRight className="w-4 h-4" />
            </Link>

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
