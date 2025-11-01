
import React from 'react';
import ThemeToggle from './ThemeToggle';
import TranslateIcon from './TranslateIcon';

interface HeaderProps {
    theme: 'light' | 'dark';
    onToggleTheme: () => void;
}

const Header: React.FC<HeaderProps> = ({ theme, onToggleTheme }) => {
  return (
    <header className="relative text-center pt-6 pb-4">
      <div className="absolute top-4 right-0">
        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
      </div>
      <h1 className="text-xl sm:text-2xl font-bold text-slate-800 dark:text-white flex items-center justify-center gap-2">
        <TranslateIcon className="w-6 h-6 text-sky-500" />
        AI Multi-Language Translator
      </h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
        Translate text into multiple languages at once.
      </p>
    </header>
  );
};

export default Header;