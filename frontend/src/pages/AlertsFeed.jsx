import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, 
  Send, 
  Building, 
  CheckCircle2, 
  Clock, 
  Search, 
  Filter, 
  Cpu, 
  ExternalLink, 
  RefreshCw,
  AlertTriangle,
  Info
} from 'lucide-react';
import { api } from '../services/api';

const STATUS_FILTERS = ['ALL', 'UNREAD', 'INVESTIGATING', 'ADVISORY_SENT', 'RESOLVED'];

export default function AlertsFeed({ onNavigate, onSelectCaseForPrediction, onSelectCaseForDetails, onRefreshAlertsCount }) {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [actionSuccess, setActionSuccess] = useState(null);

  const fetchAlerts = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getAlerts({
        status: statusFilter !== 'ALL' ? statusFilter : undefined,
        limit: 50
      });
      setAlerts(data);
    } catch (err) {
      console.error('Failed to load alerts:', err);
      setError('Unable to fetch live high-risk alert stream from backend.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, [statusFilter]);

  const handleAction = async (alertId, actionType) => {
    try {
      const res = await api.executeAlertAction(alertId, actionType);
      setActionSuccess(res.message);
      // Refresh alert status in place
      setAlerts((prev) =>
        prev.map((a) => (a.id === alertId ? { ...a, status: res.new_status } : a))
      );
      if (onRefreshAlertsCount) onRefreshAlertsCount();
      setTimeout(() => setActionSuccess(null), 5000);
    } catch (err) {
      console.error('Action failed:', err);
      alert('Action execution failed: ' + err.message);
    }
  };


  const getTimeElapsed = (timestamp) => {
    if (!timestamp) return 'Recent';
    const diffMs = new Date() - new Date(timestamp);
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} hr ago`;
    return `${Math.floor(diffHours / 24)} days ago`;
  };

  return (
    <div className="p-6 space-y-6 max-w-[1700px] mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-gray-800/80">
        <div>
          <h2 className="text-xl font-extrabold text-white tracking-wide flex items-center space-x-2">
            <ShieldAlert className="w-5 h-5 text-red-400 animate-pulse" />
            <span>REAL-TIME HIGH-RISK ALERTS FEED</span>
            <span className="text-xs font-mono font-normal text-red-400 bg-red-950/60 border border-red-800/60 px-2 py-0.5 rounded">
              TACTICAL PRIORITY
            </span>
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Automated cyber cell notifications for cases crossing high-velocity cashout threat thresholds.
          </p>
        </div>

        <button
          onClick={fetchAlerts}
          disabled={loading}
          className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-gray-900 border border-gray-800 text-xs font-mono text-gray-300 hover:text-white transition-all self-start md:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-cyan-400' : ''}`} />
          <span>Refresh Alerts</span>
        </button>
      </div>

      {/* Decision-Support System Notice */}
      <div className="p-3.5 rounded-xl bg-blue-950/30 border border-blue-800/50 text-xs font-mono text-cyan-300 flex items-start space-x-3">
        <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <span className="font-bold text-white">Advisory Decision-Support Mode:</span> CrimeVision AI generates prioritized advisories for police cyber cells. Action buttons transmit simulated notices to NPCI / Core Banking freeze portals and PCR patrol units without direct core banking write access.
        </div>
      </div>

      {actionSuccess && (
        <div className="p-3.5 rounded-xl bg-emerald-950/60 border border-emerald-500/50 text-emerald-300 text-xs font-mono flex items-center space-x-2.5 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex items-center space-x-2 pb-1 overflow-x-auto">
        <span className="text-xs font-mono text-gray-400 mr-2">Filter Queue:</span>
        {STATUS_FILTERS.map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`px-3 py-1.5 text-xs font-mono rounded-lg transition-all ${
              statusFilter === st
                ? 'bg-red-950/70 border border-red-500/50 text-red-300 font-bold shadow-sm'
                : 'bg-gray-900 border border-gray-800 text-gray-400 hover:text-white'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {/* Alerts Stream List */}
      <div className="space-y-3">
        {loading ? (
          <div className="py-16 text-center text-gray-500 font-mono text-xs">
            <span className="inline-block w-5 h-5 border-2 border-red-500 border-t-transparent rounded-full animate-spin mr-2"></span>
            Syncing tactical alerts queue...
          </div>
        ) : alerts.length === 0 ? (
          <div className="p-12 rounded-xl bg-[#111827]/80 border border-gray-800 text-center text-gray-400 font-mono text-xs">
            No active alerts in this status filter.
          </div>
        ) : (
          alerts.map((alertItem) => {
            const isUnread = alertItem.status === 'UNREAD';
            const isCritical = alertItem.risk_level === 'CRITICAL' || alertItem.risk_level === 'HIGH';

            return (
              <div
                key={alertItem.id}
                className={`p-5 rounded-2xl bg-[#111827]/90 border ${
                  isUnread ? 'border-red-500/50 shadow-lg shadow-red-950/20' : 'border-gray-800'
                } transition-all space-y-3`}
              >
                {/* Alert Card Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center space-x-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-extrabold ${
                      isCritical ? 'bg-red-950 text-red-300 border border-red-500/50' : 'bg-amber-950 text-amber-300 border border-amber-500/50'
                    }`}>
                      {alertItem.risk_level} THREAT
                    </span>

                    <button
                      onClick={() => onSelectCaseForDetails(alertItem.complaint_id)}
                      className="font-mono text-xs font-bold text-cyan-400 hover:underline flex items-center space-x-1"
                    >
                      <span>{alertItem.complaint_id}</span>
                      <ExternalLink className="w-3 h-3 text-cyan-400" />
                    </button>

                    <span className="text-gray-600 font-mono">•</span>

                    <span className="text-xs font-sans font-bold text-gray-200">
                      {alertItem.title}
                    </span>
                  </div>

                  <div className="flex items-center space-x-2 text-xs font-mono text-gray-400">
                    <Clock className="w-3.5 h-3.5 text-gray-500" />
                    <span>{getTimeElapsed(alertItem.timestamp)}</span>
                    <span className="px-2 py-0.5 rounded bg-gray-900 border border-gray-800 text-[10px] text-gray-300">
                      {alertItem.status}
                    </span>
                  </div>
                </div>

                {/* Details Narrative */}
                <p className="text-xs text-gray-300 font-sans leading-relaxed">
                  {alertItem.details || 'High-probability ATM cashout threat flagged by DBSCAN spatial model.'}
                </p>

                {/* Bottom Meta & Action Buttons */}
                <div className="pt-2 border-t border-gray-800/80 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs font-mono">
                  <div className="flex items-center space-x-4 text-gray-400 text-[11px]">
                    {alertItem.predicted_zone && (
                      <span>
                        <span className="text-gray-500">Predicted Zone:</span> <strong className="text-red-400">{alertItem.predicted_zone}</strong>
                      </span>
                    )}
                    {alertItem.amount && (
                      <span>
                        <span className="text-gray-500">Defrauded:</span> <strong className="text-amber-400">₹{Number(alertItem.amount).toLocaleString()}</strong>
                      </span>
                    )}
                  </div>

                  {/* Advisory Actions */}
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => handleAction(alertItem.id, 'SIMULATE_FREEZE_REQUEST')}
                      className="px-3 py-1.5 rounded-lg bg-amber-950/60 hover:bg-amber-900/80 border border-amber-500/40 text-amber-300 text-[11px] font-bold transition-colors flex items-center space-x-1.5"
                      title="Transmit simulated freeze request notice"
                    >
                      <Building className="w-3 h-3" />
                      <span>Simulate Freeze Request</span>
                    </button>

                    <button
                      onClick={() => handleAction(alertItem.id, 'DISPATCH_PATROL')}
                      className="px-3 py-1.5 rounded-lg bg-blue-950/60 hover:bg-blue-900/80 border border-blue-500/40 text-cyan-300 text-[11px] font-bold transition-colors flex items-center space-x-1.5"
                    >
                      <Send className="w-3 h-3" />
                      <span>Simulate Patrol Alert</span>
                    </button>

                    <button
                      onClick={() => onSelectCaseForPrediction(alertItem.complaint_id)}
                      className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-[11px] font-bold transition-all flex items-center space-x-1"
                    >
                      <Cpu className="w-3 h-3" />
                      <span>View ML Prediction</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
