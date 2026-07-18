import React, { useState, useEffect } from 'react';
import { httpsCallable } from 'firebase/functions';
import { functions } from '../firebase';

export default function OrganizerDashboard() {
  const [metrics, setMetrics] = useState({
    totalQueries: 0,
    categories: { Navigation: 0, Accessibility: 0, Transportation: 0, Other: 0 },
    languages: {}
  });
  const [recommendations, setRecommendations] = useState([]);
  
  const [loadingMetrics, setLoadingMetrics] = useState(true);
  const [loadingRecs, setLoadingRecs] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchData = async () => {
    setErrorMsg('');
    setRefreshing(true);
    
    // Call getMetrics
    try {
      setLoadingMetrics(true);
      const getMetrics = httpsCallable(functions, 'getMetrics');
      const res = await getMetrics();
      if (res.data) {
        setMetrics({
          totalQueries: res.data.totalQueries || 0,
          categories: res.data.categories || { Navigation: 0, Accessibility: 0, Transportation: 0, Other: 0 },
          languages: res.data.languages || {}
        });
      }
    } catch (err) {
      console.error('Error fetching dashboard metrics:', err);
      setErrorMsg('Failed to load real-time metrics.');
    } finally {
      setLoadingMetrics(false);
    }

    // Call getOperationalRecommendations
    try {
      setLoadingRecs(true);
      const getRecs = httpsCallable(functions, 'getOperationalRecommendations');
      const res = await getRecs();
      if (res.data && res.data.recommendations) {
        setRecommendations(res.data.recommendations);
      }
    } catch (err) {
      console.error('Error fetching recommendations:', err);
      // Don't overwrite the main error unless metrics also failed
      if (!errorMsg) setErrorMsg('Failed to load operational recommendations.');
    } finally {
      setLoadingRecs(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Top languages sorted by percentage
  const sortedLanguages = Object.entries(metrics.languages).sort((a, b) => b[1] - a[1]);

  return (
    <div className="dashboard-container">
      <div className="dashboard-title-bar">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 className="dashboard-title">Operations Dashboard</h1>
            <p className="dashboard-subtitle">Stadium Analytics & Real-Time Operational Insights</p>
          </div>
          <button
            className="btn-refresh"
            onClick={fetchData}
            disabled={refreshing}
            aria-label="Refresh operational metrics and recommendations"
          >
            {refreshing ? (
              <>
                <span className="spinner" aria-hidden="true"></span>
                <span>Refreshing...</span>
              </>
            ) : (
              <>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67" />
                </svg>
                <span>Refresh Data</span>
              </>
            )}
          </button>
        </div>
        {errorMsg && (
          <div style={{ color: '#f87171', fontSize: '0.875rem', marginTop: '0.5rem' }} role="alert">
            ⚠️ {errorMsg}
          </div>
        )}
      </div>

      {/* Metrics Row */}
      <div className="metrics-row" role="region" aria-label="Query Metrics">
        <div className="metric-card total">
          <span className="metric-label">Total Inquiries</span>
          <span className="metric-value">
            {loadingMetrics ? '...' : metrics.totalQueries}
          </span>
        </div>
        <div className="metric-card navigation">
          <span className="metric-label">Navigation</span>
          <span className="metric-value">
            {loadingMetrics ? '...' : metrics.categories.Navigation}
          </span>
        </div>
        <div className="metric-card accessibility">
          <span className="metric-label">Accessibility</span>
          <span className="metric-value">
            {loadingMetrics ? '...' : metrics.categories.Accessibility}
          </span>
        </div>
        <div className="metric-card transportation">
          <span className="metric-label">Transportation</span>
          <span className="metric-value">
            {loadingMetrics ? '...' : metrics.categories.Transportation}
          </span>
        </div>
          <div className="metric-card other">
          <span className="metric-label">Other</span>
          <span className="metric-value">
            {loadingMetrics ? '...' : metrics.categories.Other}
          </span>
        </div>
      </div>

      {/* Grid: Languages & Recommendations */}
      <div className="dashboard-grid">
        {/* Left Side: Languages */}
        <div className="dashboard-panel" role="region" aria-label="Language Breakdown">
          <div className="panel-header">
            <h2 className="panel-title">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
              <span>Languages</span>
            </h2>
          </div>

          <div className="languages-list">
            {loadingMetrics ? (
              <div style={{ color: 'var(--text-secondary)' }}>Loading language breakdown...</div>
            ) : sortedLanguages.length > 0 ? (
              sortedLanguages.map(([lang, pct]) => (
                <div key={lang} className="lang-percentage-item">
                  <div className="lang-percentage-header">
                    <span>{lang}</span>
                    <span>{pct}%</span>
                  </div>
                  <div className="lang-percentage-bar-bg" aria-hidden="true">
                    <div className="lang-percentage-bar-fill" style={{ width: `${pct}%` }}></div>
                  </div>
                </div>
              ))
            ) : (
              <div className="no-data-msg">No language queries recorded yet.</div>
            )}
          </div>
        </div>

        {/* Right Side: Operational AI Recommendations */}
        <div className="dashboard-panel" role="region" aria-label="AI Recommendations">
          <div className="panel-header">
            <h2 className="panel-title" style={{ color: 'var(--accent-green)' }}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
              </svg>
              <span>GenAI Advisory Board</span>
            </h2>
            <span className="badge-fifa" style={{ color: 'var(--accent-green)', borderColor: 'rgba(16, 185, 129, 0.2)' }}>
              Gemini Powered
            </span>
          </div>

          <div className="recommendations-container">
            {loadingRecs ? (
              <div style={{ color: 'var(--text-secondary)' }}>Loading recommendations from Gemini...</div>
            ) : recommendations.length > 0 ? (
              recommendations.map((rec, index) => (
                <div key={index} className="recommendation-card">
                  <div className="recommendation-icon" aria-hidden="true">
                    {index + 1}
                  </div>
                  <div className="recommendation-text">{rec}</div>
                </div>
              ))
            ) : (
              <div className="no-data-msg">
                No recommendation suggestions yet. Data will populate once fans begin query logging.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
