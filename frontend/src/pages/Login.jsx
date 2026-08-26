import React, { useState } from 'react';
import { Shield, Lock, UserCheck, KeyRound, Terminal, AlertCircle } from 'lucide-react';

export default function Login({ onLoginSuccess }) {
  const [username, setUsername] = useState('officer.ramanathan');
  const [password, setPassword] = useState('••••••••••••');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      onLoginSuccess({
        name: 'Insp. K. Ramanathan',
        role: 'Senior Cyber Forensic Analyst',
        badge: 'TN-CYBER-8841',
        jurisdiction: 'Chennai Central Cyber Command'
      });
      setLoading(false);
    }, 600);
  };

  const handleQuickDemoLogin = () => {
    setUsername('officer.ramanathan');
    setPassword('cybercell@2024');
    handleSubmit({ preventDefault: () => {} });
  };

  return (
    <div className="min-h-screen bg-[#070A12] flex flex-col justify-center items-center px-4 relative overflow-hidden">
      {/* Subtle Background Glows */}
      <div className="absolute top-1/4 left-1/3 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/3 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none"></div>

      {/* Security Classification Banner */}
      <div className="mb-6 flex items-center space-x-2 bg-red-950/40 border border-red-500/40 px-3.5 py-1.5 rounded-full text-[11px] font-mono text-red-300">
        <span className="w-2 h-2 rounded-full bg-red-400 animate-pulse"></span>
        <span className="font-bold tracking-wider">RESTRICTED LAW ENFORCEMENT PORTAL • MHA SIH26184</span>
      </div>

      {/* Login Card */}
      <div className="w-full max-w-md bg-[#111827]/90 border border-gray-800 rounded-2xl p-8 shadow-2xl backdrop-blur-xl relative z-10">
        {/* Logo & Header */}
        <div className="flex flex-col items-center text-center pb-6 border-b border-gray-800">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 via-blue-600 to-cyan-400 p-0.5 shadow-xl shadow-cyan-500/20 mb-4">
            <div className="w-full h-full bg-[#0B0F19] rounded-[14px] flex items-center justify-center">
              <Shield className="w-7 h-7 text-cyan-400" />
            </div>
          </div>
          <h1 className="text-xl font-extrabold text-white tracking-wide">
            CRIMEVISION <span className="text-cyan-400">AI</span>
          </h1>
          <p className="text-xs text-gray-400 mt-1 font-mono">
            Cybercrime Cash-Withdrawal Prediction Command System
          </p>
          <p className="text-[10px] text-gray-500 font-mono mt-0.5">
            Ministry of Home Affairs • Police Cyber Cell Dashboard
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-mono text-gray-400 mb-1.5">
              Officer Username / Badge ID
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-500">
                <UserCheck className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-gray-900/90 border border-gray-700 rounded-xl text-xs text-white placeholder-gray-600 focus:outline-none focus:border-cyan-500 font-mono"
                placeholder="officer.badge"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono text-gray-400 mb-1.5">
              Secure Cybercell Passcode
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-500">
                <KeyRound className="w-4 h-4" />
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-gray-900/90 border border-gray-700 rounded-xl text-xs text-white placeholder-gray-600 focus:outline-none focus:border-cyan-500 font-mono"
                placeholder="••••••••••••"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 mt-2 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-cyan-900/30 transition-all flex items-center justify-center space-x-2"
          >
            {loading ? (
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            ) : (
              <>
                <Lock className="w-3.5 h-3.5" />
                <span>AUTHENTICATE & ENTER COMMAND CENTER</span>
              </>
            )}
          </button>

          {/* Quick Demo Access Button */}
          <div className="pt-3 border-t border-gray-800 text-center">
            <button
              type="button"
              onClick={handleQuickDemoLogin}
              className="w-full py-2 bg-gray-900 hover:bg-gray-800 border border-gray-700 hover:border-cyan-500/50 text-cyan-300 text-xs font-mono rounded-xl transition-all flex items-center justify-center space-x-2"
            >
              <Terminal className="w-3.5 h-3.5 text-cyan-400" />
              <span>1-Click Hackathon Evaluator Login</span>
            </button>
            <p className="text-[10px] text-gray-500 font-mono mt-1.5">
              Pre-authorized demo session with 720+ seeded Chennai cybercrime cases.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
