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

  const getTabAndCaseFromHash = () => {
    const hash = window.location.hash;
    if (!hash || !hash.startsWith('#/')) {
      return { tab: 'dashboard', caseId: null };
    }
    const pathPart = hash.slice(2);
    const [path, queryStr] = pathPart.split('?');
    const parts = path.split('/');
    const tab = parts[0] || 'dashboard';
    let caseId = null;

    if (queryStr) {
      const params = new URLSearchParams(queryStr);
      caseId = params.get('caseId') || params.get('id');
    }
    if (!caseId && parts[1]) {
      caseId = parts[1];
    }
    return { tab, caseId };
  };

  const navigate = (tab, caseId = null) => {
    let newHash = `#/${tab}`;
    if (caseId) {
      newHash += `/${caseId}`;
    }
    window.location.hash = newHash;
  };

  const [activeTab, setActiveTab] = useState(() => getTabAndCaseFromHash().tab);
  const [targetCaseId, setTargetCaseId] = useState(() => getTabAndCaseFromHash().caseId);
  const [activeAlertsCount, setActiveAlertsCount] = useState(0);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Sync state with hash changes
  useEffect(() => {
    const handleHashChange = () => {
      const { tab, caseId } = getTabAndCaseFromHash();
      setActiveTab(tab);
      setTargetCaseId(caseId);
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Redirect to dashboard if logged in and hash is empty
  useEffect(() => {
    if (currentUser && (!window.location.hash || window.location.hash === '#' || window.location.hash === '#/')) {
      navigate('dashboard');
    }
  }, [currentUser]);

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
      navigate('prediction', created.id);
    } catch (err) {
      console.error('Failed to create complaint:', err);
      alert('Failed to save complaint: ' + err.message);
    }
  };

  const handleNavigateToPrediction = (caseId) => {
    navigate('prediction', caseId);
  };

  const handleNavigateToCaseDetails = (caseId) => {
    navigate('cases', caseId);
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
        onNavigate={(tab) => navigate(tab)}
        activeTab={activeTab}
        onLogout={handleLogout}
      />

      {/* Main Layout Body */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar Navigation */}
        <Sidebar
          activeTab={activeTab}
          onSelectTab={(tab) => {
            navigate(tab);
          }}
          alertsCount={activeAlertsCount}
        />

        {/* Dynamic Page Container */}
        <main className="flex-1 overflow-y-auto bg-[#070A12] p-2">
          {activeTab === 'dashboard' && (
            <Dashboard
              onNavigate={(tab) => navigate(tab)}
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
              onNavigate={(tab) => navigate(tab)}
            />
          )}

          {activeTab === 'heatmap' && (
            <RiskHeatmap
              onSelectCase={handleNavigateToPrediction}
            />
          )}

          {activeTab === 'alerts' && (
            <AlertsFeed
              onNavigate={(tab) => navigate(tab)}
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
