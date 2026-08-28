import React, { useState, useEffect } from 'react';
import { X, Plus, Sparkles, MapPin, Building, DollarSign, User, Phone, CheckCircle2, Clock, Radio, RotateCcw } from 'lucide-react';
import { getISTInputString } from '../utils/dateUtils';

const CHENNAI_LOCALITIES = [
  { name: 'Mylapore (Luz Church Rd)', lat: 13.0368, lng: 80.2676 },
  { name: 'Nungambakkam (Sterling Rd)', lat: 13.0594, lng: 80.2425 },
  { name: 'Kilpauk (Ormes Rd)', lat: 13.0784, lng: 80.2420 },
  { name: 'Porur (Mount Poonamallee Rd)', lat: 13.0382, lng: 80.1565 },
  { name: 'Alwarpet (TTK Road)', lat: 13.0334, lng: 80.2505 },
  { name: 'Chromepet (GST Road)', lat: 12.9516, lng: 80.1462 },
  { name: 'Perambur (Paper Mills Rd)', lat: 13.1075, lng: 80.2337 },
  { name: 'Ashok Nagar (11th Avenue)', lat: 13.0354, lng: 80.2117 },
  { name: 'Velachery (Vijaya Nagar)', lat: 12.9780, lng: 80.2210 },
  { name: 'Anna Nagar (Shanthi Colony)', lat: 13.0850, lng: 80.2101 },
];

const FRAUD_TYPES = [
  'Part-Time Job / Task Scam',
  'Digital Arrest (CBI/Customs Scam)',
  'Crypto & Stock Investment Scam',
  'Instant Loan App Extortion',
  'Electricity Bill / KYC Phishing',
  'Credit Card Upgrade Vishing',
  'Matrimonial / Romance Scam'
];

const INDIAN_BANKS = [
  'State Bank of India',
  'HDFC Bank',
  'ICICI Bank',
  'Axis Bank',
  'Punjab National Bank',
  'Canara Bank',
  'Kotak Mahindra Bank',
  'Indian Bank'
];

const DEMO_PRESETS = [
  {
    title: 'Digital Arrest (₹7.5L)',
    desc: 'High-Urgency CBI Impersonation with repeat mule',
    data: {
      victim_name: 'Dr. S. Rangarajan',
      victim_phone: '+91 98401 88442',
      victim_location_name: 'Kilpauk (Ormes Rd)',
      victim_lat: 13.0784,
      victim_lng: 80.2420,
      mule_account_id: 'MULE-SBIN-10024',
      mule_bank_name: 'State Bank of India',
      amount: 750000,
      fraud_type: 'Digital Arrest (CBI/Customs Scam)'
    }
  },
  {
    title: 'Telegram Task Scam (₹1.8L)',
    desc: 'Fast cash-out window via commercial ATM',
    data: {
      victim_name: 'Pooja Sundaram',
      victim_phone: '+91 97909 33211',
      victim_location_name: 'Porur (Mount Poonamallee Rd)',
      victim_lat: 13.0382,
      victim_lng: 80.1565,
      mule_account_id: 'MULE-HDFC-10063',
      mule_bank_name: 'HDFC Bank',
      amount: 180000,
      fraud_type: 'Part-Time Job / Task Scam'
    }
  },
  {
    title: 'Stock Trading Scam (₹4.2L)',
    desc: 'High amount layering across IT corridor',
    data: {
      victim_name: 'Karthik Narayanan',
      victim_phone: '+91 94440 55198',
      victim_location_name: 'Velachery (Vijaya Nagar)',
      victim_lat: 12.9780,
      victim_lng: 80.2210,
      mule_account_id: 'MULE-ICIC-10012',
      mule_bank_name: 'ICICI Bank',
      amount: 420000,
      fraud_type: 'Crypto & Stock Investment Scam'
    }
  }
];

export default function AddComplaintModal({ isOpen, onClose, onCreated }) {
  const [formData, setFormData] = useState({
    victim_name: '',
    victim_phone: '',
    victim_location_name: CHENNAI_LOCALITIES[0].name,
    victim_lat: CHENNAI_LOCALITIES[0].lat,
    victim_lng: CHENNAI_LOCALITIES[0].lng,
    mule_account_id: 'MULE-SBIN-10024',
    mule_bank_name: 'State Bank of India',
    amount: 150000,
    fraud_type: FRAUD_TYPES[0],
  });

  const [isLiveTime, setIsLiveTime] = useState(true);
  const [incidentTime, setIncidentTime] = useState(() => getISTInputString(new Date()));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Live-updating clock when modal is open and in live mode
  useEffect(() => {
    if (!isOpen) return;

    if (isLiveTime) {
      setIncidentTime(getISTInputString(new Date()));
      const interval = setInterval(() => {
        setIncidentTime(getISTInputString(new Date()));
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [isOpen, isLiveTime]);

  if (!isOpen) return null;

  const handleLocalityChange = (e) => {
    const locName = e.target.value;
    const found = CHENNAI_LOCALITIES.find((l) => l.name === locName);
    if (found) {
      setFormData({
        ...formData,
        victim_location_name: found.name,
        victim_lat: found.lat,
        victim_lng: found.lng,
      });
    }
  };

  const loadPreset = (preset) => {
    setFormData({
      ...preset.data,
    });
    setIsLiveTime(true);
    setIncidentTime(getISTInputString(new Date()));
    setError(null);
  };

  const handleTimeChange = (e) => {
    setIsLiveTime(false);
    setIncidentTime(e.target.value);
  };

  const handleResetToLiveTime = () => {
    setIsLiveTime(true);
    setIncidentTime(getISTInputString(new Date()));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (!formData.amount || Number(formData.amount) <= 0) {
        throw new Error('Please specify a valid defrauded amount.');
      }
      if (!formData.mule_account_id) {
        throw new Error('Mule Account ID is required.');
      }

      // If in live mode, leave complaint_time null/omitted so backend sets exact server-side timestamp
      // If manual mode, send formatted ISO string with IST timezone
      const payload = {
        ...formData,
        complaint_time: isLiveTime ? null : new Date(incidentTime).toISOString(),
      };

      await onCreated(payload);
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to ingest complaint record.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-[#111827] border border-gray-700 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-4 bg-[#0B0F19] border-b border-gray-800 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-lg bg-blue-950/70 border border-blue-600/40 text-cyan-400">
              <Plus className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-wide">Ingest Cybercrime Complaint</h3>
              <p className="text-xs text-gray-400">Portal for Police Cyber Cell FIR / NCRP Ingestion</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-white rounded-lg hover:bg-gray-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Demo Quick Presets Bar */}
        <div className="px-6 py-3 bg-[#0E1526] border-b border-gray-800">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-mono text-cyan-400 font-bold flex items-center space-x-1">
              <Sparkles className="w-3 h-3 text-cyan-400" />
              <span>1-Click Test Scenarios:</span>
            </span>
            <span className="text-[10px] text-gray-500 font-mono">Quick load for hackathon demo</span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {DEMO_PRESETS.map((p, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => loadPreset(p)}
                className="p-2 rounded-lg bg-gray-900/90 border border-gray-800 hover:border-cyan-500/50 hover:bg-blue-950/40 text-left transition-all group"
              >
                <div className="text-[11px] font-bold text-gray-200 group-hover:text-cyan-300 truncate">{p.title}</div>
                <div className="text-[9px] text-gray-500 truncate">{p.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-red-950/60 border border-red-500/50 text-red-300 text-xs font-mono">
              {error}
            </div>
          )}

          {/* Incident / Ingestion Date & Time (Live IST Sync) */}
          <div className="p-3 rounded-xl bg-[#0E1526] border border-gray-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center space-x-2">
              <Clock className="w-4 h-4 text-cyan-400 shrink-0" />
              <div>
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-mono font-bold text-gray-200">Incident / FIR Ingestion Timestamp</span>
                  {isLiveTime ? (
                    <span className="flex items-center space-x-1 text-[10px] font-mono font-bold bg-emerald-950/80 text-emerald-300 border border-emerald-700/60 px-1.5 py-0.5 rounded">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                      <span>LIVE IST</span>
                    </span>
                  ) : (
                    <span className="text-[10px] font-mono font-bold bg-amber-950/80 text-amber-300 border border-amber-700/60 px-1.5 py-0.5 rounded">
                      MANUAL OVERRIDE
                    </span>
                  )}
                </div>
                <p className="text-[10px] text-gray-400 font-mono">
                  {isLiveTime ? 'Auto-synchronized to real-world server time upon submission' : 'Using customized past incident timestamp'}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="datetime-local"
                step="1"
                value={incidentTime}
                onChange={handleTimeChange}
                className="px-2.5 py-1.5 bg-gray-950 border border-gray-700 rounded-lg text-xs font-mono text-cyan-300 focus:outline-none focus:border-cyan-500"
              />
              {!isLiveTime && (
                <button
                  type="button"
                  onClick={handleResetToLiveTime}
                  className="px-2 py-1.5 rounded-lg bg-blue-950/70 hover:bg-blue-900 border border-blue-600/50 text-cyan-300 text-xs font-mono flex items-center space-x-1"
                  title="Re-synchronize to live real-world time"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Sync Live</span>
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Complainant Name */}
            <div>
              <label className="block text-xs font-mono text-gray-400 mb-1.5 flex items-center space-x-1">
                <User className="w-3.5 h-3.5 text-gray-500" />
                <span>Complainant / Victim Name</span>
              </label>
              <input
                type="text"
                value={formData.victim_name}
                onChange={(e) => setFormData({ ...formData, victim_name: e.target.value })}
                placeholder="e.g. Anandha Krishnan"
                className="w-full px-3.5 py-2 bg-gray-900/90 border border-gray-700 rounded-lg text-xs text-white placeholder-gray-600 focus:outline-none focus:border-cyan-500 font-mono"
              />
            </div>

            {/* Victim Phone */}
            <div>
              <label className="block text-xs font-mono text-gray-400 mb-1.5 flex items-center space-x-1">
                <Phone className="w-3.5 h-3.5 text-gray-500" />
                <span>Complainant Phone</span>
              </label>
              <input
                type="text"
                value={formData.victim_phone}
                onChange={(e) => setFormData({ ...formData, victim_phone: e.target.value })}
                placeholder="+91 98401 XXXXX"
                className="w-full px-3.5 py-2 bg-gray-900/90 border border-gray-700 rounded-lg text-xs text-white placeholder-gray-600 focus:outline-none focus:border-cyan-500 font-mono"
              />
            </div>

            {/* Fraud Type */}
            <div>
              <label className="block text-xs font-mono text-gray-400 mb-1.5">
                Cyber Fraud Modus Operandi
              </label>
              <select
                value={formData.fraud_type}
                onChange={(e) => setFormData({ ...formData, fraud_type: e.target.value })}
                className="w-full px-3.5 py-2 bg-gray-900/90 border border-gray-700 rounded-lg text-xs text-white focus:outline-none focus:border-cyan-500 font-mono"
              >
                {FRAUD_TYPES.map((ft) => (
                  <option key={ft} value={ft}>{ft}</option>
                ))}
              </select>
            </div>

            {/* Amount */}
            <div>
              <label className="block text-xs font-mono text-gray-400 mb-1.5 flex items-center space-x-1">
                <DollarSign className="w-3.5 h-3.5 text-amber-400" />
                <span>Defrauded Amount (INR ₹)</span>
              </label>
              <input
                type="number"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) || 0 })}
                className="w-full px-3.5 py-2 bg-gray-900/90 border border-gray-700 rounded-lg text-xs text-amber-400 font-bold focus:outline-none focus:border-cyan-500 font-mono"
                required
              />
            </div>

            {/* Victim Locality Selector */}
            <div>
              <label className="block text-xs font-mono text-gray-400 mb-1.5 flex items-center space-x-1">
                <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                <span>Victim Location (Origin Area)</span>
              </label>
              <select
                value={formData.victim_location_name}
                onChange={handleLocalityChange}
                className="w-full px-3.5 py-2 bg-gray-900/90 border border-gray-700 rounded-lg text-xs text-white focus:outline-none focus:border-cyan-500 font-mono"
              >
                {CHENNAI_LOCALITIES.map((loc) => (
                  <option key={loc.name} value={loc.name}>{loc.name}</option>
                ))}
              </select>
            </div>

            {/* Lat / Lng Coords Display */}
            <div>
              <label className="block text-xs font-mono text-gray-400 mb-1.5">
                Victim Origin Geo-Coordinates
              </label>
              <div className="grid grid-cols-2 gap-2 font-mono text-xs">
                <input
                  type="number"
                  step="0.0001"
                  value={formData.victim_lat}
                  onChange={(e) => setFormData({ ...formData, victim_lat: parseFloat(e.target.value) })}
                  className="px-2.5 py-2 bg-gray-950 border border-gray-800 rounded-lg text-gray-300 focus:outline-none"
                  placeholder="Lat"
                />
                <input
                  type="number"
                  step="0.0001"
                  value={formData.victim_lng}
                  onChange={(e) => setFormData({ ...formData, victim_lng: parseFloat(e.target.value) })}
                  className="px-2.5 py-2 bg-gray-950 border border-gray-800 rounded-lg text-gray-300 focus:outline-none"
                  placeholder="Lng"
                />
              </div>
            </div>

            {/* Mule Account ID */}
            <div>
              <label className="block text-xs font-mono text-gray-400 mb-1.5">
                Destination Mule Account Number / ID
              </label>
              <input
                type="text"
                value={formData.mule_account_id}
                onChange={(e) => setFormData({ ...formData, mule_account_id: e.target.value })}
                placeholder="e.g. MULE-SBIN-10024"
                className="w-full px-3.5 py-2 bg-gray-900/90 border border-gray-700 rounded-lg text-xs text-cyan-300 font-mono focus:outline-none focus:border-cyan-500"
                required
              />
            </div>

            {/* Mule Bank Name */}
            <div>
              <label className="block text-xs font-mono text-gray-400 mb-1.5 flex items-center space-x-1">
                <Building className="w-3.5 h-3.5 text-gray-500" />
                <span>Mule Beneficiary Bank</span>
              </label>
              <select
                value={formData.mule_bank_name}
                onChange={(e) => setFormData({ ...formData, mule_bank_name: e.target.value })}
                className="w-full px-3.5 py-2 bg-gray-900/90 border border-gray-700 rounded-lg text-xs text-white focus:outline-none focus:border-cyan-500 font-mono"
              >
                {INDIAN_BANKS.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Actions */}
          <div className="pt-4 border-t border-gray-800 flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs font-semibold rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-xs font-bold rounded-lg shadow-lg shadow-cyan-900/40 transition-all flex items-center space-x-2"
            >
              {loading ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  <span>Ingesting...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Save & Ingest Case</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
