
import React from 'react';

const LANGUAGES = [
  'Spanish', 'French', 'German', 'Italian', 'Portuguese',
  'Dutch', 'Russian', 'Chinese (Simplified)', 'Japanese', 'Korean',
  'Arabic', 'Hindi'
];

interface LanguageSelectorProps {
  selectedLanguages: string[];
  onChange: (languages: string[]) => void;
  disabled: boolean;
}

const LanguageSelector: React.FC<LanguageSelectorProps> = ({ selectedLanguages, onChange, disabled }) => {
  const handleToggle = (language: string) => {
    const newSelection = selectedLanguages.includes(language)
      ? selectedLanguages.filter(lang => lang !== language)
      : [...selectedLanguages, language];
    onChange(newSelection);
  };

  return (
    <div className="my-4">
      <label className="block text-center text-sm font-medium text-slate-600 dark:text-slate-400 mb-3">
        Select Languages
      </label>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-center text-sm">
        {LANGUAGES.map(lang => (
          <button
            key={lang}
            onClick={() => handleToggle(lang)}
            disabled={disabled}
            className={`px-2 py-2 rounded-md font-semibold transition-all duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-opacity-50 disabled:opacity-50 disabled:cursor-not-allowed transform-gpu hover:scale-105 active:scale-95 disabled:scale-100 ${
              selectedLanguages.includes(lang)
                ? 'bg-sky-600 text-white shadow'
                : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-600'
            }`}
          >
            {lang}
          </button>
        ))}
      </div>
    </div>
  );
};

export default LanguageSelector;