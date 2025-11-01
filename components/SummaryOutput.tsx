
import React, { useState, useEffect } from 'react';
import CopyIcon from './CopyIcon';

interface SummaryOutputProps {
  summary: string;
}

const SummaryOutput: React.FC<SummaryOutputProps> = ({ summary }) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (copied) {
      const timer = setTimeout(() => setCopied(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [copied]);

  const handleCopy = () => {
    if (navigator.clipboard) {
        navigator.clipboard.writeText(summary);
        setCopied(true);
    }
  };

  return (
    <div className="mt-8 w-full">
      <h2 className="text-2xl font-semibold text-slate-700 dark:text-slate-200 mb-2">Generated Summary</h2>
      <div className="relative p-6 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-sm">
        <button
          onClick={handleCopy}
          className="absolute top-3 right-3 p-2 rounded-md text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 focus:ring-offset-white dark:focus:ring-offset-slate-800 transition-colors"
          aria-label="Copy summary"
        >
          {copied ? (
             <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-green-500"><polyline points="20 6 9 17 4 12"></polyline></svg>
          ) : (
            <CopyIcon className="w-5 h-5" />
          )}
        </button>
        <div className="text-slate-600 dark:text-slate-300 whitespace-pre-wrap break-words selection:bg-sky-100 dark:selection:bg-sky-800">{summary}</div>
      </div>
    </div>
  );
};

export default SummaryOutput;