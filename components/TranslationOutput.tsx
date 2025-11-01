
import React, { useState, useEffect } from 'react';
import { Translation } from '../types';
import CopyIcon from './CopyIcon';
import SpeakerIcon from './SpeakerIcon';

interface TranslationOutputProps {
  translations: Translation[];
}

const TranslationOutput: React.FC<TranslationOutputProps> = ({ translations }) => {
  const [copiedLanguage, setCopiedLanguage] = useState<string | null>(null);
  const [speakingLanguage, setSpeakingLanguage] = useState<string | null>(null);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    const loadVoices = () => {
      setVoices(speechSynthesis.getVoices());
    };

    loadVoices();
    speechSynthesis.addEventListener('voiceschanged', loadVoices);

    // Workaround for a bug in some browsers where synthesis stops working after a period of inactivity.
    const keepAliveInterval = setInterval(() => {
        if (speechSynthesis.paused) {
            speechSynthesis.resume();
        }
    }, 10000);

    return () => {
      speechSynthesis.cancel();
      speechSynthesis.removeEventListener('voiceschanged', loadVoices);
      clearInterval(keepAliveInterval);
    };
  }, []);

  const handleCopy = (text: string, language: string) => {
    if (navigator.clipboard) {
        navigator.clipboard.writeText(text);
        setCopiedLanguage(language);
        setTimeout(() => setCopiedLanguage(null), 2000);
    }
  };

  const getLangCode = (language: string): string => {
    const map: { [key: string]: string } = {
        'Spanish': 'es-ES',
        'French': 'fr-FR',
        'German': 'de-DE',
        'Italian': 'it-IT',
        'Portuguese': 'pt-BR',
        'Dutch': 'nl-NL',
        'Russian': 'ru-RU',
        'Chinese (Simplified)': 'zh-CN',
        'Japanese': 'ja-JP',
        'Korean': 'ko-KR',
        'Arabic': 'ar-SA',
        'Hindi': 'hi-IN'
    };
    return map[language] || 'en-US';
  };

  const handleSpeak = (text: string, language: string) => {
    if (speechSynthesis.speaking && speakingLanguage === language) {
      speechSynthesis.cancel();
      setSpeakingLanguage(null);
      return;
    }

    if (speechSynthesis.speaking) {
      speechSynthesis.cancel();
    }
    
    // A small delay after cancelling can prevent issues on some browsers.
    setTimeout(() => {
      try {
        const utterance = new SpeechSynthesisUtterance(text);
        const langCode = getLangCode(language);
        
        const voice = voices.find(v => v.lang.startsWith(langCode));

        if (voice) {
          utterance.voice = voice;
        } else {
          utterance.lang = langCode;
          console.warn(`No voice found for ${language}, using browser default for lang '${langCode}'.`);
        }

        utterance.onstart = () => setSpeakingLanguage(language);
        utterance.onend = () => setSpeakingLanguage(null);
        utterance.onerror = (e: SpeechSynthesisErrorEvent) => {
            console.error('Speech synthesis error:', e.error);
            setSpeakingLanguage(null);
        }
        
        speechSynthesis.speak(utterance);
      } catch (error) {
        console.error("Failed to initiate speech synthesis:", error);
        setSpeakingLanguage(null);
      }
    }, 100);
  };

  if (translations.length === 0) {
    return null;
  }

  return (
    <div className="mt-6 w-full space-y-4">
      {translations.map(({ language, translation }) => (
        <div key={language}>
            <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 mb-1">{language}</h3>
            <div className="relative p-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-sm">
                <div className="absolute top-2 right-2 flex items-center space-x-1">
                    <button
                        onClick={() => handleSpeak(translation, language)}
                        className="p-2 rounded-md text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 focus:ring-offset-white dark:focus:ring-offset-slate-800 transition-all duration-200 ease-in-out transform-gpu hover:scale-110 active:scale-90"
                        aria-label={`Speak ${language} translation`}
                        title={`Speak ${language} translation`}
                    >
                        <SpeakerIcon className={`w-5 h-5 ${speakingLanguage === language ? 'text-sky-500' : ''}`} />
                    </button>
                    <button
                        onClick={() => handleCopy(translation, language)}
                        className="p-2 rounded-md text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 focus:ring-offset-white dark:focus:ring-offset-slate-800 transition-all duration-200 ease-in-out transform-gpu hover:scale-110 active:scale-90"
                        aria-label={`Copy ${language} translation`}
                        title={`Copy ${language} translation`}
                    >
                        {copiedLanguage === language ? (
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-green-500"><polyline points="20 6 9 17 4 12"></polyline></svg>
                        ) : (
                            <CopyIcon className="w-5 h-5" />
                        )}
                    </button>
                </div>
                <p className="text-slate-600 dark:text-slate-300 whitespace-pre-wrap break-words selection:bg-sky-100 dark:selection:bg-sky-800 pr-24">
                    {translation}
                </p>
            </div>
        </div>
      ))}
    </div>
  );
};

export default TranslationOutput;
