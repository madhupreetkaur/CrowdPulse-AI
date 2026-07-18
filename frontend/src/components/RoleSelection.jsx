import React from 'react';

export default function RoleSelection({ onSelectRole }) {
  return (
    <div className="role-selection-container">
      <h1 className="welcome-title">CrowdPulse AI</h1>
      <p className="welcome-subtitle">
        GenAI-powered support & operations assistant for FIFA World Cup 2026 stadium management.
      </p>

      <div className="roles-grid" role="group" aria-label="Select your user role">
        <button
          className="role-card"
          onClick={() => onSelectRole('fan')}
          aria-label="Access Fan Portal: Ask questions about stadium navigation, gates, accessibility, and transit"
        >
          <div className="role-icon-wrapper" aria-hidden="true">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </div>
          <span className="role-name">I'm a Fan</span>
          <span className="role-desc">
            Get instant stadium guidance, accessibility directions, transport connections, and restrooms in your language.
          </span>
        </button>

        <button
          className="role-card"
          onClick={() => onSelectRole('organizer')}
          aria-label="Access Organizer Dashboard: View aggregate analytics and operational recommendations"
        >
          <div className="role-icon-wrapper" aria-hidden="true">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
              <line x1="9" y1="3" x2="9" y2="21" />
              <line x1="15" y1="3" x2="15" y2="21" />
              <line x1="3" y1="9" x2="21" y2="9" />
              <line x1="3" y1="15" x2="21" y2="15" />
            </svg>
          </div>
          <span className="role-name">I'm an Organizer</span>
          <span className="role-desc">
            Monitor incoming query volumes, view category summaries, and read AI operational recommendations.
          </span>
        </button>
      </div>
    </div>
  );
}
