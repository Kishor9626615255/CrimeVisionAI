import React from 'react';

export default function RiskGauge({ score = 0, level = 'MEDIUM', label = 'Threat Velocity Score' }) {
  // Clamp score between 0 and 100
  const validScore = Math.min(100, Math.max(0, Number(score) || 0));
  
  // Calculate SVG arc parameters (240 deg arc)
  const radius = 68;
  const strokeWidth = 10;
  const circumference = 2 * Math.PI * radius;
  const arcLength = circumference * 0.75; // 270 degree arc
  const strokeDashoffset = arcLength - (arcLength * validScore) / 100;

  // Determine color theme
  const isHigh = level === 'HIGH' || validScore >= 80;
  const isMed = level === 'MEDIUM' || (validScore >= 60 && !isHigh);

  const colors = isHigh 
    ? { stroke: '#EF4444', text: 'text-red-400', bg: 'bg-red-950/30', border: 'border-red-500/40', glow: 'shadow-red-500/30' }
    : isMed 
      ? { stroke: '#F59E0B', text: 'text-amber-400', bg: 'bg-amber-950/30', border: 'border-amber-500/40', glow: 'shadow-amber-500/30' }
      : { stroke: '#06B6D4', text: 'text-cyan-400', bg: 'bg-cyan-950/30', border: 'border-cyan-500/40', glow: 'shadow-cyan-500/30' };

  return (
    <div className={`flex flex-col items-center justify-center p-5 rounded-2xl bg-[#111827]/90 border ${colors.border} shadow-lg ${colors.glow}`}>
      <div className="relative w-44 h-44 flex items-center justify-center">
        {/* SVG Circular Gauge */}
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 160 160">
          {/* Background Track */}
          <circle
            cx="80"
            cy="80"
            r={radius}
            stroke="#1F2937"
            strokeWidth={strokeWidth}
            fill="transparent"
            strokeDasharray={arcLength}
            strokeDashoffset="0"
            strokeLinecap="round"
          />
          {/* Animated Value Arc */}
          <circle
            cx="80"
            cy="80"
            r={radius}
            stroke={colors.stroke}
            strokeWidth={strokeWidth}
            fill="transparent"
            strokeDasharray={arcLength}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            style={{
              transition: 'stroke-dashoffset 1.2s cubic-bezier(0.4, 0, 0.2, 1)',
              filter: `drop-shadow(0 0 8px ${colors.stroke})`
            }}
          />
        </svg>

        {/* Center Score & Risk Badge */}
        <div className="absolute flex flex-col items-center justify-center text-center">
          <span className={`text-4xl font-extrabold font-mono tracking-tight ${colors.text}`}>
            {validScore}
          </span>
          <span className="text-[10px] text-gray-500 font-mono">/ 100</span>
          
          <div className="mt-1">
            <span className={`text-[11px] font-mono font-extrabold px-2 py-0.5 rounded-full ${colors.bg} ${colors.text} border ${colors.border}`}>
              {level} RISK
            </span>
          </div>
        </div>
      </div>

      <div className="mt-2 text-center">
        <p className="text-xs font-semibold text-gray-300 uppercase tracking-wider">{label}</p>
        <p className="text-[10px] font-mono text-gray-500 mt-0.5">
          {isHigh ? 'High Cash-Out Urgency • Rapid Interception Recommended' : isMed ? 'Moderate Velocity • ATM Monitoring Recommended' : 'Low Velocity • Standard Queue'}
        </p>
      </div>
    </div>
  );
}
