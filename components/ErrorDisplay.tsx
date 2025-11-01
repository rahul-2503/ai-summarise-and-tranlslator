
import React from 'react';

interface ErrorDisplayProps {
  message: string;
  isRetriable?: boolean;
  onRetry?: () => void;
}

const ErrorDisplay: React.FC<ErrorDisplayProps> = ({ message, isRetriable, onRetry }) => {
  if (!message) return null;

  const isApiKeyError = message.toLowerCase().includes('api key');

  return (
    <div className={`border px-4 py-3 rounded-lg relative my-4 flex justify-between items-center ${isApiKeyError ? 'bg-orange-100 dark:bg-orange-900/20 border-orange-400 dark:border-orange-600 text-orange-700 dark:text-orange-300' : 'bg-red-100 dark:bg-red-900/20 border-red-400 dark:border-red-600 text-red-700 dark:text-red-300'}`} role="alert">
      <div>
        <strong className="font-bold">{isApiKeyError ? 'Configuration Error:' : 'An error occurred:'}</strong>
        <span className="block sm:inline ml-1">{message}</span>
      </div>
      {isRetriable && onRetry && (
        <button
          onClick={onRetry}
          className="ml-4 flex-shrink-0 px-3 py-1.5 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-sky-600 hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 dark:focus:ring-offset-slate-900 transition-all duration-200 ease-in-out transform-gpu hover:scale-105 active:scale-95"
        >
          Retry
        </button>
      )}
    </div>
  );
};

export default ErrorDisplay;