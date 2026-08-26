import React from 'react';

export default function StatCard({ 
  title, 
  value, 
  subtext, 
  icon: Icon, 
  type = 'neutral', // 'neutral', 'warning', 'critical', 'info'
  badge
}) {
  // Restrained professional SOC styling
  const typeConfig = {
    neutral: {
      badgeBg: 'bg-gray-800/80',
      badgeBorder: 'border-gray-700',
      iconColor: 'text-gray-300',
      accentBorder: 'hover:border-gray-700',
      valueColor: 'text-white',
    },
    critical: {
      badgeBg: 'bg-red-950/50',
      badgeBorder: 'border-red-500/40',
      iconColor: 'text-red-400',
      accentBorder: 'hover:border-red-500/50',
      valueColor: 'text-red-400',
    },
    warning: {
      badgeBg: 'bg-amber-950/50',
      badgeBorder: 'border-amber-500/40',
      iconColor: 'text-amber-400',
      accentBorder: 'hover:border-amber-500/50',
      valueColor: 'text-amber-300',
    },
    info: {
      badgeBg: 'bg-cyan-950/40',
      badgeBorder: 'border-cyan-500/40',
      iconColor: 'text-cyan-400',
      accentBorder: 'hover:border-cyan-500/50',
      valueColor: 'text-cyan-300',
    }
  };

  const cfg = typeConfig[type] || typeConfig.neutral;

  return (
    <div className={`p-4 rounded-xl bg-[#111827]/90 border border-gray-800 ${cfg.accentBorder} transition-all duration-200 shadow-sm shadow-black/40`}>
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-mono font-semibold tracking-wider text-gray-400 uppercase">
          {title}
        </span>
        {Icon && (
          <div className={`p-2 rounded-lg ${cfg.badgeBg} border ${cfg.badgeBorder}`}>
            <Icon className={`w-4 h-4 ${cfg.iconColor}`} />
          </div>
        )}
      </div>

      <div className="mt-3 flex items-baseline space-x-2">
        <span className={`text-2xl font-extrabold tracking-tight ${cfg.valueColor}`}>
          {typeof value === 'number' ? value.toLocaleString() : value}
        </span>
        {badge && (
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-gray-800 text-gray-300 border border-gray-700">
            {badge}
          </span>
        )}
      </div>

      {subtext && (
        <p className="mt-1.5 text-[11px] text-gray-400 font-mono">
          {subtext}
        </p>
      )}
    </div>
  );
}
