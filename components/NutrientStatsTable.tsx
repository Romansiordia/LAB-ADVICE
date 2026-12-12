
import React, { useMemo } from 'react';
import { NUTRIENTS } from '../constants';
import { RawMaterialData } from '../types';
import { REFERENCE_VALUES } from '../reference-values';
import { DownloadIcon } from './icons/DownloadIcon';

interface NutrientStatsTableProps {
    data: RawMaterialData[];
    material?: string;
    category?: 'nutrients' | 'mycotoxins';
    isPdfMode?: boolean;
    hideExportButton?: boolean;
}

export const NutrientStatsTable: React.FC<NutrientStatsTableProps> = ({ data, material, category, isPdfMode = false, hideExportButton = false }) => {
    
    const statsData = useMemo(() => {
        if (!data || data.length === 0) return [];

        const refValues = material ? REFERENCE_VALUES[material] : null;

        const filteredNutrients = category 
            ? NUTRIENTS.filter(n => (n.category || 'nutrients') === category)
            : NUTRIENTS;

        return filteredNutrients.map(nutrient => {
            const values = data
                .map(d => d[nutrient.key])
                .filter((v): v is number => typeof v === 'number' && !isNaN(v) && v !== 0);

            if (values.length === 0) return null;

            const count = values.length;
            const sum = values.reduce((a, b) => a + b, 0);
            const mean = sum / count;
            const min = Math.min(...values);
            const max = Math.max(...values);
            
            // Variance/StdDev
            const squaredDiffs = values.map(val => (val - mean) ** 2);
            const variance = squaredDiffs.reduce((acc, val) => acc + val, 0) / (count > 1 ? count - 1 : 1);
            const stdDev = Math.sqrt(variance);

            // Validation Logic
            let status: 'normal' | 'low' | 'high' | 'unknown' = 'unknown';
            
            const lcl = mean - stdDev;
            const ucl = mean + stdDev;
            let refRangeString = `${lcl.toFixed(2)} - ${ucl.toFixed(2)}`;

            if (refValues && refValues[nutrient.key]) {
                const range = refValues[nutrient.key];
                
                if (mean < range.min) {
                    status = 'low';
                } else if (mean > range.max) {
                    status = 'high';
                } else {
                    status = 'normal';
                }
            }

            return {
                label: nutrient.label.replace(' (%)', ''),
                key: nutrient.key,
                mean: mean.toFixed(2),
                min: min.toFixed(2),
                max: max.toFixed(2),
                stdDev: stdDev.toFixed(2),
                count,
                status,
                refRangeString
            };
        }).filter(item => item !== null);
    }, [data, material]);

    const handleDownloadCsv = () => {
        if (!statsData.length) return;
        
        const headers = ['Parámetro', 'Promedio', 'Referencia', 'Estado', 'Mínimo', 'Máximo', 'Desv. Estándar', 'Muestras'];
        const rows = statsData.map(item => [
            item!.label,
            item!.mean,
            item!.refRangeString,
            item!.status,
            item!.min,
            item!.max,
            item!.stdDev,
            item!.count
        ]);

        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', 'estadisticas_calidad.csv');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    if (!statsData.length) return (
        <div className={`flex items-center justify-center h-full ${isPdfMode ? 'text-slate-500' : 'text-slate-400'}`}>
            No hay datos suficientes para calcular estadísticas.
        </div>
    );

    const getStatusBadge = (status: string) => {
        if (isPdfMode) {
            switch (status) {
                case 'normal':
                    return <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-300">Normal</span>;
                case 'low':
                    return <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-300">Bajo</span>;
                case 'high':
                    return <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-rose-50 text-rose-800 border border-rose-300">Alto</span>;
                default:
                    return <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-slate-100 text-slate-600 border border-slate-200">N/A</span>;
            }
        }

        switch (status) {
            case 'normal':
                return <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-ui-success/20 text-ui-success">Normal</span>;
            case 'low':
                return <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-ui-warning/20 text-ui-warning">Bajo</span>;
            case 'high':
                return <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-ui-warning/20 text-ui-warning">Alto</span>;
            default:
                return <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200">N/A</span>;
        }
    };

    return (
        <div className="flex flex-col h-full">
            {!hideExportButton && (
                <div className="flex justify-end mb-2">
                    <button 
                        onClick={handleDownloadCsv}
                        className="flex items-center text-xs bg-sky-50 text-sky-700 hover:bg-sky-100 py-1.5 px-3 rounded-lg transition-colors border border-sky-200 cursor-pointer"
                        title="Descargar tabla en CSV"
                    >
                        <DownloadIcon />
                        <span className="ml-1 font-semibold">Descargar CSV</span>
                    </button>
                </div>
            )}
            <div className={`overflow-auto flex-1 border rounded-xl ${isPdfMode ? 'border-slate-300 shadow-sm bg-white' : 'border-ui-border'}`}>
                <table className={`min-w-full text-sm ${isPdfMode ? 'divide-y divide-slate-200' : 'divide-y divide-ui-border'}`}>
                    <thead className={`sticky top-0 z-10 shadow-sm ${isPdfMode ? 'bg-slate-100 border-b border-slate-300 text-slate-800' : 'bg-ui-darkest'}`}>
                        <tr>
                            <th className={`px-4 py-3 text-left font-bold ${isPdfMode ? 'text-slate-800 uppercase tracking-wider text-xs' : 'text-slate-400'}`}>Parámetro</th>
                            <th className={`px-4 py-3 text-right font-bold ${isPdfMode ? 'text-slate-800 uppercase tracking-wider text-xs' : 'text-slate-400'}`}>Promedio</th>
                            <th className={`px-4 py-3 text-center font-bold ${isPdfMode ? 'text-slate-800 uppercase tracking-wider text-xs' : 'text-slate-400'}`}>Rango Ref.</th>
                            <th className={`px-4 py-3 text-center font-bold ${isPdfMode ? 'text-slate-800 uppercase tracking-wider text-xs' : 'text-slate-400'}`}>Estado</th>
                            <th className={`px-4 py-3 text-right font-bold ${isPdfMode ? 'text-slate-800 uppercase tracking-wider text-xs' : 'text-slate-400'}`}>Mín</th>
                            <th className={`px-4 py-3 text-right font-bold ${isPdfMode ? 'text-slate-800 uppercase tracking-wider text-xs' : 'text-slate-400'}`}>Max</th>
                            <th className={`px-4 py-3 text-right font-bold ${isPdfMode ? 'text-slate-800 uppercase tracking-wider text-xs' : 'text-slate-400'}`}>DE</th>
                            <th className={`px-4 py-3 text-right font-bold ${isPdfMode ? 'text-slate-800 uppercase tracking-wider text-xs' : 'text-slate-400'}`}>N</th>
                        </tr>
                    </thead>
                    <tbody className={`${isPdfMode ? 'divide-y divide-slate-200 bg-white' : 'divide-y divide-ui-border bg-ui-card'}`}>
                        {statsData.map((row, idx) => (
                            <tr key={idx} className={`${isPdfMode ? 'hover:bg-slate-50 transition-colors even:bg-slate-50/60' : 'hover:bg-ui-darkest transition-colors'}`}>
                                <td className={`px-4 py-2 font-bold ${isPdfMode ? 'text-slate-900' : 'text-slate-300'}`}>{row!.label}</td>
                                <td className={`px-4 py-2 text-right font-black ${isPdfMode ? 'text-slate-900 font-mono text-base' : 'text-slate-100 font-semibold'}`}>{row!.mean}</td>
                                <td className={`px-4 py-2 text-center text-xs font-mono font-medium ${isPdfMode ? 'text-slate-600' : 'text-slate-400'}`}>{row!.refRangeString}</td>
                                <td className="px-4 py-2 text-center">{getStatusBadge(row!.status)}</td>
                                <td className={`px-4 py-2 text-right font-mono font-medium ${isPdfMode ? 'text-slate-600' : 'text-slate-400'}`}>{row!.min}</td>
                                <td className={`px-4 py-2 text-right font-mono font-medium ${isPdfMode ? 'text-slate-600' : 'text-slate-400'}`}>{row!.max}</td>
                                <td className={`px-4 py-2 text-right font-mono font-medium ${isPdfMode ? 'text-slate-600' : 'text-slate-400'}`}>{row!.stdDev}</td>
                                <td className={`px-4 py-2 text-right font-mono font-bold ${isPdfMode ? 'text-slate-700' : 'text-slate-400'}`}>{row!.count}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );

}
