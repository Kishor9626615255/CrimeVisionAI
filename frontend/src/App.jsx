import React, { useState, useEffect } from 'react';
import Topbar from './components/Topbar';
import Sidebar from './components/Sidebar';
import AddComplaintModal from './components/AddComplaintModal';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import CaseManagement from './pages/CaseManagement';
import RiskPrediction from './pages/RiskPrediction';
import RiskHeatmap from './pages/RiskHeatmap';
import AlertsFeed from './pages/AlertsFeed';

import { api } from './services/api';

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('crimevision_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [activeTab, setActiveTab] = useState('dashboard');
  const [activeAlertsCount, setActiveAlertsCount] = useState(0);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  
  // Cross-page selection states
  const [targetCaseId, setTargetCaseId] = useState(null);

  // Fetch active alerts count for Topbar & Sidebar badges
  const refreshAlertsCount = async () => {
    try {
      const alerts = await api.getAlerts({ status: 'UNREAD', limit: 100 });
      setActiveAlertsCount(alerts.length);
    } catch {
      // Fallback
    }
  };

  useEffect(() => {
    if (currentUser) {
      refreshAlertsCount();
      const interval = setInterval(refreshAlertsCount, 15000);
      return () => clearInterval(interval);
    }
  }, [currentUser]);

  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    localStorage.setItem('crimevision_user', JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('crimevision_user');
  };

  const handleComplaintCreated = async (newComplaintData) => {
    try {
      const created = await api.createComplaint(newComplaintData);
      refreshAlertsCount();
      // Jump directly to ML prediction on this newly created case!
      setTargetCaseId(created.id);
      setActiveTab('prediction');
    } catch (err) {
      console.error('Failed to create complaint:', err);
      alert('Failed to save complaint: ' + err.message);
    }
  };

  const handleNavigateToPrediction = (caseId) => {
    setTargetCaseId(caseId);
    setActiveTab('prediction');
  };

  const handleNavigateToCaseDetails = (caseId) => {
    setTargetCaseId(caseId);
    setActiveTab('cases');
  };

  if (!currentUser) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen bg-[#0B0F19] text-gray-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-black">
      {/* Top SOC Command Bar */}
      <Topbar
        activeAlertsCount={activeAlertsCount}
        onOpenAddModal={() => setIsAddModalOpen(true)}
        onNavigate={(tab) => setActiveTab(tab)}
        activeTab={activeTab}
        onLogout={handleLogout}
      />

      {/* Main Layout Body */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar Navigation */}
        <Sidebar
          activeTab={activeTab}
          onSelectTab={(tab) => {
            setTargetCaseId(null);
            setActiveTab(tab);
          }}
          alertsCount={activeAlertsCount}
        />

        {/* Dynamic Page Container */}
        <main className="flex-1 overflow-y-auto bg-[#070A12] p-2">
          {activeTab === 'dashboard' && (
            <Dashboard
              onNavigate={(tab) => setActiveTab(tab)}
              onSelectCase={handleNavigateToPrediction}
            />
          )}

          {activeTab === 'cases' && (
            <CaseManagement
              onOpenAddModal={() => setIsAddModalOpen(true)}
              onRunPredictionForCase={handleNavigateToPrediction}
              initialSelectedCaseId={targetCaseId}
            />
          )}

          {activeTab === 'prediction' && (
            <RiskPrediction
              preSelectedCaseId={targetCaseId}
              onNavigate={(tab) => setActiveTab(tab)}
            />
          )}

          {activeTab === 'heatmap' && (
            <RiskHeatmap
              onSelectCase={handleNavigateToPrediction}
            />
          )}

          {activeTab === 'alerts' && (
            <AlertsFeed
              onNavigate={(tab) => setActiveTab(tab)}
              onSelectCaseForPrediction={handleNavigateToPrediction}
              onSelectCaseForDetails={handleNavigateToCaseDetails}
              onRefreshAlertsCount={refreshAlertsCount}
            />
          )}
        </main>
      </div>

      {/* Ingest Complaint Modal */}
      <AddComplaintModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onCreated={handleComplaintCreated}
      />
    </div>
  );
}
