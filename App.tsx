
import React, { useState, useCallback, useEffect, useRef } from 'react';
import ReactDOM from 'react-dom';
import { Translation, TranslationHistoryItem } from './types';
import { translateText, summarizeText, proofreadText, extractTextFromImage } from './services/geminiService';
import { ApiKeyError, TranslationError } from './lib/errors';
import Header from './components/Header';
import TextAreaInput from './components/TextAreaInput';
import ErrorDisplay from './components/ErrorDisplay';
import LoadingSpinner from './components/LoadingSpinner';
import TranslationOutput from './components/TranslationOutput';
import LanguageSelector from './components/LanguageSelector';
import SparklesIcon from './components/SparklesIcon';
import TranslationHistory from './components/TranslationHistory';
import SummaryOutput from './components/SummaryOutput';
import DocumentTextIcon from './components/DocumentTextIcon';
import DownloadTranslations from './components/DownloadTranslations';
import PencilIcon from './components/PencilIcon';
import FileUpload from './components/FileUpload';
import InteractiveBackground from './components/InteractiveBackground';

// Fix: Define interfaces for Web Speech API to resolve TypeScript errors. These types are not always available in default TypeScript configurations.
interface SpeechRecognition extends EventTarget {
    continuous: boolean;
    interimResults: boolean;
    lang: string;
    onend: (() => void) | null;
    onresult: ((event: SpeechRecognitionEvent) => void) | null;
    onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
    start(): void;
    stop(): void;
}

interface SpeechRecognitionEvent extends Event {
    readonly resultIndex: number;
    readonly results: SpeechRecognitionResultList;
}

interface SpeechRecognitionResultList {
    readonly length: number;
    item(index: number): SpeechRecognitionResult;
    [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionResult {
    readonly isFinal: boolean;
    readonly length: number;
    item(index: number): SpeechRecognitionAlternative;
    [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionAlternative {
    readonly transcript: string;
    readonly confidence: number;
}

interface SpeechRecognitionErrorEvent extends Event {
    readonly error: string;
    readonly message: string;
}

const App: React.FC = () => {
    const [inputText, setInputText] = useState('');
    const [translations, setTranslations] = useState<Translation[]>([]);
    const [summary, setSummary] = useState('');
    const [error, setError] = useState('');
    const [selectedLanguages, setSelectedLanguages] = useState<string[]>(['Spanish', 'French', 'German']);
    const [history, setHistory] = useState<TranslationHistoryItem[]>([]);
    const [isRetriableError, setIsRetriableError] = useState(false);
    const [activeAction, setActiveAction] = useState<'translate' | 'summarize' | 'proofread' | null>(null);
    const [isListening, setIsListening] = useState(false);
    const [speechSupported, setSpeechSupported] = useState(false);
    const [speechLang, setSpeechLang] = useState('en-US');
    const [transcriptConfidence, setTranscriptConfidence] = useState<number | null>(null);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [isFileProcessing, setIsFileProcessing] = useState(false);

    const speechRecognitionRef = useRef<SpeechRecognition | null>(null);
    const textBeforeListening = useRef('');
    const fileInputRef = useRef<HTMLInputElement>(null);
    const backgroundRoot = document.getElementById('background-root');

    const isLoading = activeAction !== null;
    const isBusy = isLoading || isFileProcessing;
    
    const getInitialTheme = (): 'light' | 'dark' => {
        if (typeof window !== 'undefined' && window.localStorage) {
            const storedPrefs = window.localStorage.getItem('theme');
            if (typeof storedPrefs === 'string') {
                return storedPrefs as 'light' | 'dark';
            }
            const userMedia = window.matchMedia('(prefers-color-scheme: dark)');
            if (userMedia.matches) {
                return 'dark';
            }
        }
        return 'light';
    };

    const [theme, setTheme] = useState<'light' | 'dark'>(getInitialTheme);

    useEffect(() => {
        const root = window.document.documentElement;
        const isDark = theme === 'dark';

        root.classList.remove(isDark ? 'light' : 'dark');
        root.classList.add(theme);

        localStorage.setItem('theme', theme);
    }, [theme]);
    
    const handleToggleTheme = () => {
        setTheme(theme === 'light' ? 'dark' : 'light');
    };

    useEffect(() => {
        try {
            const savedHistory = localStorage.getItem('translationHistory');
            if (savedHistory) {
                setHistory(JSON.parse(savedHistory));
            }
        } catch (e) {
            console.error("Failed to load history from localStorage", e);
        }
    }, []);
    
    useEffect(() => {
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (!SpeechRecognition) {
            console.warn("Speech recognition not supported in this browser.");
            setSpeechSupported(false);
            return;
        }
        setSpeechSupported(true);

        const recognition: SpeechRecognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = speechLang;

        recognition.onresult = (event: SpeechRecognitionEvent) => {
            let final_transcript = '';
            let interim_transcript = '';

            for (let i = 0; i < event.results.length; ++i) {
                if (event.results[i].isFinal) {
                    final_transcript += event.results[i][0].transcript;
                } else {
                    interim_transcript += event.results[i][0].transcript;
                }
            }

            const prefix = textBeforeListening.current;
            const newText = (prefix ? prefix + ' ' : '') + final_transcript + interim_transcript;
            
            setInputText(newText.trim());

            const lastResult = event.results[event.results.length - 1];
            if (lastResult && lastResult.length > 0) {
                setTranscriptConfidence(lastResult[0].confidence);
            }
        };

        recognition.onend = () => {
            setIsListening(false);
        };

        recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
            console.error("Speech recognition error", event.error, event.message);
            let errorMessage = `Speech recognition error: ${event.error}. Please try again.`;
            if (event.error === 'network') {
                errorMessage = "Speech recognition failed due to a network issue. Please check your internet connection and try again.";
            } else if (event.error === 'no-speech') {
                errorMessage = "No speech was detected. Please make sure your microphone is working and try speaking again.";
            } else if (event.error === 'audio-capture') {
                errorMessage = "Could not capture audio. Please ensure your microphone is enabled and has the correct permissions.";
            } else if (event.error === 'not-allowed') {
                errorMessage = "Microphone access was denied. Please allow microphone access in your browser settings to use this feature.";
            }
            setError(errorMessage);
            setIsListening(false);
        };

        speechRecognitionRef.current = recognition;

        return () => {
            speechRecognitionRef.current?.stop();
        };
    }, [speechLang]);

    const handleToggleListening = () => {
        if (!speechRecognitionRef.current) return;

        if (isListening) {
            speechRecognitionRef.current.stop();
        } else {
            textBeforeListening.current = inputText;
            setTranscriptConfidence(null);
            speechRecognitionRef.current.start();
        }
        setIsListening(!isListening);
    };

    const updateHistory = (newHistory: TranslationHistoryItem[]) => {
        setHistory(newHistory);
        localStorage.setItem('translationHistory', JSON.stringify(newHistory));
    };

    const handleTranslate = useCallback(async () => {
        if (!inputText.trim()) {
            setError("Please enter some text to translate.");
            return;
        }
        if (selectedLanguages.length === 0) {
            setError("Please select at least one language.");
            return;
        }

        setActiveAction('translate');
        setError('');
        setTranslations([]);
        setSummary('');
        setIsRetriableError(false);

        const MAX_RETRIES = 2;

        for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
            try {
                const result = await translateText(inputText, selectedLanguages);
                setTranslations(result);

                const newHistoryItem: TranslationHistoryItem = {
                    id: new Date().toISOString(),
                    inputText,
                    selectedLanguages,
                    translations: result,
                    timestamp: Date.now(),
                };
                
                const updatedHistory = [newHistoryItem, ...history].slice(0, 5);
                updateHistory(updatedHistory);
                setActiveAction(null);
                return; 
            } catch (e: unknown) {
                if (e instanceof ApiKeyError) {
                    setError(e.message);
                    setIsRetriableError(false);
                    setActiveAction(null);
                    return;
                }

                if (attempt < MAX_RETRIES && e instanceof TranslationError) {
                    console.warn(`Attempt ${attempt + 1} failed, retrying...`);
                    await new Promise(res => setTimeout(res, 1000 * (attempt + 1)));
                    continue;
                }

                console.error("All translation attempts failed.", e);
                setError(e instanceof Error ? e.message : "An unknown error occurred after multiple retries.");
                setIsRetriableError(true); 
                setActiveAction(null);
                return;
            }
        }
    }, [inputText, selectedLanguages, history]);
    
    const handleSummarize = useCallback(async () => {
        if (!inputText.trim()) {
            setError("Please enter some text to summarize.");
            return;
        }
    
        setActiveAction('summarize');
        setError('');
        setTranslations([]);
        setSummary('');
        setIsRetriableError(false);
    
        try {
            const result = await summarizeText(inputText);
            setSummary(result);
        } catch (e: unknown) {
            if (e instanceof ApiKeyError) {
                setError(e.message);
                setIsRetriableError(false);
            } else {
                setError(e instanceof Error ? e.message : "An unknown error occurred during summarization.");
                setIsRetriableError(true);
            }
        } finally {
            setActiveAction(null);
        }
    }, [inputText]);
    
    const handleProofread = useCallback(async () => {
        if (!inputText.trim()) {
            setError("Please enter some text to proofread.");
            return;
        }
    
        setActiveAction('proofread');
        setError('');
        setTranslations([]);
        setSummary('');
        setIsRetriableError(false);
    
        try {
            const correctedText = await proofreadText(inputText);
            setInputText(correctedText);
        } catch (e: unknown) {
            if (e instanceof ApiKeyError) {
                setError(e.message);
                setIsRetriableError(false);
            } else {
                setError(e instanceof Error ? e.message : "An unknown error occurred during proofreading.");
                setIsRetriableError(true);
            }
        } finally {
            setActiveAction(null);
        }
    }, [inputText]);


    const handleTextInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setInputText(e.target.value);
        if (error) {
            setError('');
            setIsRetriableError(false);
        }
    };

    const handleCopyInputText = () => {
        if (inputText) {
            navigator.clipboard.writeText(inputText);
        }
    };

    const handleHistoryItemClick = (item: TranslationHistoryItem) => {
        setInputText(item.inputText);
        setSelectedLanguages(item.selectedLanguages);
        setTranslations(item.translations);
        setSummary('');
        setError('');
    };

    const handleClearHistory = () => {
        updateHistory([]);
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
          setSelectedFile(file);
          setError('');
        }
    };
    
    const handleClearFile = () => {
        setSelectedFile(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleProcessFile = async () => {
        if (!selectedFile) return;
    
        setIsFileProcessing(true);
        setError('');
        setInputText('');
    
        const processAndCleanup = () => {
            setIsFileProcessing(false);
            handleClearFile();
        }

        try {
          if (selectedFile.type === 'text/plain') {
            const text = await selectedFile.text();
            setInputText(text);
            processAndCleanup();
          } else if (selectedFile.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onloadend = async () => {
              try {
                const dataUrl = reader.result as string;
                const base64Data = dataUrl.split(',')[1];
                const extractedText = await extractTextFromImage(base64Data, selectedFile.type);
                setInputText(extractedText || 'No text found in the image.');
              } catch (e: unknown) {
                if (e instanceof ApiKeyError) {
                    setError(e.message);
                    setIsRetriableError(false);
                } else {
                    setError(e instanceof Error ? e.message : "An unknown error occurred during text extraction.");
                    setIsRetriableError(false);
                }
              } finally {
                processAndCleanup();
              }
            };
            reader.onerror = () => {
                setError("Failed to read the image file.");
                processAndCleanup();
            };
            reader.readAsDataURL(selectedFile);
          } else {
            throw new Error("Unsupported file type. Please upload a .txt or image file.");
          }
        } catch (e: unknown) {
          setError(e instanceof Error ? e.message : "Failed to process file.");
          processAndCleanup();
        }
    };
    
    const currentRetryAction = error.toLowerCase().includes('summary') 
      ? handleSummarize 
      : error.toLowerCase().includes('proofread')
      ? handleProofread
      : handleTranslate;


    return (
        <>
            {backgroundRoot && ReactDOM.createPortal(
                <InteractiveBackground theme={theme} />,
                backgroundRoot
            )}
            <div className="h-full overflow-y-auto font-sans antialiased text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-900">
                <div className="container mx-auto px-4 py-2">
                    <Header theme={theme} onToggleTheme={handleToggleTheme} />

                    <main className="max-w-3xl mx-auto">
                        <div className="bg-slate-100/50 dark:bg-slate-800/20 p-4 rounded-xl shadow-md border border-slate-200 dark:border-slate-700/50">
                            <TextAreaInput
                                value={inputText}
                                onChange={handleTextInputChange}
                                placeholder="Enter text, dictate, or upload a file..."
                                disabled={isBusy}
                                onCopy={handleCopyInputText}
                                isListening={isListening}
                                onToggleListening={handleToggleListening}
                                speechSupported={speechSupported}
                                speechLang={speechLang}
                                onSpeechLangChange={setSpeechLang}
                                confidence={transcriptConfidence}
                            />

                            <FileUpload
                                selectedFile={selectedFile}
                                isProcessing={isFileProcessing}
                                onFileChange={handleFileChange}
                                onClear={handleClearFile}
                                onProcess={handleProcessFile}
                                fileInputRef={fileInputRef}
                            />

                            <LanguageSelector
                                selectedLanguages={selectedLanguages}
                                onChange={setSelectedLanguages}
                                disabled={isBusy}
                            />

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-4">
                                <button
                                    onClick={handleProofread}
                                    disabled={isBusy || !inputText.trim()}
                                    className="w-full flex items-center justify-center gap-2 px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 disabled:bg-slate-400 dark:disabled:bg-slate-600 disabled:cursor-not-allowed dark:focus:ring-offset-slate-900 transition-all duration-200 ease-in-out transform-gpu hover:scale-[1.02] active:scale-[0.98] disabled:scale-100"
                                >
                                    <PencilIcon className={`w-5 h-5 ${activeAction === 'proofread' ? 'animate-spin' : ''}`} />
                                    {activeAction === 'proofread' ? 'Correcting...' : 'Proofread'}
                                </button>
                                <button
                                    onClick={handleTranslate}
                                    disabled={isBusy || !inputText.trim() || selectedLanguages.length === 0}
                                    className="w-full flex items-center justify-center gap-2 px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-sky-600 hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 disabled:bg-slate-400 dark:disabled:bg-slate-600 disabled:cursor-not-allowed dark:focus:ring-offset-slate-900 transition-all duration-200 ease-in-out transform-gpu hover:scale-[1.02] active:scale-[0.98] disabled:scale-100"
                                >
                                    <SparklesIcon className={`w-5 h-5 ${activeAction === 'translate' ? 'animate-spin' : ''}`} />
                                    {activeAction === 'translate' ? 'Translating...' : 'Translate'}
                                </button>
                                <button
                                    onClick={handleSummarize}
                                    disabled={isBusy || !inputText.trim()}
                                    className="w-full flex items-center justify-center gap-2 px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-slate-400 dark:disabled:bg-slate-600 disabled:cursor-not-allowed dark:focus:ring-offset-slate-900 transition-all duration-200 ease-in-out transform-gpu hover:scale-[1.02] active:scale-[0.98] disabled:scale-100"
                                >
                                    <DocumentTextIcon className={`w-5 h-5 ${activeAction === 'summarize' ? 'animate-spin' : ''}`} />
                                    {activeAction === 'summarize' ? 'Summarizing...' : 'Summarize'}
                                </button>
                            </div>
                        </div>

                        <div className="mt-4">
                            <ErrorDisplay
                                message={error}
                                isRetriable={isRetriableError}
                                onRetry={currentRetryAction}
                            />
                            {(isLoading || isFileProcessing) && <LoadingSpinner />}
                            {!isBusy && summary && <SummaryOutput summary={summary} />}
                            {!isBusy && translations.length > 0 && (
                                <>
                                    <TranslationOutput translations={translations} />
                                    <DownloadTranslations translations={translations} />
                                </>
                            )}
                        </div>

                        <div className="mt-6 pb-4">
                            <TranslationHistory
                                history={history}
                                onItemClick={handleHistoryItemClick}
                                onClear={handleClearHistory}
                                disabled={isBusy}
                            />
                        </div>
                    </main>
                </div>
            </div>
        </>
    );
};

export default App;
