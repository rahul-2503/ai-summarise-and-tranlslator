
import React from 'react';
import { jsPDF } from 'jspdf';
import { Translation } from '../types';
import DownloadIcon from './DownloadIcon';

interface DownloadTranslationsProps {
  translations: Translation[];
}

const DownloadTranslations: React.FC<DownloadTranslationsProps> = ({ translations }) => {
  if (translations.length === 0) {
    return null;
  }

  const handleDownloadTxt = () => {
    const content = translations
      .map(t => `Language: ${t.language}\n\n${t.translation}`)
      .join('\n\n====================\n\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'translations.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadPdf = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text('Translations', 10, 15);
    let y = 30;

    translations.forEach(({ language, translation }) => {
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.text(`${language}:`, 10, y);
      y += 8;

      doc.setFontSize(11);
      doc.setFont('helvetica', 'normal');
      const lines = doc.splitTextToSize(translation, 190);
      doc.text(lines, 10, y);
      y += lines.length * 5 + 10;
    });

    doc.save('translations.pdf');
  };

  return (
    <div className="mt-6 w-full p-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-sm">
      <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 mb-3 flex items-center gap-2">
        <DownloadIcon className="w-5 h-5" />
        Download Translations
      </h3>
      <div className="flex flex-col sm:flex-row gap-2">
        <button
          onClick={handleDownloadTxt}
          className="flex-1 px-4 py-2 border border-slate-300 dark:border-slate-600 text-sm font-medium rounded-md shadow-sm text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-700 hover:bg-slate-50 dark:hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 dark:focus:ring-offset-slate-800 transition-all duration-200 ease-in-out transform-gpu hover:scale-[1.02] active:scale-[0.98]"
        >
          Download as .txt
        </button>
        <button
          onClick={handleDownloadPdf}
          className="flex-1 px-4 py-2 border border-slate-300 dark:border-slate-600 text-sm font-medium rounded-md shadow-sm text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-700 hover:bg-slate-50 dark:hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 dark:focus:ring-offset-slate-800 transition-all duration-200 ease-in-out transform-gpu hover:scale-[1.02] active:scale-[0.98]"
        >
          Download as .pdf
        </button>
      </div>
    </div>
  );
};

export default DownloadTranslations;