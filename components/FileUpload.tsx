
import React, { useState, useEffect } from 'react';
import UploadIcon from './UploadIcon';
import XCircleIcon from './XCircleIcon';

interface FileUploadProps {
  selectedFile: File | null;
  isProcessing: boolean;
  onFileChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onClear: () => void;
  onProcess: () => void;
  fileInputRef: React.RefObject<HTMLInputElement>;
}

const FileUpload: React.FC<FileUploadProps> = ({ 
    selectedFile, isProcessing, onFileChange, onClear, onProcess, fileInputRef 
}) => {
    const [preview, setPreview] = useState<string | null>(null);

    useEffect(() => {
        if (!selectedFile || !selectedFile.type.startsWith('image/')) {
            setPreview(null);
            return;
        }

        const objectUrl = URL.createObjectURL(selectedFile);
        setPreview(objectUrl);

        return () => URL.revokeObjectURL(objectUrl);
    }, [selectedFile]);

    return (
        <div className="mt-4">
            {!selectedFile ? (
                <>
                    <input
                        type="file"
                        id="file-upload"
                        ref={fileInputRef}
                        onChange={onFileChange}
                        disabled={isProcessing}
                        accept=".txt,image/png,image/jpeg,image/webp"
                        className="hidden"
                    />
                    <label
                        htmlFor="file-upload"
                        className={`w-full flex justify-center items-center gap-2 px-4 py-2 border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-md cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-700 transition-all duration-200 ease-in-out transform-gpu hover:scale-[1.02] active:scale-[0.98] ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                        <UploadIcon className="w-5 h-5 text-slate-500 dark:text-slate-400" />
                        <span className="text-sm font-medium text-slate-600 dark:text-slate-300">Upload a file (.txt, .png, .jpg)</span>
                    </label>
                </>
            ) : (
                <div className="p-3 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg">
                    <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-3 overflow-hidden">
                            {preview && (
                                <img src={preview} alt="File preview" className="w-10 h-10 rounded-md object-cover flex-shrink-0" />
                            )}
                            <div className="overflow-hidden">
                                <p className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate" title={selectedFile.name}>
                                    {selectedFile.name}
                                </p>
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                    {isProcessing ? "Processing..." : `${(selectedFile.size / 1024).toFixed(1)} KB`}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 flex-shrink-0">
                            {isProcessing ? (
                                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-sky-500"></div>
                            ) : (
                                <>
                                    <button
                                        onClick={onProcess}
                                        className="px-3 py-1 text-sm font-semibold rounded-md text-white bg-sky-600 hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 dark:focus:ring-offset-slate-800 transition-all duration-200 ease-in-out transform-gpu hover:scale-105 active:scale-95"
                                    >
                                        Process File
                                    </button>
                                    <button
                                        onClick={onClear}
                                        className="p-1.5 rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 focus:outline-none transition-all duration-200 ease-in-out transform-gpu hover:scale-110 active:scale-90"
                                        title="Clear file"
                                    >
                                        <XCircleIcon className="w-5 h-5" />
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FileUpload;