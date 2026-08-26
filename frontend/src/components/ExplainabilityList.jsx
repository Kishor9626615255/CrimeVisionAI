import React from 'react';
import { ShieldAlert, Zap, MapPin, DollarSign, Network, HelpCircle } from 'lucide-react';

export default function ExplainabilityList({ factors = [] }) {
  if (!factors || factors.length === 0) {
    return (
      <div className="p-4 rounded-xl bg-gray-900/60 border border-gray-800 text-center text-xs text-gray-500 font-mono">
        Run ML prediction analysis to generate forensic explainability factors.
      </div>
    );
  }

  const getFactorIcon = (title) => {
    const t = title.toLowerCase();
    if (t.includes('mule') || t.includes('network')) return Network;
    if (t.includes('dbscan') || t.includes('density') || t.includes('spatial') || t.includes('proximity')) return MapPin;
    if (t.includes('velocity') || t.includes('modus')) return Zap;
    if (t.includes('amount') || t.includes('magnitude') || t.includes('financial')) return DollarSign;
    return ShieldAlert;
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-mono font-bold tracking-wider text-gray-300 uppercase flex items-center space-x-2">
          <span className="w-1.5 h-3.5 bg-cyan-400 rounded-sm"></span>
          <span>Forensic Explainability Vectors (Top Drivers)</span>
        </h4>
        <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/60 border border-cyan-800/60 px-2 py-0.5 rounded">
          {factors.length} Active Signals
        </span>
      </div>

      <div className="grid grid-cols-1 gap-2.5">
        {factors.map((factor, idx) => {
          const Icon = getFactorIcon(factor.title);
          const isHigh = factor.impact === 'HIGH';
          const isMed = factor.impact === 'MEDIUM';

          const badgeClasses = isHigh
            ? 'bg-red-950/80 text-red-300 border-red-500/40'
            : isMed
              ? 'bg-amber-950/80 text-amber-300 border-amber-500/40'
              : 'bg-cyan-950/80 text-cyan-300 border-cyan-500/40';

          const borderClasses = isHigh
            ? 'border-red-900/40 hover:border-red-600/40'
            : isMed
              ? 'border-amber-900/40 hover:border-amber-600/40'
              : 'border-gray-800 hover:border-cyan-700/40';

          return (
            <div
              key={idx}
              className={`p-3 rounded-xl bg-[#111827]/80 border ${borderClasses} transition-all duration-150 flex items-start space-x-3`}
            >
              <div className={`p-2 rounded-lg shrink-0 ${isHigh ? 'bg-red-950/50 text-red-400' : isMed ? 'bg-amber-950/50 text-amber-400' : 'bg-cyan-950/50 text-cyan-400'}`}>
                <Icon className="w-4 h-4" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-gray-200 truncate">{factor.title}</span>
                  <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${badgeClasses} shrink-0`}>
                    {factor.impact} IMPACT
                  </span>
                </div>
                <p className="text-[11px] text-gray-400 mt-1 leading-relaxed">
                  {factor.description}
                </p>
                {factor.score_contribution && (
                  <div className="mt-1.5 flex items-center space-x-2 text-[10px] font-mono text-gray-500">
                    <span>Feature Weight Contribution:</span>
                    <span className="text-cyan-300 font-bold">+{factor.score_contribution}%</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
