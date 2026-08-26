import React, { useState, useEffect } from 'react';
import { 
  Shield, 
  Bell, 
  AlertTriangle, 
  PlusCircle, 
  User, 
  Clock, 
  Activity,
  Radio
} from 'lucide-react';

export default function Topbar({ activeAlertsCount = 0, onOpenAddModal, onNavigate, activeTab, onLogout }) {
  const [timeStr, setTimeStr] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(now.toLocaleTimeString('en-IN', { hour12: false }) + ' IST');
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="h-16 bg-[#0B0F19]/90 backdrop-blur-md border-b border-gray-800 px-6 flex items-center justify-between sticky top-0 z-40">
      {/* Left: Branding & Command Center Title */}
      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-indigo-500 via-blue-600 to-cyan-500 p-0.5 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <div className="w-full h-full bg-[#0B0F19] rounded-[7px] flex items-center justify-center">
              <Shield className="w-5 h-5 text-cyan-400" />
            </div>
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-extrabold text-base tracking-wider text-white">CRIMEVISION<span className="text-cyan-400 font-normal ml-1">AI</span></span>
              <span className="text-[10px] bg-blue-950/80 border border-blue-700/50 text-blue-300 font-mono px-1.5 py-0.5 rounded">SIH26184</span>
            </div>
            <p className="text-[11px] text-gray-400 font-medium">Police Cyber Cell • Cash-Out Forecast Command</p>
          </div>
        </div>

        <div className="hidden lg:flex items-center h-6 w-px bg-gray-800 mx-2"></div>

        {/* Live Operational Status */}
        <div className="hidden lg:flex items-center space-x-2 text-xs">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
          </span>
          <span className="text-emerald-400 font-mono font-medium tracking-wide">SOC LIVE</span>
          <span className="text-gray-600 font-mono">•</span>
          <span className="text-gray-400 font-mono text-[11px]">CHENNAI CENTRAL SECTOR</span>
        </div>
      </div>

      {/* Right: Actions, Digital Clock, Alerts Bell, User Profile */}
      <div className="flex items-center space-x-4">
        {/* Quick Add Case */}
        <button
          onClick={onOpenAddModal}
          className="flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-xs font-semibold px-3.5 py-2 rounded-lg shadow-md shadow-cyan-900/30 transition-all active:scale-95"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Ingest Complaint</span>
        </button>

        {/* Digital Clock */}
        <div className="hidden md:flex items-center space-x-1.5 bg-gray-900/80 border border-gray-800 px-3 py-1.5 rounded-lg text-xs font-mono text-cyan-300">
          <Clock className="w-3.5 h-3.5 text-cyan-400" />
          <span>{timeStr || '16:00:00 IST'}</span>
        </div>

        {/* Alerts Bell */}
        <button
          onClick={() => onNavigate('alerts')}
          className={`relative p-2 rounded-lg border transition-all ${
            activeTab === 'alerts'
              ? 'bg-red-950/40 border-red-500/50 text-red-400 shadow-sm shadow-red-900/30'
              : 'bg-gray-900/80 border-gray-800 text-gray-300 hover:text-white hover:border-gray-700'
          }`}
          title="View Active Cyber Alerts"
        >
          <Bell className="w-4 h-4" />
          {activeAlertsCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white font-mono text-[10px] font-bold h-4 min-w-[16px] px-1 rounded-full flex items-center justify-center animate-pulse shadow-md shadow-red-600/50">
              {activeAlertsCount}
            </span>
          )}
        </button>

        {/* User Profile */}
        <div className="flex items-center space-x-2.5 pl-2 border-l border-gray-800">
          <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-cyan-400 font-bold text-xs">
            KR
          </div>
          <div className="hidden xl:block text-left">
            <p className="text-xs font-semibold text-gray-200">Insp. K. Ramanathan</p>
            <p className="text-[10px] text-cyan-400/90 font-mono">Cyber Crime Wing</p>
          </div>
          <button 
            onClick={onLogout}
            title="Logout"
            className="text-xs text-gray-400 hover:text-red-400 ml-1 transition-colors"
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}
