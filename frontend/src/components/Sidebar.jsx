import React from 'react';
import { 
  LayoutDashboard, 
  FolderKanban, 
  Cpu, 
  Flame, 
  ShieldAlert,
  Database,
  Radio,
  Sparkles
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, tag: 'Live SOC' },
  { id: 'cases', label: 'Case Management', icon: FolderKanban, tag: 'FIR/Complaints' },
  { id: 'prediction', label: 'Risk Prediction', icon: Cpu, tag: 'DBSCAN ML' },
  { id: 'heatmap', label: 'Risk Heatmap', icon: Flame, tag: 'Spatial Density' },
  { id: 'alerts', label: 'Alerts Feed', icon: ShieldAlert, tag: 'Real-Time' },
];

export default function Sidebar({ activeTab, onSelectTab, alertsCount = 0 }) {
  return (
    <aside className="w-64 bg-[#090D16] border-r border-gray-800 flex flex-col justify-between shrink-0 select-none">
      {/* Top Nav List */}
      <div className="p-4 space-y-1">
        <div className="px-3 pb-3 pt-1">
          <p className="text-[10px] font-mono tracking-widest text-gray-500 uppercase">Operations Navigation</p>
        </div>

        <nav className="space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all group relative ${
                  isActive
                    ? 'bg-blue-950/40 text-cyan-300 border border-blue-600/40 shadow-sm shadow-blue-900/20'
                    : 'text-gray-400 hover:text-gray-200 hover:bg-gray-900/60 border border-transparent'
                }`}
              >
                {/* Active Left Glow Indicator */}
                {isActive && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-cyan-400 rounded-r shadow-sm shadow-cyan-400"></span>
                )}

                <div className="flex items-center space-x-3">
                  <Icon className={`w-4 h-4 transition-colors ${
                    isActive ? 'text-cyan-400' : 'text-gray-500 group-hover:text-gray-300'
                  }`} />
                  <span className="tracking-wide text-xs font-semibold">{item.label}</span>
                </div>

                {item.id === 'alerts' && alertsCount > 0 ? (
                  <span className="bg-red-500/20 border border-red-500/40 text-red-400 text-[10px] font-mono px-2 py-0.5 rounded-full font-bold">
                    {alertsCount}
                  </span>
                ) : (
                  <span className="text-[10px] font-mono text-gray-600 group-hover:text-gray-500">
                    {item.tag}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Diagnostics / Engine Info Card */}
      <div className="p-4 border-t border-gray-800/80 bg-[#070A12]">
        <div className="p-3 rounded-lg bg-gray-900/90 border border-gray-800 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono text-gray-400 flex items-center space-x-1.5">
              <Sparkles className="w-3 h-3 text-cyan-400" />
              <span>DBSCAN ML Engine</span>
            </span>
            <span className="inline-block w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
          </div>

          <div className="space-y-1 text-[10px] font-mono text-gray-400">
            <div className="flex justify-between">
              <span>Haversine Epsilon:</span>
              <span className="text-cyan-300">1.5 km</span>
            </div>
            <div className="flex justify-between">
              <span>Temporal Half-life:</span>
              <span className="text-cyan-300">7.0 Days</span>
            </div>
            <div className="flex justify-between">
              <span>Target Region:</span>
              <span className="text-gray-300">Chennai Met.</span>
            </div>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between text-[10px] text-gray-500 font-mono">
          <span>v1.0.0 • SQLite Engine</span>
          <span className="text-emerald-400 flex items-center space-x-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            <span>SECURE</span>
          </span>
        </div>
      </div>
    </aside>
  );
}
