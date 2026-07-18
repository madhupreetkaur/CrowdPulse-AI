import React, { useState } from 'react';
import RoleSelection from './components/RoleSelection';
import LanguageSelection from './components/LanguageSelection';
import FanChat from './components/FanChat';
import OrganizerDashboard from './components/OrganizerDashboard';

function App() {
  const [role, setRole] = useState(null);
  const [language, setLanguage] = useState(null);

  const handleSelectRole = (selectedRole) => {
    setRole(selectedRole);
  };

  const handleSelectLanguage = (selectedLanguage) => {
    setLanguage(selectedLanguage);
  };

  const handleBack = () => {
    if (role === 'organizer') {
      setRole(null);
    } else if (role === 'fan') {
      if (language !== null) {
        // Go back from Chat to Language Selection
        setLanguage(null);
      } else {
        // Go back from Language Selection to Role Selection
        setRole(null);
      }
    }
  };

  // Determine current screen
  let currentScreen = 'role-selection';
  if (role === 'organizer') {
    currentScreen = 'organizer-dashboard';
  } else if (role === 'fan') {
    currentScreen = language ? 'fan-chat' : 'language-selection';
  }

  return (
    <>
      <header className="app-header">
        <div className="logo-container">
          <div className="logo-icon" aria-hidden="true">⚽</div>
          <div>
            <span className="logo-text">CrowdPulse AI</span>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span className="badge-fifa">WC 2026</span>
          {currentScreen !== 'role-selection' && (
            <button
              className="btn-back"
              onClick={handleBack}
              aria-label="Go back to previous selection"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="19" y1="12" x2="5" y2="12"></line>
                <polyline points="12 19 5 12 12 5"></polyline>
              </svg>
              <span>Back</span>
            </button>
          )}
        </div>
      </header>

      <main className="app-main" id="main-content" tabIndex="-1">
        {currentScreen === 'role-selection' && (
          <RoleSelection onSelectRole={handleSelectRole} />
        )}
        {currentScreen === 'language-selection' && (
          <LanguageSelection onSelectLanguage={handleSelectLanguage} />
        )}
        {currentScreen === 'fan-chat' && (
          <FanChat language={language} />
        )}
        {currentScreen === 'organizer-dashboard' && (
          <OrganizerDashboard />
        )}
      </main>
    </>
  );
}

export default App;
