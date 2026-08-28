import React, { useState, useEffect } from 'react';
import { 
  FileSpreadsheet, 
  ShieldAlert, 
  Flame, 
  Bell, 
  TrendingUp, 
  PieChart as PieIcon, 
  Activity, 
  ExternalLink,
  ArrowUpRight,
  MapPin,
  RefreshCw
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  Legend 
} from 'recharts';
import StatCard from '../components/StatCard';
import LeafletMap from '../components/LeafletMap';
import { api } from '../services/api';
import { formatISTDateTime, getTimeElapsed } from '../utils/dateUtils';

const DONUT_COLORS = ['#EF4444', '#F59E0B', '#06B6D4', '#6366F1', '#10B981', '#EC4899', '#8B5CF6'];

export default function Dashboard({ onNavigate, onSelectCase }) {
  const [summary, setSummary] = useState({
    total_complaints: 0,
    high_risk_cases: 0,
    potential_hotspots: 0,
    active_alerts: 0,
    total_amount_defrauded: 0,
    simulated_freeze_requests: 0,
    avg_response_time_min: 14.8
  });

  const [trends, setTrends] = useState([]);
  const [breakdown, setBreakdown] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  const [hotspotData, setHotspotData] = useState({ heat_points: [], zones: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [sumRes, trendRes, breakRes, actRes, hotRes] = await Promise.all([
        api.getDashboardSummary(),
        api.getDashboardTrends(),
        api.getFraudBreakdown(),
        api.getRecentActivity(),
        api.getHotspots({ date_range: '30d' })
      ]);

      setSummary(sumRes);
      setTrends(trendRes);
      setBreakdown(breakRes);
      setRecentActivity(actRes);
      setHotspotData(hotRes);
    } catch (err) {
      console.error('Error loading dashboard data:', err);
      setError('Unable to fetch live SOC data from backend.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  return (
    <div className="p-6 space-y-6 max-w-[1700px] mx-auto">
      {/* Top Banner / Sector Status */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-gray-800/80">
        <div>
          <h2 className="text-xl font-extrabold text-white tracking-wide flex items-center space-x-2">
            <span>COMMAND DASHBOARD</span>
            <span className="text-xs font-mono font-normal text-cyan-400 bg-cyan-950/60 border border-cyan-800/60 px-2 py-0.5 rounded">
              CYBER CELL SECTOR 01
            </span>
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Real-time cash-withdrawal predictive analytics and threat monitoring for Greater Chennai jurisdiction.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={loadDashboardData}
            disabled={loading}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-gray-900 border border-gray-800 text-xs font-mono text-gray-300 hover:text-white hover:border-gray-700 transition-all"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-cyan-400' : ''}`} />
            <span>Sync SOC</span>
          </button>
          <button
            onClick={() => onNavigate('prediction')}
            className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg bg-blue-600/30 border border-blue-500/50 hover:bg-blue-600/40 text-cyan-300 text-xs font-semibold font-mono transition-all"
          >
            <span>Run ML Forecast</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-red-950/50 border border-red-500/50 text-red-300 text-xs font-mono">
          {error}
        </div>
      )}

      {/* 1. FOUR STAT CARDS (Restrained SOC Styling) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Complaints (Neutral) */}
        <StatCard
          title="Total Complaints"
          value={summary.total_complaints}
          subtext="Total FIR / NCRP cases ingested"
          icon={FileSpreadsheet}
          type="neutral"
          badge="TOTAL REPOSITORY"
        />

        {/* Card 2: High-Risk Cases (Critical Warning: Red) */}
        <StatCard
          title="High-Risk Cases"
          value={summary.high_risk_cases}
          subtext="Active high-velocity cashout threat"
          icon={ShieldAlert}
          type="critical"
          badge="CRITICAL"
        />

        {/* Card 3: Potential Hotspots (Warning: Amber) */}
        <StatCard
          title="Potential Hotspots"
          value={summary.potential_hotspots}
          subtext="High-density ATM cluster zones"
          icon={Flame}
          type="warning"
          badge="ATM HUBS"
        />

        {/* Card 4: Active Alerts (Critical Warning: Red) */}
        <StatCard
          title="Active Live Alerts"
          value={summary.active_alerts}
          subtext="Pending immediate patrol advisory"
          icon={Bell}
          type="critical"
          badge="ACTION REQ"
        />
      </div>

      {/* 2. SUMMARY MAP + TREND / BREAKDOWN GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 7 Cols: Interactive Summary Map */}
        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
              <h3 className="text-xs font-mono font-bold tracking-wider text-gray-200 uppercase">
                Real-Time Hotspot Density & Spatial Incidents
              </h3>
            </div>
            <button
              onClick={() => onNavigate('heatmap')}
              className="text-[11px] font-mono text-cyan-400 hover:text-cyan-300 flex items-center space-x-1"
            >
              <span>Expand Full Heatmap</span>
              <ExternalLink className="w-3 h-3" />
            </button>
          </div>

          <LeafletMap
            center={[13.0418, 80.2341]}
            zoom={11}
            height="440px"
            heatPoints={hotspotData.heat_points}
            zones={hotspotData.zones}
            mapMode="heatmap"
          />

          {/* Quick Zone Legend */}
          <div className="flex flex-wrap items-center gap-4 text-[11px] font-mono text-gray-400 pt-1">
            <div className="flex items-center space-x-1.5">
              <span className="w-3 h-3 rounded-full bg-red-500/30 border border-red-500 inline-block shadow-sm shadow-red-500/50"></span>
              <span>High Intensity (T. Nagar, Parrys, Anna Nagar)</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <span className="w-3 h-3 rounded-full bg-amber-500/30 border border-amber-500 inline-block"></span>
              <span>Medium Intensity (Guindy, Velachery)</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <span className="w-3 h-3 rounded-full bg-cyan-500/30 border border-cyan-500 inline-block"></span>
              <span>Incident Scatter</span>
            </div>
          </div>
        </div>

        {/* Right 5 Cols: Trend Chart & Category Breakdown Donut */}
        <div className="lg:col-span-5 space-y-6">
          {/* Trend Line Chart */}
          <div className="p-4 rounded-xl bg-[#111827]/90 border border-gray-800 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <TrendingUp className="w-4 h-4 text-cyan-400" />
                <h4 className="text-xs font-mono font-bold tracking-wider text-gray-200 uppercase">
                  14-Day Cyber Fraud Volume & High-Risk Surge
                </h4>
              </div>
              <span className="text-[10px] font-mono text-gray-500">Daily Ingestion</span>
            </div>

            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trends} margin={{ top: 5, right: 10, left: -25, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorComplaints" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#06B6D4" stopOpacity={0.0}/>
                    </linearGradient>
                    <linearGradient id="colorHighRisk" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#EF4444" stopOpacity={0.5}/>
                      <stop offset="95%" stopColor="#EF4444" stopOpacity={0.0}/>
                    </linearGradient>
                  </defs>
                  <XAxis 
                    dataKey="time_label" 
                    stroke="#4B5563" 
                    fontSize={10} 
                    fontFamily="monospace"
                    tickLine={false}
                  />
                  <YAxis 
                    stroke="#4B5563" 
                    fontSize={10} 
                    fontFamily="monospace"
                    tickLine={false}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#111827', 
                      borderColor: '#374151', 
                      borderRadius: '8px', 
                      fontSize: '11px',
                      fontFamily: 'monospace'
                    }}
                    itemStyle={{ color: '#E5E7EB' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="complaints" 
                    name="Total Cases" 
                    stroke="#06B6D4" 
                    strokeWidth={2}
                    fillOpacity={1} 
                    fill="url(#colorComplaints)" 
                  />
                  <Area 
                    type="monotone" 
                    dataKey="high_risk" 
                    name="High Risk" 
                    stroke="#EF4444" 
                    strokeWidth={2}
                    fillOpacity={1} 
                    fill="url(#colorHighRisk)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Donut Category Breakdown with Side Legend */}
          <div className="p-4 rounded-xl bg-[#111827]/90 border border-gray-800 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <PieIcon className="w-4 h-4 text-cyan-400" />
                <h4 className="text-xs font-mono font-bold tracking-wider text-gray-200 uppercase">
                  Modus Operandi Breakdown
                </h4>
              </div>
              <span className="text-[10px] font-mono text-gray-500">Distribution %</span>
            </div>

            <div className="flex items-center justify-between">
              {/* Donut */}
              <div className="h-44 w-44 shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={breakdown}
                      dataKey="count"
                      nameKey="fraud_type"
                      cx="50%"
                      cy="50%"
                      innerRadius={42}
                      outerRadius={68}
                      paddingAngle={3}
                    >
                      {breakdown.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={DONUT_COLORS[index % DONUT_COLORS.length]} stroke="#111827" strokeWidth={2} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#111827', 
                        borderColor: '#374151', 
                        borderRadius: '8px', 
                        fontSize: '11px',
                        fontFamily: 'monospace'
                      }}
                      itemStyle={{ color: '#E5E7EB' }}
                      formatter={(val, name) => [`${val} cases`, name]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Side Legend */}
              <div className="flex-1 pl-3 space-y-1.5 text-xs font-mono max-h-44 overflow-y-auto">
                {breakdown.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between text-[11px]">
                    <div className="flex items-center space-x-2 truncate">
                      <span 
                        className="w-2 h-2 rounded-full shrink-0" 
                        style={{ backgroundColor: DONUT_COLORS[idx % DONUT_COLORS.length] }}
                      ></span>
                      <span className="text-gray-300 truncate">{item.fraud_type}</span>
                    </div>
                    <span className="text-gray-400 font-bold ml-2">{item.percentage}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>


      {/* 3. RECENT ACTIVITY FEED */}
      <div className="p-4 rounded-xl bg-[#111827]/90 border border-gray-800 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Activity className="w-4 h-4 text-cyan-400" />
            <h4 className="text-xs font-mono font-bold tracking-wider text-gray-200 uppercase">
              Live Cyber Ingestion & Threat Stream
            </h4>
          </div>
          <button
            onClick={() => onNavigate('cases')}
            className="text-[11px] font-mono text-cyan-400 hover:text-cyan-300 flex items-center space-x-1"
          >
            <span>View All Records</span>
            <ArrowUpRight className="w-3 h-3" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {recentActivity.slice(0, 6).map((act) => {
            const isHigh = act.risk_level === 'HIGH';
            return (
              <div
                key={act.id}
                onClick={() => onSelectCase && onSelectCase(act.id)}
                className="p-3 rounded-lg bg-gray-900/80 border border-gray-800 hover:border-cyan-500/40 hover:bg-gray-900 transition-all cursor-pointer space-y-1.5 group"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-cyan-400 group-hover:underline">
                    {act.id}
                  </span>
                  <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded ${
                    isHigh ? 'bg-red-950/80 text-red-300 border border-red-800/60' : 'bg-amber-950/80 text-amber-300 border border-amber-800/60'
                  }`}>
                    {act.risk_level}
                  </span>
                </div>

                <div className="text-xs font-semibold text-gray-200 truncate">
                  {act.title}
                </div>
                
                <div className="text-[11px] text-gray-400 truncate">
                  {act.subtitle}
                </div>

                <div className="flex items-center justify-between text-[10px] font-mono text-gray-500 pt-1 border-t border-gray-800">
                  <span className="text-amber-400 font-bold">₹{Number(act.amount || 0).toLocaleString()}</span>
                  <div className="flex items-center space-x-1.5">
                    <span className="text-cyan-400">{formatISTDateTime(act.timestamp)}</span>
                    <span>•</span>
                    <span className="text-gray-400">{getTimeElapsed(act.timestamp)}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
