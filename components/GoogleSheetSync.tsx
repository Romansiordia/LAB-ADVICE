import React, { useState, useEffect } from 'react';
import { RefreshCw, Link2, ExternalLink, HelpCircle, CheckCircle2, AlertCircle, X } from 'lucide-react';
import { fetchGoogleSheetCsv, convertGoogleSheetUrlToCsv } from '../googleSheetsService';

interface GoogleSheetSyncProps {
    onCsvDataLoaded: (csvText: string, sourceName?: string) => void;
    isLoading: boolean;
    setIsLoading: (loading: boolean) => void;
    onError: (err: string | null) => void;
    onSuccess: (msg: string | null) => void;
}

const STORAGE_KEY_URL = 'labadvice_google_sheet_url';
const STORAGE_KEY_LAST_SYNC = 'labadvice_last_sync_time';
const STORAGE_KEY_LAST_COUNT = 'labadvice_last_sync_count';

export const GoogleSheetSync: React.FC<GoogleSheetSyncProps> = ({
    onCsvDataLoaded,
    isLoading,
    setIsLoading,
    onError,
    onSuccess,
}) => {
    const [sheetUrl, setSheetUrl] = useState<string>(() => {
        try {
            return localStorage.getItem(STORAGE_KEY_URL) || '';
        } catch {
            return '';
        }
    });

    const [lastSyncTime, setLastSyncTime] = useState<string | null>(() => {
        try {
            return localStorage.getItem(STORAGE_KEY_LAST_SYNC);
        } catch {
            return null;
        }
    });

    const [lastCount, setLastCount] = useState<string | null>(() => {
        try {
            return localStorage.getItem(STORAGE_KEY_LAST_COUNT);
        } catch {
            return null;
        }
    });

    const [showHelp, setShowHelp] = useState<boolean>(false);
    const [localStatus, setLocalStatus] = useState<'idle' | 'success' | 'error'>('idle');
    const [localMessage, setLocalMessage] = useState<string>('');

    // Guardar URL en localStorage cuando cambie
    useEffect(() => {
        try {
            if (sheetUrl.trim()) {
                localStorage.setItem(STORAGE_KEY_URL, sheetUrl.trim());
            } else {
                localStorage.removeItem(STORAGE_KEY_URL);
            }
        } catch (e) {
            console.error('No se pudo guardar la URL en localStorage', e);
        }
    }, [sheetUrl]);

    const handleSync = async () => {
        const trimmed = sheetUrl.trim();
        if (!trimmed) {
            onError('Por favor ingresa o pega el enlace de tu Google Sheet.');
            setLocalStatus('error');
            setLocalMessage('Ingresa un enlace de Google Sheets.');
            return;
        }

        setIsLoading(true);
        onError(null);
        setLocalStatus('idle');
        setLocalMessage('');

        try {
            const csvText = await fetchGoogleSheetCsv(trimmed);
            
            // Actualizar timestamp de última sincronización
            const now = new Date();
            const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' ' + 
                            now.toLocaleDateString([], { day: '2-digit', month: '2-digit' });
            
            setLastSyncTime(timeStr);
            try {
                localStorage.setItem(STORAGE_KEY_LAST_SYNC, timeStr);
            } catch {}

            setLocalStatus('success');
            setLocalMessage('Hoja descargada correctamente.');
            onCsvDataLoaded(csvText, 'Google Sheets');
        } catch (err: any) {
            console.error('Error al sincronizar Google Sheet:', err);
            const msg = err.message || 'Error al descargar datos de Google Sheets.';
            onError(msg);
            setLocalStatus('error');
            setLocalMessage(msg);
        } finally {
            setIsLoading(false);
        }
    };

    const handleClearUrl = () => {
        setSheetUrl('');
        setLastSyncTime(null);
        setLastCount(null);
        try {
            localStorage.removeItem(STORAGE_KEY_URL);
            localStorage.removeItem(STORAGE_KEY_LAST_SYNC);
            localStorage.removeItem(STORAGE_KEY_LAST_COUNT);
        } catch {}
        setLocalStatus('idle');
        setLocalMessage('');
    };

    return (
        <div className="w-full bg-white border border-slate-200 rounded-xl p-3 shadow-sm flex flex-col gap-2.5">
            {/* Header del módulo */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700">
                        <Link2 className="w-4 h-4" />
                    </div>
                    <div>
                        <h4 className="text-xs font-semibold text-slate-900">Google Sheets</h4>
                        <p className="text-[10px] text-slate-500">Datos en Google Drive en tiempo real</p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() => setShowHelp(true)}
                    className="p-1 text-slate-500 hover:text-sky-700 hover:bg-slate-100 rounded transition-colors cursor-pointer"
                    title="¿Cómo conectar Google Sheets?"
                >
                    <HelpCircle className="w-4 h-4" />
                </button>
            </div>

            {/* Input para la URL */}
            <div className="relative">
                <input
                    type="url"
                    value={sheetUrl}
                    onChange={(e) => {
                        setSheetUrl(e.target.value);
                        setLocalStatus('idle');
                    }}
                    placeholder="https://docs.google.com/spreadsheets/d/..."
                    disabled={isLoading}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg pl-2.5 pr-7 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-600 font-mono"
                />
                {sheetUrl && !isLoading && (
                    <button
                        type="button"
                        onClick={handleClearUrl}
                        className="absolute right-2 top-2 text-slate-400 hover:text-slate-700 cursor-pointer"
                        title="Limpiar enlace"
                    >
                        <X className="w-3.5 h-3.5" />
                    </button>
                )}
            </div>

            {/* Mensajes de estado locales */}
            {localStatus === 'error' && (
                <div className="p-2 bg-rose-50 border border-rose-200 rounded-md text-[11px] text-rose-800 flex items-start gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 text-rose-600 shrink-0 mt-0.5" />
                    <span className="leading-tight">{localMessage}</span>
                </div>
            )}

            {/* Botón de Sincronizar y Estado */}
            <div className="flex items-center gap-2">
                <button
                    type="button"
                    onClick={handleSync}
                    disabled={isLoading || !sheetUrl.trim()}
                    className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all shadow-sm ${
                        isLoading || !sheetUrl.trim()
                            ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                            : 'bg-emerald-600 hover:bg-emerald-700 text-white border border-emerald-600 cursor-pointer'
                    }`}
                >
                    <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                    <span>{isLoading ? 'Sincronizando...' : 'Sincronizar ahora'}</span>
                </button>
            </div>

            {/* Pie con última sincronización */}
            {lastSyncTime && (
                <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1 border-t border-slate-200">
                    <span className="flex items-center gap-1 text-emerald-700 font-medium">
                        <CheckCircle2 className="w-3 h-3" />
                        Última carga:
                    </span>
                    <span className="font-mono text-slate-700">{lastSyncTime}</span>
                </div>
            )}

            {/* Modal de Ayuda / Instrucciones */}
            {showHelp && (
                <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
                    <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-5 shadow-2xl relative text-slate-700">
                        <button
                            type="button"
                            onClick={() => setShowHelp(false)}
                            className="absolute top-3.5 right-3.5 p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        <div className="flex items-center gap-2 mb-3">
                            <div className="p-2 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-lg">
                                <Link2 className="w-5 h-5" />
                            </div>
                            <h3 className="text-base font-bold text-slate-900">
                                ¿Cómo conectar tu Google Sheet?
                            </h3>
                        </div>

                        <p className="text-xs text-slate-600 mb-4 leading-relaxed">
                            Para que la plataforma pueda leer tus datos de Google Drive sin requerir claves de API complejas, solo asegúrate de compartir la hoja como lectura:
                        </p>

                        <ol className="space-y-3 text-xs text-slate-700 mb-5">
                            <li className="flex items-start gap-2.5 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                                <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center shrink-0 text-[11px]">1</span>
                                <div>
                                    <strong className="text-slate-900">Abre tu Google Sheet</strong> en Google Drive y haz clic en el botón verde <strong className="text-emerald-700">"Compartir"</strong> (esquina superior derecha).
                                </div>
                            </li>
                            <li className="flex items-start gap-2.5 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                                <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center shrink-0 text-[11px]">2</span>
                                <div>
                                    En <strong className="text-slate-900">Acceso general</strong>, cámbialo de <em>"Restringido"</em> a:
                                    <div className="mt-1 px-2 py-1 bg-white rounded border border-emerald-300 text-emerald-800 font-medium inline-block">
                                        "Cualquier persona con el enlace" (Rol: Lector)
                                    </div>
                                </div>
                            </li>
                            <li className="flex items-start gap-2.5 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                                <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center shrink-0 text-[11px]">3</span>
                                <div>
                                    Haz clic en <strong className="text-slate-900">"Copiar enlace"</strong> y pégalo en el campo de texto.
                                </div>
                            </li>
                        </ol>

                        <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-[11px] text-slate-600 mb-4">
                            <strong className="text-slate-900">Nota:</strong> Tus columnas de fecha (<code className="text-sky-700 font-mono">dd/mm/aaaa</code>), material y nutrientes seguirán aplicándose exactamente igual que en tus archivos Excel locales.
                        </div>

                        <button
                            type="button"
                            onClick={() => setShowHelp(false)}
                            className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                        >
                            Entendido
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};
