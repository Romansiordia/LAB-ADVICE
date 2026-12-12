
import React, { useState } from 'react';
import { Logo } from './Logo';
import { ChevronLeftIcon } from './icons/ChevronLeftIcon';
import { UserProfile } from '../types';
import { DateInputDDMMYYYY } from './DateInputDDMMYYYY';
import { DataSourceSelector } from './DataSourceSelector';
import { Cloud, ChevronDown } from 'lucide-react';

interface FilterSelectProps {
    id: string;
    label: string;
    value: string;
    onChange: (value: string) => void;
    options: string[];
}

const FilterSelect: React.FC<FilterSelectProps> = ({ id, label, value, onChange, options }) => {
    return (
        <div>
            <label htmlFor={id} className="block text-sm font-semibold text-slate-700 mb-1.5">{label}</label>
            <select
                id={id}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg shadow-sm pl-3 pr-10 py-2 text-left cursor-pointer focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-600 sm:text-sm text-slate-900 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {options.map(option => (
                    <option key={option} value={option}>{option}</option>
                ))}
            </select>
        </div>
    );
};


interface SidebarProps {
    onFileParse: (file: File) => void;
    onGoogleSheetLoaded: (csvText: string, sourceName?: string) => void;
    selectedMaterial: string;
    setSelectedMaterial: (material: string) => void;
    materials: string[];
    isLoading: boolean;
    setIsLoading: (loading: boolean) => void;
    error: string | null;
    onError: (err: string | null) => void;
    infoMessage?: string | null;
    onSuccess: (msg: string | null) => void;
    hasData: boolean;
    isSampleData: boolean;
    onShowFormatHelp: () => void;
    
    selectedSubtipo: string;
    setSelectedSubtipo: (subtipo: string) => void;
    availableSubtipos: string[];

    selectedLote: string;
    setSelectedLote: (lote: string) => void;
    availableLotes: string[];

    selectedCliente: string;
    setSelectedCliente: (cliente: string) => void;
    availableClientes: string[];

    selectedProveedor: string;
    setSelectedProveedor: (proveedor: string) => void;
    availableProveedores: string[];

    selectedOrigen: string;
    setSelectedOrigen: (origen: string) => void;
    availableOrigenes: string[];

    startDate: string | null;
    setStartDate: (date: string | null) => void;
    endDate: string | null;
    setEndDate: (date: string | null) => void;

    isCollapsed: boolean;
    onToggleCollapse: () => void;
    user?: UserProfile | null;
    onLogout?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
    onFileParse,
    onGoogleSheetLoaded,
    selectedMaterial,
    setSelectedMaterial,
    materials,
    isLoading,
    setIsLoading,
    error,
    onError,
    infoMessage,
    onSuccess,
    hasData,
    isSampleData,
    onShowFormatHelp,
    selectedSubtipo,
    setSelectedSubtipo,
    availableSubtipos,
    selectedLote,
    setSelectedLote,
    availableLotes,
    selectedCliente,
    setSelectedCliente,
    availableClientes,
    selectedProveedor,
    setSelectedProveedor,
    availableProveedores,
    selectedOrigen,
    setSelectedOrigen,
    availableOrigenes,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    isCollapsed,
    onToggleCollapse,
    user = null,
    onLogout
}) => {
    const [showSourceManager, setShowSourceManager] = useState<boolean>(!hasData);

    const handleClearDates = () => {
        setStartDate(null);
        setEndDate(null);
    };

    return (
        <aside 
            className={`bg-slate-50 h-screen flex-shrink-0 flex flex-col border-r border-slate-200 transition-all duration-300 ease-in-out relative ${
                isCollapsed ? 'w-0 overflow-hidden md:w-0' : 'w-full md:w-80 p-6 flex flex-col'
            }`}
        >
            <div className={`flex flex-col h-full ${isCollapsed ? 'opacity-0' : 'opacity-100'} transition-opacity duration-300`}>
                <div className="flex items-center justify-between mb-6 flex-shrink-0">
                    <Logo />
                    <button 
                        onClick={onToggleCollapse}
                        className="hidden md:flex p-1.5 text-slate-500 hover:text-sky-700 hover:bg-sky-50 rounded-lg transition-colors cursor-pointer"
                        title="Contraer menú"
                    >
                        <ChevronLeftIcon />
                    </button>
                </div>
                
                <div className="flex flex-col flex-1 overflow-hidden">
                    {error && <div className="text-rose-800 bg-rose-50 border border-rose-200 p-3 rounded-lg text-sm mb-4 flex-shrink-0">{error}</div>}
                    {infoMessage && (
                        <div className="text-sky-900 bg-sky-50 border border-sky-200 p-3 rounded-lg text-xs mb-4 flex-shrink-0 flex items-start space-x-2">
                            <span className="text-sm">ℹ️</span>
                            <span>{infoMessage}</span>
                        </div>
                    )}

                    {/* Origen de Datos: Carga local de Excel o Sincronización Google Sheets */}
                    <div className="mb-4 flex-shrink-0">
                        <button
                            type="button"
                            onClick={() => setShowSourceManager(!showSourceManager)}
                            className="w-full flex items-center justify-between p-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 transition-colors cursor-pointer"
                        >
                            <span className="flex items-center gap-2">
                                <Cloud className="w-4 h-4 text-emerald-600" />
                                <span>Origen de Datos</span>
                            </span>
                            <span className="text-[10px] text-slate-500 flex items-center gap-1 font-medium">
                                {showSourceManager ? 'Ocultar' : 'Cambiar / Sincronizar'}
                                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${showSourceManager ? 'rotate-180' : ''}`} />
                            </span>
                        </button>

                        {showSourceManager && (
                            <div className="mt-2 p-2 bg-slate-50 border border-slate-200 rounded-xl">
                                <DataSourceSelector
                                    onFileParse={onFileParse}
                                    onGoogleSheetLoaded={onGoogleSheetLoaded}
                                    isLoading={isLoading}
                                    setIsLoading={setIsLoading}
                                    onError={onError}
                                    onSuccess={onSuccess}
                                    compact={true}
                                />
                            </div>
                        )}
                    </div>

                    {hasData && (
                        <div className="flex flex-col space-y-5 overflow-y-auto pr-2 pt-2 custom-scrollbar flex-1 pb-4">
                            <FilterSelect 
                                id="material-select"
                                label="Materia Prima"
                                value={selectedMaterial}
                                onChange={setSelectedMaterial}
                                options={materials}
                            />
                            
                            <hr className="border-slate-200" />

                            <div>
                                <div className="flex justify-between items-center mb-2">
                                    <label className="block text-sm font-semibold text-slate-700">
                                        Rango de Fechas <span className="text-[11px] text-slate-500 font-mono font-normal">(dd/mm/aaaa)</span>
                                    </label>
                                    <button
                                        onClick={handleClearDates}
                                        className="text-xs text-sky-700 hover:text-sky-900 font-semibold underline cursor-pointer"
                                    >
                                        Limpiar
                                    </button>
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                    <DateInputDDMMYYYY
                                        id="start-date"
                                        label="Inicio"
                                        value={startDate}
                                        onChange={setStartDate}
                                        max={endDate || undefined}
                                    />
                                    <DateInputDDMMYYYY
                                        id="end-date"
                                        label="Fin"
                                        value={endDate}
                                        onChange={setEndDate}
                                        min={startDate || undefined}
                                    />
                                </div>
                            </div>
                            
                            <FilterSelect
                                id="subtipo-select"
                                label="Subtipo"
                                value={selectedSubtipo}
                                onChange={setSelectedSubtipo}
                                options={availableSubtipos}
                            />
                            <FilterSelect
                                id="lote-select"
                                label="Lote"
                                value={selectedLote}
                                onChange={setSelectedLote}
                                options={availableLotes}
                            />
                            <FilterSelect
                                id="cliente-select"
                                label="Cliente"
                                value={selectedCliente}
                                onChange={setSelectedCliente}
                                options={availableClientes}
                            />
                            <FilterSelect
                                id="proveedor-select"
                                label="Proveedor"
                                value={selectedProveedor}
                                onChange={setSelectedProveedor}
                                options={availableProveedores}
                            />
                            <FilterSelect
                                id="origen-select"
                                label="Origen"
                                value={selectedOrigen}
                                onChange={setSelectedOrigen}
                                options={availableOrigenes}
                            />
                        </div>
                    )}
                </div>
                
                {user && (
                    <div className="mt-auto pt-4 border-t border-slate-200 flex flex-col space-y-3 flex-shrink-0">
                        <div className="flex items-center space-x-3 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                            <div className="w-9 h-9 rounded-full bg-sky-100 border border-sky-200 flex items-center justify-center text-sky-700 font-bold text-sm shrink-0 uppercase">
                                {user.nombre.charAt(0)}
                            </div>
                            <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-1">
                                    <p className="text-xs font-bold text-slate-900 truncate">{user.nombre}</p>
                                </div>
                                <p className="text-[10px] text-slate-500 truncate">{user.usuario}</p>
                                {user.allowedClients && !user.allowedClients.includes('TODOS') && !user.allowedClients.includes('*') ? (
                                    <span className="inline-block mt-1 text-[9px] px-1.5 py-0.5 rounded bg-sky-50 text-sky-800 border border-sky-200 font-mono truncate max-w-full">
                                        Cliente: {user.allowedClients.join(', ')}
                                    </span>
                                ) : (
                                    <span className="inline-block mt-1 text-[9px] px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-mono font-semibold">
                                        Acceso Global
                                    </span>
                                )}
                            </div>
                        </div>
                        <button
                            onClick={onLogout}
                            className="w-full bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold py-2 px-4 rounded-xl text-xs transition-all flex items-center justify-center space-x-1.5 cursor-pointer"
                        >
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                            </svg>
                            <span>Cerrar Sesión</span>
                        </button>
                    </div>
                )}
            </div>
        </aside>
    );
};
