import React from 'react';

const SPEECH_LANGUAGES = [
    { name: 'English (US)', code: 'en-US' },
    { name: 'Spanish', code: 'es-ES' },
    { name: 'French', code: 'fr-FR' },
    { name: 'German', code: 'de-DE' },
    { name: 'Italian', code: 'it-IT' },
    { name: 'Japanese', code: 'ja-JP' },
    { name: 'Korean', code: 'ko-KR' },
    { name: 'Russian', code: 'ru-RU' },
    { name: 'Chinese (Mandarin)', code: 'zh-CN' },
    { name: 'Hindi', code: 'hi-IN' },
];

interface SpeechLanguageSelectorProps {
  value: string;
  onChange: (value: string) => void;
  disabled: boolean;
}

const SpeechLanguageSelector: React.FC<SpeechLanguageSelectorProps> = ({ value, onChange, disabled }) => {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      className="bg-transparent text-xs text-slate-600 dark:text-slate-300 font-medium focus:outline-none border-0 focus:ring-0 cursor-pointer disabled:cursor-not-allowed"
      aria-label="Select speech language"
    >
      {SPEECH_LANGUAGES.map(({ name, code }) => (
        <option key={code} value={code} className="bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200">
          {name}
        </option>
      ))}
    </select>
  );
};

export default SpeechLanguageSelector;
