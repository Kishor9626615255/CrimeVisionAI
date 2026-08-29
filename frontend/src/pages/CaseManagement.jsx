import React, { useState, useEffect } from 'react';
import { 
  FolderKanban, 
  Search, 
  Filter, 
  PlusCircle, 
  Cpu, 
  ChevronRight, 
  ChevronLeft,
  X, 
  MapPin, 
  Building, 
  DollarSign, 
  Calendar, 
  ShieldAlert, 
  CheckCircle2, 
  Clock,
  ArrowUpDown
} from 'lucide-react';
import { api } from '../services/api';
import { formatISTDateTime, formatISTTime } from '../utils/dateUtils';

const STATUS_OPTIONS = ['ALL', 'NEW', 'INVESTIGATING', 'PATROL_DISPATCHED', 'ADVISORY_ISSUED', 'RESOLVED'];
const RISK_OPTIONS = ['ALL', 'HIGH', 'MEDIUM', 'LOW'];
const FRAUD_OPTIONS = [
  'ALL',
  'Part-Time Job / Task Scam',
  'Digital Arrest (CBI/Customs Scam)',
  'Crypto & Stock Investment Scam',
  'Instant Loan App Extortion',
  'Electricity Bill / KYC Phishing',
  'Credit Card Upgrade Vishing',
  'Matrimonial / Romance Scam'
];

export default function CaseManagement({ onOpenAddModal, onRunPredictionForCase, initialSelectedCaseId = null }) {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const pageSize = 100;

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [riskFilter, setRiskFilter] = useState('ALL');
  const [fraudFilter, setFraudFilter] = useState('ALL');

  // Selected Case Drawer
  const [selectedCase, setSelectedCase] = useState(null);
  const [drawerLoading, setDrawerLoading] = useState(false);
  const [cachedPrediction, setCachedPrediction] = useState(null);

  const fetchCases = async (page = currentPage) => {
    try {
      setLoading(true);
      setError(null);
      const offset = (page - 1) * pageSize;
      const res = await api.getComplaints({
        search: search || undefined,
        status: statusFilter,
        risk_level: riskFilter,
        fraud_type: fraudFilter,
        limit: pageSize,
        offset: offset
      });
      
      if (Array.isArray(res)) {
        setComplaints(res);
        setTotalCount(res.length);
        setTotalPages(1);
      } else {
        setComplaints(res.items || []);
        setTotalCount(res.total || 0);
        setTotalPages(res.total_pages || 1);
      }
    } catch (err) {
      console.error('Failed to load complaints:', err);
      setError('Unable to load case records from database.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setCurrentPage(1);
    fetchCases(1);
  }, [statusFilter, riskFilter, fraudFilter]);

  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > totalPages || loading) return;
    setCurrentPage(newPage);
    fetchCases(newPage);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchCases(1);
  };

  const startIdx = totalCount === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endIdx = Math.min(currentPage * pageSize, totalCount);

  const openCaseDetails = async (caseItem) => {
    setSelectedCase(caseItem);
    setDrawerLoading(true);
    setCachedPrediction(null);
    try {
      // Try fetching existing prediction record
      const pred = await api.getPrediction(caseItem.id);
      setCachedPrediction(pred);
    } catch {
      setCachedPrediction(null);
    } finally {
      setDrawerLoading(false);
    }
  };

  // If initial case ID passed from other pages (e.g. alerts or dashboard), open it
  useEffect(() => {
    const checkAndOpenCase = async () => {
      if (initialSelectedCaseId) {
        // First try to find in already loaded complaints
        const found = complaints.find(c => c.id === initialSelectedCaseId);
        if (found) {
          openCaseDetails(found);
        } else {
          // Fetch case details from api
          try {
            const fetchedCase = await api.getComplaint(initialSelectedCaseId);
            if (fetchedCase) {
              openCaseDetails(fetchedCase);
            }
          } catch (err) {
            console.error('Failed to fetch initial case details:', err);
          }
        }
      }
    };
    checkAndOpenCase();
  }, [initialSelectedCaseId, complaints]);

  const getRiskBadge = (level) => {
    if (level === 'HIGH') {
      return (
        <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-red-950/80 text-red-300 border border-red-500/40">
          HIGH RISK
        </span>
      );
    }
    if (level === 'MEDIUM') {
      return (
        <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-amber-950/80 text-amber-300 border border-amber-500/40">
          MEDIUM RISK
        </span>
      );
    }
    return (
      <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-cyan-950/80 text-cyan-300 border border-cyan-500/40">
        LOW RISK
      </span>
    );
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      NEW: 'bg-blue-950 text-blue-300 border-blue-700/50',
      INVESTIGATING: 'bg-amber-950 text-amber-300 border-amber-700/50',
      PATROL_DISPATCHED: 'bg-purple-950 text-purple-300 border-purple-700/50',
      ADVISORY_ISSUED: 'bg-emerald-950 text-emerald-300 border-emerald-700/50',
      RESOLVED: 'bg-gray-800 text-gray-400 border-gray-700'
    };
    return (
      <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold border ${statusMap[status] || 'bg-gray-800 text-gray-300'}`}>
        {status}
      </span>
    );
  };

  return (
    <div className="p-6 space-y-6 max-w-[1700px] mx-auto">
      {/* Top Title & Quick Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-gray-800/80">
        <div>
          <h2 className="text-xl font-extrabold text-white tracking-wide flex items-center space-x-2">
            <span>CASE MANAGEMENT & REPOSITORY</span>
            <span className="text-xs font-mono font-normal text-cyan-400 bg-cyan-950/60 border border-cyan-800/60 px-2.5 py-0.5 rounded">
              Showing {totalCount > 0 ? `${startIdx}-${endIdx}` : '0'} of {totalCount}
            </span>
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Ingest, search, filter, and inspect cyber fraud FIR complaints with mule link analysis.
          </p>
        </div>

        <button
          onClick={onOpenAddModal}
          className="flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-xs font-bold px-4 py-2 rounded-lg shadow-lg shadow-cyan-900/30 transition-all self-start md:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Ingest New Case FIR</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="p-4 rounded-xl bg-[#111827]/90 border border-gray-800 space-y-3">
        <form onSubmit={handleSearchSubmit} className="flex flex-col lg:flex-row gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Case ID, Victim name, Mule ID, Locality, Modus Operandi..."
              className="w-full pl-10 pr-4 py-2 bg-gray-900 border border-gray-700 rounded-lg text-xs text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500 font-mono"
            />
          </div>

          {/* Status Filter */}
          <div className="flex items-center space-x-2">
            <span className="text-xs font-mono text-gray-400 shrink-0">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-gray-900 border border-gray-700 rounded-lg px-2.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-500 font-mono"
            >
              {STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
          </div>

          {/* Risk Filter */}
          <div className="flex items-center space-x-2">
            <span className="text-xs font-mono text-gray-400 shrink-0">Risk:</span>
            <select
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value)}
              className="bg-gray-900 border border-gray-700 rounded-lg px-2.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-500 font-mono"
            >
              {RISK_OPTIONS.map((rk) => (
                <option key={rk} value={rk}>{rk}</option>
              ))}
            </select>
          </div>

          {/* Fraud Type Filter */}
          <div className="flex items-center space-x-2">
            <span className="text-xs font-mono text-gray-400 shrink-0">Modus:</span>
            <select
              value={fraudFilter}
              onChange={(e) => setFraudFilter(e.target.value)}
              className="bg-gray-900 border border-gray-700 rounded-lg px-2.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-500 font-mono max-w-[200px]"
            >
              {FRAUD_OPTIONS.map((fo) => (
                <option key={fo} value={fo}>{fo}</option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="px-4 py-2 bg-gray-800 hover:bg-gray-700 border border-gray-700 text-xs font-mono text-cyan-400 font-semibold rounded-lg transition-colors"
          >
            Apply Filters
          </button>
        </form>
      </div>

      {/* Case Records Table */}
      <div className="rounded-xl bg-[#111827]/90 border border-gray-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-[#0B0F19] text-gray-400 border-b border-gray-800 text-[11px] uppercase tracking-wider">
              <tr>
                <th className="py-3.5 px-4 font-semibold">Case Reference</th>
                <th className="py-3.5 px-4 font-semibold">Timestamp</th>
                <th className="py-3.5 px-4 font-semibold">Modus Operandi</th>
                <th className="py-3.5 px-4 font-semibold">Amount (INR)</th>
                <th className="py-3.5 px-4 font-semibold">Mule Account ID</th>
                <th className="py-3.5 px-4 font-semibold">Victim Locality</th>
                <th className="py-3.5 px-4 font-semibold">Risk Level</th>
                <th className="py-3.5 px-4 font-semibold">Status</th>
                <th className="py-3.5 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800 text-gray-300">
              {loading ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-gray-500">
                    <span className="inline-block w-5 h-5 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin mr-2"></span>
                    Loading cybercrime records from repository...
                  </td>
                </tr>
              ) : complaints.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-gray-500">
                    No matching complaint cases found. Try adjusting search filters.
                  </td>
                </tr>
              ) : (
                complaints.map((c) => {
                  const dateStr = formatISTDateTime(c.complaint_time);

                  return (
                    <tr
                      key={c.id}
                      onClick={() => openCaseDetails(c)}
                      className="hover:bg-gray-900/80 cursor-pointer transition-colors group"
                    >
                      {/* Case ID */}
                      <td className="py-3.5 px-4 font-bold text-cyan-400 group-hover:underline">
                        {c.id}
                      </td>

                      {/* Date */}
                      <td className="py-3.5 px-4 text-gray-400">
                        {dateStr}
                      </td>

                      {/* Modus */}
                      <td className="py-3.5 px-4 text-gray-200 font-sans font-medium max-w-[200px] truncate">
                        {c.fraud_type}
                      </td>

                      {/* Amount */}
                      <td className="py-3.5 px-4 font-bold text-amber-400">
                        ₹{Number(c.amount).toLocaleString()}
                      </td>

                      {/* Mule Account */}
                      <td className="py-3.5 px-4 text-cyan-300">
                        {c.mule_account_id}
                      </td>

                      {/* Locality */}
                      <td className="py-3.5 px-4 text-gray-400 truncate max-w-[150px]">
                        {c.victim_location_name || 'Chennai'}
                      </td>

                      {/* Risk */}
                      <td className="py-3.5 px-4">
                        {getRiskBadge(c.risk_level)}
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4">
                        {getStatusBadge(c.status)}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onRunPredictionForCase(c.id);
                          }}
                          className="px-2.5 py-1 rounded bg-blue-950 hover:bg-blue-900 border border-blue-700/50 text-cyan-300 text-[11px] font-mono font-semibold transition-all inline-flex items-center space-x-1"
                        >
                          <Cpu className="w-3 h-3" />
                          <span>ML Forecast</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls Bar */}
        <div className="p-4 bg-[#0B0F19] border-t border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-mono text-gray-400">
          <div>
            Showing <span className="font-bold text-white">{startIdx}</span> to <span className="font-bold text-white">{endIdx}</span> of <span className="font-bold text-cyan-400">{totalCount}</span> cases
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage <= 1 || loading}
              className="px-3 py-1.5 rounded-lg bg-gray-900 border border-gray-700 text-gray-300 hover:text-white hover:border-gray-600 disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center space-x-1"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Previous</span>
            </button>

            <div className="px-3 py-1.5 rounded-lg bg-gray-950 border border-gray-800 text-gray-300 font-bold">
              Page {currentPage} of {totalPages}
            </div>

            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage >= totalPages || loading}
              className="px-3 py-1.5 rounded-lg bg-gray-900 border border-gray-700 text-gray-300 hover:text-white hover:border-gray-600 disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center space-x-1"
            >
              <span>Next</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>


      {/* CASE DETAILS SIDE DRAWER */}
      {selectedCase && (
        <div className="fixed inset-y-0 right-0 z-50 w-full max-w-xl bg-[#111827] border-l border-gray-800 shadow-2xl overflow-y-auto animate-in slide-in-from-right duration-200">
          {/* Drawer Header */}
          <div className="p-6 bg-[#0B0F19] border-b border-gray-800 sticky top-0 z-10 flex items-center justify-between">
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <span className="text-sm font-extrabold text-cyan-400 font-mono">{selectedCase.id}</span>
                {getRiskBadge(selectedCase.risk_level)}
                {getStatusBadge(selectedCase.status)}
              </div>
              <h3 className="text-sm font-bold text-white font-sans">{selectedCase.fraud_type}</h3>
            </div>
            <button
              onClick={() => setSelectedCase(null)}
              className="p-1.5 text-gray-400 hover:text-white rounded-lg hover:bg-gray-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Drawer Content */}
          <div className="p-6 space-y-6">
            {/* Primary Action Banner */}
            <div className="p-4 rounded-xl bg-gradient-to-r from-blue-950/60 to-cyan-950/60 border border-cyan-500/30 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-cyan-300 font-mono">DBSCAN Withdrawal Forecasting</p>
                <p className="text-[11px] text-gray-400 mt-0.5">Run spatial clustering & transit velocity model</p>
              </div>
              <button
                onClick={() => onRunPredictionForCase(selectedCase.id)}
                className="px-4 py-2 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-xs font-bold rounded-lg shadow-md shadow-cyan-900/40 flex items-center space-x-1.5 font-mono"
              >
                <Cpu className="w-4 h-4" />
                <span>Run Forecast</span>
              </button>
            </div>

            {/* Active Forecast Summary (if available) */}
            {cachedPrediction && cachedPrediction.predicted_zones && cachedPrediction.predicted_zones.length > 0 && (
              <div className="p-3.5 rounded-xl bg-blue-950/40 border border-cyan-500/40 space-y-2 font-mono">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-cyan-300">Active ML Forecast</span>
                  <span className="text-amber-400 font-extrabold">{cachedPrediction.overall_risk_score} / 100 ({cachedPrediction.overall_risk_level})</span>
                </div>
                <div className="text-[11px] text-gray-300">
                  <span className="text-gray-400">Primary Cash-Out Zone:</span> <strong className="text-red-400">{cachedPrediction.predicted_zones[0].zone_name}</strong> ({cachedPrediction.predicted_zones[0].confidence_score}% Confidence)
                </div>
              </div>
            )}


            {/* Financial & Complaint Overview */}
            <div className="p-4 rounded-xl bg-gray-900/80 border border-gray-800 space-y-3">
              <h4 className="text-xs font-mono font-bold text-gray-300 uppercase tracking-wider flex items-center space-x-2">
                <DollarSign className="w-3.5 h-3.5 text-amber-400" />
                <span>Financial & FIR Ingestion Metrics</span>
              </h4>

              <div className="grid grid-cols-2 gap-3 text-xs font-mono">
                <div className="p-2.5 rounded bg-gray-950 border border-gray-800">
                  <span className="text-gray-500 text-[10px] block">DEFRAUDED AMOUNT</span>
                  <span className="text-amber-400 font-extrabold text-base">
                    ₹{Number(selectedCase.amount).toLocaleString()}
                  </span>
                </div>
                <div className="p-2.5 rounded bg-gray-950 border border-gray-800">
                  <span className="text-gray-500 text-[10px] block">COMPLAINT TIME (IST)</span>
                  <span className="text-gray-200 font-bold">
                    {formatISTDateTime(selectedCase.complaint_time, { month: 'short', day: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            </div>

            {/* Mule Account Forensic Link */}
            <div className="p-4 rounded-xl bg-gray-900/80 border border-gray-800 space-y-3">
              <h4 className="text-xs font-mono font-bold text-gray-300 uppercase tracking-wider flex items-center space-x-2">
                <Building className="w-3.5 h-3.5 text-cyan-400" />
                <span>Beneficiary Mule Account Intelligence</span>
              </h4>

              <div className="space-y-2 text-xs font-mono">
                <div className="flex justify-between py-1 border-b border-gray-800">
                  <span className="text-gray-400">Account ID:</span>
                  <span className="text-cyan-300 font-bold">{selectedCase.mule_account_id}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-gray-800">
                  <span className="text-gray-400">Beneficiary Bank:</span>
                  <span className="text-gray-200">{selectedCase.mule_bank_name || 'State Bank of India'}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-gray-400">Computed Risk Score:</span>
                  <span className="text-red-400 font-bold">{selectedCase.risk_score} / 100</span>
                </div>
              </div>
            </div>

            {/* Victim Origin Geo Information */}
            <div className="p-4 rounded-xl bg-gray-900/80 border border-gray-800 space-y-3">
              <h4 className="text-xs font-mono font-bold text-gray-300 uppercase tracking-wider flex items-center space-x-2">
                <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                <span>Victim Origin Coordinates</span>
              </h4>

              <div className="space-y-2 text-xs font-mono">
                <div className="flex justify-between py-1 border-b border-gray-800">
                  <span className="text-gray-400">Locality:</span>
                  <span className="text-gray-200">{selectedCase.victim_location_name}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-gray-800">
                  <span className="text-gray-400">Geo Coordinates:</span>
                  <span className="text-gray-300">{selectedCase.victim_lat.toFixed(4)} N, {selectedCase.victim_lng.toFixed(4)} E</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-gray-400">Complainant Contact:</span>
                  <span className="text-gray-300">{selectedCase.victim_phone || 'Confidential'}</span>
                </div>
              </div>
            </div>

            {/* Ground Truth Section (if resolved) */}
            {selectedCase.actual_withdrawal_lat && (
              <div className="p-4 rounded-xl bg-emerald-950/30 border border-emerald-500/40 space-y-3">
                <h4 className="text-xs font-mono font-bold text-emerald-300 uppercase tracking-wider flex items-center space-x-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Ground Truth Resolved Interception Record</span>
                </h4>
                <div className="space-y-1.5 text-xs font-mono text-gray-300">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Actual Withdrawal Zone:</span>
                    <span className="text-emerald-300 font-bold">{selectedCase.actual_withdrawal_location_name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">ATM Terminal:</span>
                    <span className="text-gray-200">{selectedCase.actual_withdrawal_atm}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Withdrawal Time:</span>
                    <span className="text-gray-200">{formatISTTime(selectedCase.actual_withdrawal_time)}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
