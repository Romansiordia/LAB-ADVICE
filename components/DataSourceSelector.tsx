import React, { useState } from 'react';
import { FileSpreadsheet, Cloud } from 'lucide-react';
import { FileUpload } from './FileUpload';
import { GoogleSheetSync } from './GoogleSheetSync';

interface DataSourceSelectorProps {
    onFileParse: (file: File) => void;
    onGoogleSheetLoaded: (csvText: string, sourceName?: string) => void;
    isLoading: boolean;
    setIsLoading: (loading: boolean) => void;
    onError: (err: string | null) => void;
    onSuccess: (msg: string | null) => void;
    defaultTab?: 'local' | 'sheets';
    compact?: boolean;
}

export const DataSourceSelector: React.FC<DataSourceSelectorProps> = ({
    onFileParse,
    onGoogleSheetLoaded,
    isLoading,
    setIsLoading,
    onError,
    onSuccess,
    defaultTab = 'local',
    compact = false
}) => {
    const hasSavedSheet = typeof window !== 'undefined' && !!localStorage.getItem('labadvice_google_sheet_url');
    const [activeTab, setActiveTab] = useState<'local' | 'sheets'>(hasSavedSheet && defaultTab === 'sheets' ? 'sheets' : defaultTab);

    return (
        <div className="w-full flex flex-col gap-2.5">
            {/* Selector de pestañas */}
            <div className="grid grid-cols-2 p-1 bg-slate-100 border border-slate-200 rounded-xl">
                <button
                    type="button"
                    onClick={() => setActiveTab('local')}
                    className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                        activeTab === 'local'
                            ? 'bg-sky-600 text-white shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                    }`}
                >
                    <FileSpreadsheet className="w-3.5 h-3.5" />
                    <span>Archivo Local</span>
                </button>

                <button
                    type="button"
                    onClick={() => setActiveTab('sheets')}
                    className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                        activeTab === 'sheets'
                            ? 'bg-emerald-600 text-white shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                    }`}
                >
                    <Cloud className="w-3.5 h-3.5" />
                    <span>Google Sheets</span>
                </button>
            </div>

            {/* Contenido según la pestaña activa */}
            {activeTab === 'local' ? (
                <div>
                    <FileUpload onFileParse={onFileParse} isLoading={isLoading} />
                    {!compact && (
                        <p className="text-[11px] text-slate-500 text-center mt-1.5">
                            Admite libros de Excel <span className="text-emerald-700 font-mono font-semibold">.xlsx</span>, <span className="text-emerald-700 font-mono font-semibold">.xls</span> y archivos <span className="text-sky-700 font-mono font-semibold">.csv</span>
                        </p>
                    )}
                </div>
            ) : (
                <GoogleSheetSync
                    onCsvDataLoaded={onGoogleSheetLoaded}
                    isLoading={isLoading}
                    setIsLoading={setIsLoading}
                    onError={onError}
                    onSuccess={onSuccess}
                />
            )}
        </div>
    );
};
