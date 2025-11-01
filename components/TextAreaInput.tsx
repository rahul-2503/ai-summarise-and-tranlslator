import React, { useState } from 'react';
import CopyIcon from './CopyIcon';
import MicrophoneIcon from './MicrophoneIcon';
import SpeechLanguageSelector from './SpeechLanguageSelector';

interface TextAreaInputProps {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  placeholder: string;
  disabled: boolean;
  onCopy: () => void;
  isListening: boolean;
  onToggleListening: () => void;
  speechSupported: boolean;
  speechLang: string;
  onSpeechLangChange: (lang: string) => void;
  confidence: number | null;
}

const TextAreaInput: React.FC<TextAreaInputProps> = ({ 
    value, onChange, placeholder, disabled, onCopy, 
    isListening, onToggleListening, speechSupported,
    speechLang, onSpeechLangChange, confidence
}) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        if (!value) return;
        onCopy();
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

  return (
    <div className="w-full">
        <label htmlFor="text-input" className="block text-xl font-semibold text-slate-700 dark:text-slate-200 mb-2">
            Input Text
        </label>
        <div className="relative">
            {speechSupported && (
                <div className="absolute top-3 left-3 z-10 flex items-center gap-1 pl-2 bg-slate-100 dark:bg-slate-700/50 rounded-full h-8 shadow-sm">
                    <SpeechLanguageSelector
                        value={speechLang}
                        onChange={onSpeechLangChange}
                        disabled={isListening || disabled}
                    />
                    <button
                        onClick={onToggleListening}
                        disabled={disabled && !isListening}
                        className={`flex-shrink-0 w-7 h-7 flex items-center justify-center rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 dark:focus:ring-offset-slate-800 transition-all duration-200 ease-in-out disabled:opacity-50 transform-gpu hover:scale-110 active:scale-90 disabled:scale-100 ${
                            isListening
                            ? 'bg-red-500 text-white animate-pulse'
                            : 'text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-600'
                        }`}
                        aria-label={isListening ? 'Stop listening' : 'Start listening'}
                        title={isListening ? 'Stop listening' : 'Start listening'}
                    >
                        <MicrophoneIcon className="w-4 h-4" />
                    </button>
                    {confidence !== null && !isListening && (
                        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 pr-3 transition-opacity duration-300">
                            {Math.round(confidence * 100)}%
                        </span>
                    )}
                </div>
            )}
             <div className="absolute top-3 right-3 flex items-center z-10">
                <button
                    onClick={handleCopy}
                    disabled={disabled || !value}
                    className="p-1.5 rounded-md text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 focus:ring-offset-white dark:focus:ring-offset-slate-800 transition-all duration-200 ease-in-out disabled:opacity-50 transform-gpu hover:scale-110 active:scale-90 disabled:scale-100"
                    aria-label="Copy input text"
                    title="Copy input text"
                >
                    {copied ? (
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-green-500 w-5 h-5"><polyline points="20 6 9 17 4 12"></polyline></svg>
                    ) : (
                        <CopyIcon className="w-5 h-5" />
                    )}
                </button>
            </div>
            <textarea
                id="text-input"
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                disabled={disabled}
                className="w-full h-64 p-4 pt-12 text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg shadow-sm focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition duration-150 ease-in-out resize-y disabled:bg-slate-100 dark:disabled:bg-slate-700/50 disabled:cursor-not-allowed"
            />
            <div className="absolute bottom-3 right-3 text-xs text-slate-400 dark:text-slate-500 select-none">
                {value.length} characters
            </div>
        </div>
    </div>
  );
};

export default TextAreaInput;