import React, { useState, useEffect } from 'react';
import { 
  Cpu, 
  Sparkles, 
  MapPin, 
  Clock, 
  ShieldAlert, 
  Building, 
  Send, 
  CheckCircle2, 
  RotateCw, 
  ChevronRight,
  Info,
  Radio
} from 'lucide-react';
import RiskGauge from '../components/RiskGauge';
import ExplainabilityList from '../components/ExplainabilityList';
import LeafletMap from '../components/LeafletMap';
import { api } from '../services/api';

export default function RiskPrediction({ preSelectedCaseId = null, onNavigate }) {
  const [complaints, setComplaints] = useState([]);
  const [selectedCaseId, setSelectedCaseId] = useState(preSelectedCaseId || '');
  const [currentCase, setCurrentCase] = useState(null);

  // Prediction Execution States
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisStep, setAnalysisStep] = useState(0);
  const [predictionData, setPredictionData] = useState(null);
  const [error, setError] = useState(null);

  // Simulated Action confirmation states
  const [actionNotice, setActionNotice] = useState(null);

  const ANALYSIS_STEPS = [
    'Ingesting complaint telemetry and victim geo-coordinates...',
    'Matching historical DBSCAN spatial clusters across Chennai...',
    'Applying exponential time-decay weighting (half-life: 7.0d)...',
    'Cross-referencing mule account recidivism network graph...',
    'Synthesizing Top-5 predicted withdrawal zones and SOP advisories...'
  ];

  // When the preSelectedCaseId prop changes (e.g. browser back/forward),
  // update our local selectedCaseId to match.
  useEffect(() => {
    if (preSelectedCaseId && preSelectedCaseId !== selectedCaseId) {
      setSelectedCaseId(preSelectedCaseId);
    }
  }, [preSelectedCaseId]);

  // Load cases list for dropdown selector
  useEffect(() => {
    const loadCases = async () => {
      try {
        const res = await api.getComplaints({ limit: 40 });
        const list = Array.isArray(res) ? res : (res?.items || []);
        const targetId = preSelectedCaseId || '';

        // Check if the target case is in the loaded list
        const foundInList = list.find(c => c.id === targetId);

        if (!foundInList && targetId) {
          // Case not in first-40: fetch it directly from the API and prepend
          try {
            const fetchedCase = await api.getComplaint(targetId);
            if (fetchedCase) {
              const mergedList = [fetchedCase, ...list];
              setComplaints(mergedList);
              setSelectedCaseId(fetchedCase.id);
              setCurrentCase(fetchedCase);
              return;
            }
          } catch (fetchErr) {
            console.error('Failed to fetch specific case for prediction:', fetchErr);
          }
        }

        setComplaints(list);
        if (!targetId && list.length > 0) {
          setSelectedCaseId(list[0].id);
          setCurrentCase(list[0]);
        } else if (targetId) {
          const found = list.find(c => c.id === targetId);
          if (found) setCurrentCase(found);
        }
      } catch (err) {
        console.error('Failed to load cases:', err);
      }
    };
    loadCases();
  }, []);

  // Update current case and trigger analysis when selectedCaseId changes
  useEffect(() => {
    if (!selectedCaseId) return;

    const found = complaints.find(c => c.id === selectedCaseId);
    if (found) {
      setCurrentCase(found);
      // Automatically fetch or run prediction
      handleRunAnalysis(found.id);
    } else if (complaints.length === 0) {
      // Complaints not loaded yet – wait for loadCases to resolve
      return;
    } else {
      // Case not found in list; fetch directly from API, add to list, then run
      const fetchAndRun = async () => {
        try {
          const fetchedCase = await api.getComplaint(selectedCaseId);
          if (fetchedCase) {
            setComplaints(prev => {
              // Avoid duplicates
              if (prev.find(c => c.id === fetchedCase.id)) return prev;
              return [fetchedCase, ...prev];
            });
            setCurrentCase(fetchedCase);
            handleRunAnalysis(fetchedCase.id);
          }
        } catch (err) {
          console.error('Could not fetch case for prediction:', err);
        }
      };
      fetchAndRun();
    }
  }, [selectedCaseId, complaints]);

  const handleRunAnalysis = async (caseIdToRun = selectedCaseId) => {
    if (!caseIdToRun) return;
    setIsAnalyzing(true);
    setError(null);
    setPredictionData(null);
    setActionNotice(null);

    // Multi-step animated progress simulation for realistic forensic feel
    for (let i = 0; i < ANALYSIS_STEPS.length; i++) {
      setAnalysisStep(i);
      await new Promise(r => setTimeout(r, 280));
    }

    try {
      const result = await api.runPrediction(caseIdToRun);
      setPredictionData(result);
    } catch (err) {
      console.error('Prediction analysis failed:', err);
      setError(err.message || 'ML Prediction Engine encountered an error.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSimulatePatrolAlert = async (zone) => {
    try {
      if (currentCase) {
        await api.updateComplaintStatus(currentCase.id, 'PATROL_DISPATCHED');
        setCurrentCase(prev => ({ ...prev, status: 'PATROL_DISPATCHED' }));
      }
    } catch (err) {
      console.error('Failed to update status:', err);
    }
    setActionNotice({
      type: 'PATROL',
      message: `Simulated Patrol Advisory dispatched to ${zone.police_jurisdiction} for immediate surveillance of ${zone.zone_name} ATMs.`
    });
  };

  const handleSimulateFreezeNotice = async () => {
    if (!currentCase) return;
    try {
      await api.updateComplaintStatus(currentCase.id, 'ADVISORY_ISSUED');
      setCurrentCase(prev => ({ ...prev, status: 'ADVISORY_ISSUED' }));
    } catch (err) {
      console.error('Failed to update status:', err);
    }
    setActionNotice({
      type: 'FREEZE',
      message: `Simulated 1930 / NPCI Account Freeze Request transmitted for Mule Account ${currentCase.mule_account_id} (${currentCase.mule_bank_name}).`
    });
  };


  return (
    <div className="p-6 space-y-6 max-w-[1700px] mx-auto">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-gray-800/80">
        <div>
          <h2 className="text-xl font-extrabold text-white tracking-wide flex items-center space-x-2">
            <span>ML CASH-WITHDRAWAL PREDICTION & FORENSICS</span>
            <span className="text-xs font-mono font-normal text-cyan-400 bg-cyan-950/60 border border-cyan-800/60 px-2 py-0.5 rounded">
              DBSCAN + TIME DECAY
            </span>
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Select a cybercrime complaint to forecast high-probability ATM cash-out zones and generate forensic explainability factors.
          </p>
        </div>

        {/* Case Selector Dropdown & Run Button */}
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2 bg-gray-900 border border-gray-700 rounded-lg px-3 py-1.5">
            <span className="text-xs font-mono text-gray-400 shrink-0">Select Case:</span>
            <select
              value={selectedCaseId}
              onChange={(e) => setSelectedCaseId(e.target.value)}
              className="bg-transparent text-xs font-mono text-cyan-300 font-bold focus:outline-none max-w-[220px]"
            >
              {complaints.map((c) => (
                <option key={c.id} value={c.id} className="bg-gray-900 text-white">
                  {c.id} - ₹{Number(c.amount).toLocaleString()} ({c.fraud_type.substring(0, 16)}...)
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={() => handleRunAnalysis(selectedCaseId)}
            disabled={isAnalyzing}
            className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-xs font-bold font-mono rounded-lg shadow-lg shadow-cyan-900/30 transition-all active:scale-95"
          >
            <Cpu className={`w-4 h-4 ${isAnalyzing ? 'animate-spin' : ''}`} />
            <span>{isAnalyzing ? 'Analyzing...' : 'Execute ML Model'}</span>
          </button>
        </div>
      </div>

      {/* Action Notification Alert (if simulated) */}
      {actionNotice && (
        <div className="p-3.5 rounded-xl bg-cyan-950/50 border border-cyan-500/40 text-cyan-300 text-xs font-mono flex items-center justify-between animate-in fade-in">
          <div className="flex items-center space-x-2.5">
            <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>{actionNotice.message}</span>
          </div>
          <button
            onClick={() => setActionNotice(null)}
            className="text-[11px] text-gray-400 hover:text-white underline ml-4 shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Multi-Step Tactical Scanning Loader */}
      {isAnalyzing && (
        <div className="p-6 rounded-2xl bg-[#111827]/95 border border-cyan-500/40 shadow-2xl space-y-4 animate-pulse">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <span className="relative flex h-3.5 w-3.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-cyan-500"></span>
              </span>
              <span className="font-mono text-sm font-bold text-cyan-300">
                FORENSIC ML PIPELINE IN PROGRESS...
              </span>
            </div>
            <span className="text-xs font-mono text-gray-400">Step {analysisStep + 1} of {ANALYSIS_STEPS.length}</span>
          </div>

          <p className="text-xs font-mono text-gray-300 pl-6">
            &gt; {ANALYSIS_STEPS[analysisStep]}
          </p>

          <div className="w-full bg-gray-800 h-1.5 rounded-full overflow-hidden">
            <div 
              className="bg-gradient-to-r from-blue-500 to-cyan-400 h-full transition-all duration-300"
              style={{ width: `${((analysisStep + 1) / ANALYSIS_STEPS.length) * 100}%` }}
            ></div>
          </div>
        </div>
      )}

      {/* Main Grid: Prediction Results + Explainability + Interactive Map */}
      {predictionData && currentCase && (
        <div className="space-y-6">
          {/* Top Row: Case Context Bar + Risk Gauge + Top Summary */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left 4 Cols: Risk Score Gauge Card */}
            <div className="lg:col-span-4">
              <RiskGauge
                score={predictionData.overall_risk_score}
                level={predictionData.overall_risk_level}
                label="Mule Cash-Out Velocity Risk"
              />
            </div>

            {/* Right 8 Cols: Case Context Summary & Quick Advisory Dispatch */}
            <div className="lg:col-span-8 p-5 rounded-2xl bg-[#111827]/90 border border-gray-800 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center justify-between pb-2 border-b border-gray-800">
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-extrabold text-cyan-400 font-mono">{currentCase.id}</span>
                    <span className="text-gray-500">•</span>
                    <span className="text-xs font-semibold text-gray-200 font-sans">{currentCase.fraud_type}</span>
                  </div>
                  <span className="text-xs font-mono font-bold text-amber-400">
                    ₹{Number(currentCase.amount).toLocaleString()}
                  </span>
                </div>

                <p className="text-xs text-gray-300 font-sans mt-3 leading-relaxed">
                  {predictionData.summary_text}
                </p>

                {/* Case Metadata Pills */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mt-4 text-xs font-mono">
                  <div className="p-2 rounded-lg bg-gray-900/90 border border-gray-800">
                    <span className="text-gray-500 text-[10px] block">MULE ACCOUNT</span>
                    <span className="text-cyan-300 font-bold">{currentCase.mule_account_id}</span>
                  </div>
                  <div className="p-2 rounded-lg bg-gray-900/90 border border-gray-800">
                    <span className="text-gray-500 text-[10px] block">BENEFICIARY BANK</span>
                    <span className="text-gray-300">{currentCase.mule_bank_name || 'SBI'}</span>
                  </div>
                  <div className="p-2 rounded-lg bg-gray-900/90 border border-gray-800">
                    <span className="text-gray-500 text-[10px] block">VICTIM ORIGIN</span>
                    <span className="text-gray-300 truncate block">{currentCase.victim_location_name}</span>
                  </div>
                </div>
              </div>

              {/* Tactical Actions Buttons */}
              <div className="pt-3 border-t border-gray-800 flex flex-wrap items-center gap-3">
                <button
                  onClick={handleSimulateFreezeNotice}
                  className="px-3.5 py-2 bg-amber-950/70 hover:bg-amber-900 border border-amber-500/50 text-amber-300 text-xs font-mono font-bold rounded-lg transition-all flex items-center space-x-1.5"
                >
                  <Building className="w-3.5 h-3.5" />
                  <span>Simulate Freeze Request (NPCI)</span>
                </button>

                <button
                  onClick={() => handleSimulatePatrolAlert(predictionData.predicted_zones[0])}
                  className="px-3.5 py-2 bg-blue-950/70 hover:bg-blue-900 border border-blue-500/50 text-cyan-300 text-xs font-mono font-bold rounded-lg transition-all flex items-center space-x-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Simulate Patrol Alert (#1 Zone)</span>
                </button>
              </div>
            </div>
          </div>

          {/* Middle Row: Ranked Top-5 Predicted Zones vs Interactive Map */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left 6 Cols: Ranked Top-5 Predicted Zones */}
            <div className="lg:col-span-6 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-mono font-bold tracking-wider text-gray-200 uppercase flex items-center space-x-2">
                  <span className="w-1.5 h-3.5 bg-red-500 rounded-sm"></span>
                  <span>Top-5 Predicted Cash-Withdrawal Zones</span>
                </h3>
                <span className="text-[10px] font-mono text-gray-400">Ranked by Confidence %</span>
              </div>

              <div className="space-y-3">
                {predictionData.predicted_zones.map((zone) => {
                  const isTop = zone.rank === 1;
                  const rankColor = isTop ? 'text-red-400 border-red-500/50 bg-red-950/40' : zone.rank <= 3 ? 'text-amber-400 border-amber-500/50 bg-amber-950/40' : 'text-cyan-400 border-cyan-500/50 bg-cyan-950/40';

                  return (
                    <div
                      key={zone.rank}
                      className={`p-4 rounded-xl bg-[#111827]/90 border ${isTop ? 'border-red-500/40 shadow-lg shadow-red-950/30' : 'border-gray-800'} transition-all hover:border-cyan-500/40 space-y-2`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2.5">
                          <span className={`w-7 h-7 rounded-lg border font-mono font-extrabold text-xs flex items-center justify-center ${rankColor}`}>
                            #{zone.rank}
                          </span>
                          <div>
                            <h4 className="text-xs font-bold text-white font-sans">{zone.zone_name}</h4>
                            <p className="text-[10px] font-mono text-gray-400">Distance: {zone.dist_km != null ? Number(zone.dist_km).toFixed(1) : (zone.distance_km != null ? Number(zone.distance_km).toFixed(1) : '0.0')} km from victim origin</p>
                          </div>
                        </div>

                        <div className="text-right font-mono">
                          <span className="text-sm font-extrabold text-cyan-300">{zone.confidence_score}%</span>
                          <span className="text-[10px] text-gray-500 block">PROBABILITY</span>
                        </div>
                      </div>

                      {/* Estimated Window & ATMs */}
                      <div className="p-2 rounded-lg bg-gray-950 border border-gray-800 text-[11px] font-mono space-y-1">
                        <div className="flex items-center space-x-1 text-amber-300">
                          <Clock className="w-3 h-3 text-amber-400" />
                          <span>{zone.estimated_window}</span>
                        </div>
                        <div className="text-gray-400 text-[10px]">
                          <span className="text-gray-500 font-semibold">Priority ATMs:</span> {zone.nearest_atms.slice(0, 3).join(' • ')}
                        </div>
                      </div>

                      {/* Action & Patrol Unit */}
                      <div className="flex items-center justify-between pt-1 text-[10px] font-mono">
                        <span className="text-gray-400 truncate max-w-[320px]">
                          <span className="text-cyan-400 font-semibold">Jurisdiction:</span> {zone.police_jurisdiction}
                        </span>
                        <button
                          onClick={() => handleSimulatePatrolAlert(zone)}
                          className="px-2 py-1 bg-gray-800 hover:bg-gray-700 text-cyan-300 rounded border border-gray-700 transition-colors shrink-0"
                        >
                          Alert Unit
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right 6 Cols: Tactical Visual Map */}
            <div className="lg:col-span-6 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-mono font-bold tracking-wider text-gray-200 uppercase flex items-center space-x-2">
                  <span className="w-1.5 h-3.5 bg-cyan-400 rounded-sm"></span>
                  <span>Spatial Transit Vector & Hotspot Radius</span>
                </h3>
                <span className="text-[10px] font-mono text-cyan-400">Victim Origin ➔ Top 5 Hotspots</span>
              </div>

              <LeafletMap
                center={[currentCase.victim_lat, currentCase.victim_lng]}
                zoom={12}
                height="560px"
                predictionData={predictionData}
                victimLocation={{
                  lat: currentCase.victim_lat,
                  lng: currentCase.victim_lng,
                  name: currentCase.victim_location_name
                }}
                mapMode="prediction"
              />
            </div>
          </div>

          {/* Bottom Row: Forensic Explainability Factors List */}
          <div className="p-5 rounded-2xl bg-[#111827]/90 border border-gray-800">
            <ExplainabilityList factors={predictionData.explainability} />
          </div>
        </div>
      )}
    </div>
  );
}
