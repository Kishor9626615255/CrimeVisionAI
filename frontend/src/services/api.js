const API_BASE = 'https://crimevision-ai-final.onrender.com/api';

async function fetchJSON(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    let errorDetail = 'API request failed';
    try {
      const err = await response.json();
      errorDetail = err.detail || JSON.stringify(err);
    } catch {
      errorDetail = response.statusText;
    }
    throw new Error(errorDetail);
  }

  return response.json();
}

export const api = {
  // Dashboard
  getDashboardSummary: () => fetchJSON('/dashboard/summary'),
  getDashboardTrends: () => fetchJSON('/dashboard/trends'),
  getFraudBreakdown: () => fetchJSON('/dashboard/fraud-breakdown'),
  getRecentActivity: () => fetchJSON('/dashboard/recent-activity'),

  // Complaints
  getComplaints: (params = {}) => {
    const query = new URLSearchParams();
    if (params.status) query.append('status', params.status);
    if (params.risk_level) query.append('risk_level', params.risk_level);
    if (params.fraud_type) query.append('fraud_type', params.fraud_type);
    if (params.search) query.append('search', params.search);
    if (params.limit) query.append('limit', params.limit);
    if (params.offset) query.append('offset', params.offset);
    return fetchJSON(`/complaints?${query.toString()}`);
  },
  createComplaint: (data) => fetchJSON('/complaints', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  getComplaint: (id) => fetchJSON(`/complaints/${id}`),
  updateComplaintStatus: (id, status) => fetchJSON(`/complaints/${id}/status?status=${status}`, {
    method: 'PATCH',
  }),

  // ML Prediction
  runPrediction: (complaintId) => fetchJSON(`/predict/${complaintId}`, {
    method: 'POST',
  }),
  getPrediction: (complaintId) => fetchJSON(`/predict/${complaintId}`),

  // Hotspots
  getHotspots: (params = {}) => {
    const query = new URLSearchParams();
    if (params.date_range) query.append('date_range', params.date_range);
    if (params.fraud_type) query.append('fraud_type', params.fraud_type);
    if (params.risk_level) query.append('risk_level', params.risk_level);
    if (params.status) query.append('status', params.status);
    return fetchJSON(`/hotspots?${query.toString()}`);
  },

  // Alerts
  getAlerts: (params = {}) => {
    const query = new URLSearchParams();
    if (params.status) query.append('status', params.status);
    if (params.risk_level) query.append('risk_level', params.risk_level);
    if (params.limit) query.append('limit', params.limit || 50);
    return fetchJSON(`/alerts?${query.toString()}`);
  },
  executeAlertAction: (alertId, action, notes = '') => fetchJSON(`/alerts/${alertId}/action`, {
    method: 'POST',
    body: JSON.stringify({ action, notes }),
  }),
};
