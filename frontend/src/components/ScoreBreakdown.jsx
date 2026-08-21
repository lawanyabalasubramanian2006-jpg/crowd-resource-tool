import React from 'react';
import { 
  CheckCircle, 
  HelpCircle, 
  Clock, 
  HeartHandshake, 
  Flame, 
  ThumbsUp, 
  Info,
  X,
  Sparkles
} from 'lucide-react';

export default function ScoreBreakdown({ request, onClose }) {
  if (!request || !request.breakdown) return null;

  const { breakdown, totalScore, explanation, title, rank } = request;

  const factors = [
    {
      key: 'need',
      title: 'Community Need Level',
      weight: '40%',
      icon: HeartHandshake,
      color: 'emerald',
      bgColor: 'bg-emerald-500/10',
      borderColor: 'border-emerald-500/30',
      textColor: 'text-emerald-400',
      barColor: 'bg-emerald-500',
      data: breakdown.need
    },
    {
      key: 'urgency',
      title: 'Urgency Level',
      weight: '30%',
      icon: Flame,
      color: 'rose',
      bgColor: 'bg-rose-500/10',
      borderColor: 'border-rose-500/30',
      textColor: 'text-rose-400',
      barColor: 'bg-rose-500',
      data: breakdown.urgency
    },
    {
      key: 'communityVotes',
      title: 'Community Votes',
      weight: '20%',
      icon: ThumbsUp,
      color: 'blue',
      bgColor: 'bg-blue-500/10',
      borderColor: 'border-blue-500/30',
      textColor: 'text-blue-400',
      barColor: 'bg-blue-500',
      data: breakdown.communityVotes
    },
    {
      key: 'waitingTime',
      title: 'Queue Waiting Time',
      weight: '10%',
      icon: Clock,
      color: 'amber',
      bgColor: 'bg-amber-500/10',
      borderColor: 'border-amber-500/30',
      textColor: 'text-amber-400',
      barColor: 'bg-amber-500',
      data: breakdown.waitingTime
    }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-800 bg-slate-900/90 flex items-start justify-between">
          <div className="pr-4">
            <div className="flex items-center space-x-2 mb-1">
              {rank && (
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold text-xs border border-emerald-500/30">
                  Rank #{rank}
                </span>
              )}
              <span className="text-xs font-semibold text-slate-400 tracking-wider uppercase">
                Algorithm Explainability Panel
              </span>
            </div>
            <h2 className="text-xl font-bold text-white leading-snug">
              {title}
            </h2>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 overflow-y-auto space-y-6">
          
          {/* Total Score & Plain-English Explanation */}
          <div className="p-4 rounded-xl bg-gradient-to-br from-slate-800 to-slate-800/40 border border-slate-700/70">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-700/50">
              <div className="flex items-center space-x-3">
                <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-400">
                  <Sparkles className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-xs font-medium text-slate-400">Final Weighted Score</div>
                  <div className="text-3xl font-extrabold text-white">
                    {totalScore} <span className="text-base font-normal text-slate-400">/ 100</span>
                  </div>
                </div>
              </div>

              <div className="text-xs font-mono text-slate-300 bg-slate-900/80 px-3 py-2 rounded-lg border border-slate-700">
                Score = Need(40%) + Urgency(30%) + Votes(20%) + Time(10%)
              </div>
            </div>

            {/* Natural language explanation */}
            <div className="mt-3.5 flex items-start space-x-2.5 text-sm text-slate-300 leading-relaxed">
              <Info className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
              <p>{explanation}</p>
            </div>
          </div>

          {/* 4 Factor Breakdown Cards */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">
              Factor Breakdown & Calculations
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {factors.map(f => {
                const IconComponent = f.icon;
                const progressPct = Math.min(100, (f.data.score / f.data.maxPoints) * 100);

                return (
                  <div 
                    key={f.key}
                    className={`p-4 rounded-xl border ${f.borderColor} ${f.bgColor} flex flex-col justify-between`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <IconComponent className={`w-4 h-4 ${f.textColor}`} />
                          <span className="font-semibold text-sm text-slate-100">{f.title}</span>
                        </div>
                        <span className="text-xs font-bold px-2 py-0.5 rounded bg-slate-900/60 text-slate-300 border border-slate-700">
                          Weight: {f.weight}
                        </span>
                      </div>

                      {/* Formula & Raw inputs */}
                      <div className="space-y-1 my-2">
                        <div className="text-xs text-slate-400">
                          Raw Input: <span className="text-slate-200 font-medium">{f.data.rawInput}</span>
                        </div>
                        <div className="text-xs font-mono text-slate-300 bg-slate-950/60 px-2 py-1 rounded border border-slate-800">
                          {f.data.formula}
                        </div>
                      </div>
                    </div>

                    {/* Progress Bar & Score */}
                    <div className="mt-3">
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-slate-400">Contribution:</span>
                        <span className={`font-bold ${f.textColor}`}>
                          {f.data.score} / {f.data.maxPoints} pts
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-950/80 rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${f.barColor} rounded-full transition-all duration-500`}
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Mathematical Verification Note */}
          <div className="p-3 bg-slate-800/40 rounded-lg border border-slate-800 text-xs text-slate-400 flex items-center justify-between">
            <span>Formula verification:</span>
            <span className="font-mono text-slate-300">
              {breakdown.need.score} + {breakdown.urgency.score} + {breakdown.communityVotes.score} + {breakdown.waitingTime.score} = <strong className="text-emerald-400 font-bold">{totalScore}</strong>
            </span>
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/90 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-semibold transition-colors"
          >
            Close Breakdown
          </button>
        </div>

      </div>
    </div>
  );
}
