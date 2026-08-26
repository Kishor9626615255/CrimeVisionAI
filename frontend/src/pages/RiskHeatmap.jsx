import React, { useState, useEffect } from 'react';
import { 
  Flame, 
  Filter, 
  Layers, 
  MapPin, 
  Calendar, 
  ShieldAlert, 
  DollarSign, 
  Clock, 
  RefreshCw,
  Building,
  Info
} from 'lucide-react';
import LeafletMap from '../components/LeafletMap';
import { api } from '../services/api';

const DATE_RANGES = [
  { id: '24h', label: 'Last 24 Hours' },
  { id: '7d', label: 'Last 7 Days' },
  { id: '30d', label: 'Last 30 Days' },
  { id: 'all', label: 'All-Time Historical' },
];

const FRAUD_TYPES = [
  'ALL',
  'Part-Time Job / Task Scam',
  'Digital Arrest (CBI/Customs Scam)',
  'Crypto & Stock Investment Scam',
  'Instant Loan App Extortion',
  'Electricity Bill / KYC Phishing',
  'Credit Card Upgrade Vishing',
  'Matrimonial / Romance Scam'
];

const RISK_LEVELS = ['ALL', 'HIGH', 'MEDIUM', 'LOW'];

export default function RiskHeatmap({ onSelectCase }) {
  const [hotspotData, setHotspotData] = useState({ heat_points: [], zones: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters
  const [dateRange, setDateRange] = useState('30d');
  const [fraudType, setFraudType] = useState('ALL');
  const [riskLevel, setRiskLevel] = useState('ALL');
  const [mapMode, setMapMode] = useState('heatmap'); // 'heatmap' or 'zones'

  // Selected Zone for Inspection Drawer
  const [selectedZone, setSelectedZone] = useState(null);

  const loadHotspots = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getHotspots({
        date_range: dateRange,
        fraud_type: fraudType,
        risk_level: riskLevel
      });
      setHotspotData(data);
    } catch (err) {
      console.error('Failed to load heatmap data:', err);
      setError('Unable to fetch spatial heatmap coordinates from backend.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHotspots();
  }, [dateRange, fraudType, riskLevel]);

  return (
    <div className="p-6 space-y-6 max-w-[1700px] mx-auto">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-2 border-b border-gray-800/80">
        <div>
          <h2 className="text-xl font-extrabold text-white tracking-wide flex items-center space-x-2">
            <Flame className="w-5 h-5 text-red-500 animate-pulse" />
            <span>SPATIAL RISK HEATMAP & WITHDRAWAL DENSITY</span>
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Full-spectrum geospatial intelligence visualizing high-frequency ATM cashout clusters across Chennai.
          </p>
        </div>

        {/* Map Mode Toggle & Refresh */}
        <div className="flex items-center space-x-3">
          <div className="flex items-center bg-gray-900 border border-gray-700 p-1 rounded-lg">
            <button
              onClick={() => setMapMode('heatmap')}
              className={`px-3 py-1 text-xs font-mono font-semibold rounded-md transition-all ${
                mapMode === 'heatmap' ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-400 hover:text-white'
              }`}
            >
              Density Heatmap
            </button>
            <button
              onClick={() => setMapMode('zones')}
              className={`px-3 py-1 text-xs font-mono font-semibold rounded-md transition-all ${
                mapMode === 'zones' ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-400 hover:text-white'
              }`}
            >
              Hotspot Hubs
            </button>
          </div>

          <button
            onClick={loadHotspots}
            disabled={loading}
            className="p-2 bg-gray-900 border border-gray-700 rounded-lg text-gray-300 hover:text-white hover:border-gray-600 transition-all"
            title="Refresh Map Points"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-cyan-400' : ''}`} />
          </button>
        </div>
      </div>

      {/* Multidimensional Filter Toolbar */}
      <div className="p-4 rounded-xl bg-[#111827]/90 border border-gray-800 flex flex-wrap items-center justify-between gap-4">
        {/* Date Range Selector */}
        <div className="flex items-center space-x-2">
          <Calendar className="w-4 h-4 text-cyan-400" />
          <span className="text-xs font-mono text-gray-400">Timeline:</span>
          <div className="flex items-center bg-gray-900 border border-gray-800 rounded-lg p-0.5">
            {DATE_RANGES.map((dr) => (
              <button
                key={dr.id}
                onClick={() => setDateRange(dr.id)}
                className={`px-2.5 py-1 text-[11px] font-mono rounded-md transition-all ${
                  dateRange === dr.id ? 'bg-cyan-950 text-cyan-300 border border-cyan-700/60 font-bold' : 'text-gray-400 hover:text-white'
                }`}
              >
                {dr.label}
              </button>
            ))}
          </div>
        </div>

        {/* Modus Operandi Filter */}
        <div className="flex items-center space-x-2">
          <Filter className="w-4 h-4 text-cyan-400" />
          <span className="text-xs font-mono text-gray-400">Modus:</span>
          <select
            value={fraudType}
            onChange={(e) => setFraudType(e.target.value)}
            className="bg-gray-900 border border-gray-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-500 font-mono max-w-[200px]"
          >
            {FRAUD_TYPES.map((ft) => (
              <option key={ft} value={ft}>{ft}</option>
            ))}
          </select>
        </div>

        {/* Risk Level Filter */}
        <div className="flex items-center space-x-2">
          <ShieldAlert className="w-4 h-4 text-red-400" />
          <span className="text-xs font-mono text-gray-400">Risk:</span>
          <select
            value={riskLevel}
            onChange={(e) => setRiskLevel(e.target.value)}
            className="bg-gray-900 border border-gray-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-500 font-mono"
          >
            {RISK_LEVELS.map((rl) => (
              <option key={rl} value={rl}>{rl}</option>
            ))}
          </select>
        </div>

        {/* Density Metric Tag */}
        <div className="text-xs font-mono text-cyan-400 bg-cyan-950/60 border border-cyan-800/60 px-3 py-1 rounded-lg">
          Active Points: <span className="font-bold text-white">{hotspotData.heat_points ? hotspotData.heat_points.length : 0}</span>
        </div>
      </div>

      {/* Main Full-Screen Leaflet Interactive Map */}
      <div className="relative">
        <LeafletMap
          center={[13.0418, 80.2341]}
          zoom={12}
          height="650px"
          heatPoints={hotspotData.heat_points}
          zones={hotspotData.zones}
          mapMode={mapMode}
          selectedZone={selectedZone}
          onSelectZone={(zone) => setSelectedZone(zone)}
        />

        {/* Floating Hotspot Legend & Inspector Drawer */}
        <div className="absolute bottom-6 left-6 z-20 max-w-sm bg-[#090D16]/95 backdrop-blur-md border border-gray-800 rounded-xl p-4 shadow-2xl space-y-3 pointer-events-auto">
          <div className="flex items-center justify-between pb-2 border-b border-gray-800">
            <span className="text-xs font-mono font-bold text-gray-200 uppercase tracking-wider">
              Density Intensity Spectrum
            </span>
            <span className="text-[10px] font-mono text-cyan-400">Chennai Core</span>
          </div>

          <div className="space-y-2 text-xs font-mono">
            {/* Color Gradient Bar */}
            <div className="h-3 w-full rounded-full bg-gradient-to-r from-cyan-500 via-amber-500 to-red-500 shadow-inner"></div>
            
            <div className="flex justify-between text-[10px] text-gray-400">
              <span className="text-cyan-400">Low Scatter</span>
              <span className="text-amber-400">Medium Cluster</span>
              <span className="text-red-400">High Concentration</span>
            </div>
          </div>

          <div className="pt-2 border-t border-gray-800/80 text-[11px] text-gray-400 font-mono leading-relaxed">
            <p>
              Click any cluster hub on the map to inspect ATM density, jurisdictional cyber cell, and total defrauded sums.
            </p>
          </div>
        </div>

        {/* Selected Zone Inspector Popup Card (if selected) */}
        {selectedZone && (
          <div className="absolute top-6 right-6 z-20 w-80 bg-[#111827]/95 backdrop-blur-md border border-cyan-500/50 rounded-xl p-4 shadow-2xl space-y-3 pointer-events-auto animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-2 border-b border-gray-800">
              <h4 className="text-xs font-bold text-white font-sans truncate">{selectedZone.name}</h4>
              <button
                onClick={() => setSelectedZone(null)}
                className="text-gray-400 hover:text-white text-xs font-mono"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2 text-xs font-mono">
              <div className="flex justify-between">
                <span className="text-gray-400">Cash-Out Incidents:</span>
                <span className="text-cyan-300 font-bold">{selectedZone.total_cases}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Cumulative Defrauded:</span>
                <span className="text-amber-400 font-bold">₹{Number(selectedZone.total_amount).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Dominant Modus:</span>
                <span className="text-gray-200 truncate max-w-[150px]">{selectedZone.top_fraud_type}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Surveillance Radius:</span>
                <span className="text-gray-300">{selectedZone.radius_meters}m</span>
              </div>
            </div>

            <button
              onClick={() => setSelectedZone(null)}
              className="w-full py-1.5 bg-gray-800 hover:bg-gray-700 text-cyan-300 text-xs font-mono rounded-lg transition-colors"
            >
              Close Inspector
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
