import React from 'react';

const LANGUAGES = [
  { code: 'English', native: 'English' },
  { code: 'Hindi', native: 'हिन्दी' },
  { code: 'Telugu', native: 'తెలుగు' },
  { code: 'Spanish', native: 'Español' },
  { code: 'French', native: 'Français' },
  { code: 'Arabic', native: 'العربية' },
  { code: 'Tamil', native: 'தமிழ்' },
  { code: 'Bengali', native: 'বাংলা' },
  { code: 'Portuguese', native: 'Português' },
  { code: 'German', native: 'Deutsch' },
];

export default function LanguageSelection({ onSelectLanguage }) {
  return (
    <div className="language-selection-container">
      <h1 className="lang-title" id="lang-heading">Select Language</h1>
      <p className="lang-subtitle">Choose your preferred language for receiving stadium support.</p>

      <div className="languages-grid" role="group" aria-labelledby="lang-heading">
        {LANGUAGES.map((lang) => (
          <button
            key={lang.code}
            className="lang-button"
            onClick={() => onSelectLanguage(lang.code)}
            aria-label={`Select ${lang.code}`}
          >
            <span>{lang.code}</span>
            <span className="lang-native" aria-hidden="true">{lang.native}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
