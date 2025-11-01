
import React from 'react';
import { TranslationHistoryItem } from '../types';
import HistoryIcon from './HistoryIcon';
import TrashIcon from './TrashIcon';

interface TranslationHistoryProps {
  history: TranslationHistoryItem[];
  onItemClick: (item: TranslationHistoryItem) => void;
  onClear: () => void;
  disabled: boolean;
}

const TranslationHistory: React.FC<TranslationHistoryProps> = ({ history, onItemClick, onClear, disabled }) => {
  if (history.length === 0) {
    return null;
  }

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-3">
        <h2 className="text-xl font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2">
          <HistoryIcon className="w-6 h-6 text-slate-500" />
          Translation History
        </h2>
        <button
          onClick={onClear}
          disabled={disabled}
          className="flex items-center gap-1.5 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 disabled:opacity-50 transition-all duration-200 ease-in-out transform-gpu hover:scale-105 active:scale-95 disabled:scale-100"
          title="Clear history"
        >
          <TrashIcon className="w-4 h-4" />
          Clear
        </button>
      </div>
      <div className="space-y-2">
        {history.map((item) => (
          <button
            key={item.id}
            onClick={() => onItemClick(item)}
            disabled={disabled}
            className="w-full text-left p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-sm hover:bg-slate-50 dark:hover:bg-slate-700/50 focus:outline-none focus:ring-2 focus:ring-sky-500 disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-200 ease-in-out transform-gpu hover:scale-[1.01] active:scale-[0.99] disabled:scale-100"
          >
            <p className="text-sm text-slate-800 dark:text-slate-200 font-medium truncate">
              {item.inputText}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 truncate">
              {item.selectedLanguages.join(', ')}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
};

export default TranslationHistory;