import React, { useMemo } from 'react';
import {
    TrendingUp,
    TrendingDown,
    Minus,
    Activity,
    ShieldCheck,
    AlertTriangle,
    CheckCircle2,
    ClipboardCheck
} from 'lucide-react';
import { NUTRIENTS, MYCOTOXIN_THRESHOLDS, SPECIES_LABELS } from '../constants';
import { RawMaterialData } from '../types';
import { REFERENCE_VALUES } from '../reference-values';
import { DownloadIcon } from './icons/DownloadIcon';

interface NutrientStatsTableProps {
    data: RawMaterialData[];
    material?: string;
    category?: 'nutrients' | 'mycotoxins';
    species?: string;
    isPdfMode?: boolean;
    hideExportButton?: boolean;
    showInsights?: boolean;
}

type TrendDirection = 'up' | 'down' | 'stable' | 'insufficient';
type QualityStatus = 'normal' | 'low' | 'high' | 'safe' | 'warning' | 'unknown';

interface NutrientStatRow {
    label: string;
    unit: string;
    key: string;
    meanNum: number;
    stdDevNum: number;
    minNum: number;
    maxNum: number;
    cvNum: number | null;
    mean: string;
    min: string;
    max: string;
    stdDev: string;
    cv: string;
    count: number;
    status: QualityStatus;
    refRangeString: string;
    trend: TrendDirection;
    pctShift: number;
    baseMean: number;
    recentMean: number;
    outOfControlPct: number;
    exceedThresholdPct: number;
}

const extractUnit = (label: string): string => {
    const match = label.match(/\((.*?)\)/);
    return match ? match[1] : '';
};

export const NutrientStatsTable: React.FC<NutrientStatsTableProps> = ({
    data,
    material,
    category = 'nutrients',
    species = 'betail',
    isPdfMode = false,
    hideExportButton = false,
    showInsights = false
}) => {
    const statsData = useMemo<NutrientStatRow[]>(() => {
        if (!data || data.length === 0) return [];

        const sortedData = [...data].sort(
            (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
        );

        const refValues = material ? REFERENCE_VALUES[material] : null;
        const speciesThresholds = MYCOTOXIN_THRESHOLDS[species];

        const filteredNutrients = category
            ? NUTRIENTS.filter(n => (n.category || 'nutrients') === category)
            : NUTRIENTS;

        return filteredNutrients
            .map(nutrient => {
                const values = sortedData
                    .map(d => d[nutrient.key])
                    .filter((v): v is number => typeof v === 'number' && !isNaN(v) && v !== 0);

                if (values.length === 0) return null;

                const count = values.length;
                const sum = values.reduce((a, b) => a + b, 0);
                const mean = sum / count;
                const min = Math.min(...values);
                const max = Math.max(...values);

                const squaredDiffs = values.map(val => (val - mean) ** 2);
                const variance = squaredDiffs.reduce((acc, val) => acc + val, 0) / (count > 1 ? count - 1 : 1);
                const stdDev = Math.sqrt(variance);
                const cvNum = mean > 0 ? (stdDev / mean) * 100 : null;

                const lcl = mean - stdDev;
                const ucl = mean + stdDev;
                const outOfControlCount = values.filter(v => v < lcl || v > ucl).length;
                const outOfControlPct = count > 0 ? (outOfControlCount / count) * 100 : 0;

                // Validation status
                let status: QualityStatus = 'unknown';
                let refRangeString = `${lcl.toFixed(2)} - ${ucl.toFixed(2)}`;
                let exceedThresholdPct = 0;

                if (category === 'mycotoxins' && speciesThresholds?.[nutrient.key]) {
                    const th = speciesThresholds[nutrient.key];
                    const unit = extractUnit(nutrient.label);
                    refRangeString = `≤ ${th.part1_max} (Lím: ${th.part2_max}${unit ? ` ${unit}` : ''})`;
                    const exceedCount = values.filter(v => v > th.part2_max).length;
                    exceedThresholdPct = count > 0 ? (exceedCount / count) * 100 : 0;

                    if (mean <= th.part1_max) {
                        status = 'safe';
                    } else if (mean <= th.part2_max) {
                        status = 'warning';
                    } else {
                        status = 'high';
                    }
                } else if (refValues && refValues[nutrient.key]) {
                    const range = refValues[nutrient.key];
                    refRangeString = `${range.min.toFixed(2)} - ${range.max.toFixed(2)}`;
                    if (mean < range.min) {
                        status = 'low';
                    } else if (mean > range.max) {
                        status = 'high';
                    } else {
                        status = 'normal';
                    }
                }

                // Chronological trend analysis (recent ~30% vs prior baseline + linear slope)
                let trend: TrendDirection = 'insufficient';
                let pctShift = 0;
                let baseMean = mean;
                let recentMean = mean;

                if (count >= 4) {
                    const recentCount = Math.min(Math.floor(count / 2), Math.max(2, Math.round(count * 0.3)));
                    const baseSlice = values.slice(0, count - recentCount);
                    const recentSlice = values.slice(count - recentCount);

                    baseMean = baseSlice.reduce((a, b) => a + b, 0) / baseSlice.length;
                    recentMean = recentSlice.reduce((a, b) => a + b, 0) / recentSlice.length;
                    pctShift = baseMean > 0 ? ((recentMean - baseMean) / baseMean) * 100 : 0;

                    const meanX = (count - 1) / 2;
                    let num = 0;
                    let den = 0;
                    for (let i = 0; i < count; i++) {
                        num += (i - meanX) * (values[i] - mean);
                        den += (i - meanX) ** 2;
                    }
                    const slope = den > 0 ? num / den : 0;
                    const slopePct = mean > 0 ? ((slope * (count - 1)) / mean) * 100 : 0;
                    const absDiff = Math.abs(recentMean - baseMean);
                    const meaningfulNoiseFloor = category === 'mycotoxins' ? 0.01 : Math.max(0.12 * stdDev, 0.05);

                    if (absDiff >= meaningfulNoiseFloor) {
                        if ((pctShift >= 2.5 && slopePct >= 1.5) || pctShift >= 5) {
                            trend = 'up';
                        } else if ((pctShift <= -2.5 && slopePct <= -1.5) || pctShift <= -5) {
                            trend = 'down';
                        } else {
                            trend = 'stable';
                        }
                    } else {
                        trend = 'stable';
                    }
                }

                return {
                    label: nutrient.label.replace(' (%)', ''),
                    unit: extractUnit(nutrient.label),
                    key: nutrient.key,
                    meanNum: mean,
                    stdDevNum: stdDev,
                    minNum: min,
                    maxNum: max,
                    cvNum,
                    mean: mean.toFixed(2),
                    min: min.toFixed(2),
                    max: max.toFixed(2),
                    stdDev: stdDev.toFixed(2),
                    cv: cvNum !== null ? `${cvNum.toFixed(1)}%` : 'N/A',
                    count,
                    status,
                    refRangeString,
                    trend,
                    pctShift,
                    baseMean,
                    recentMean,
                    outOfControlPct,
                    exceedThresholdPct
                };
            })
            .filter((item): item is NutrientStatRow => item !== null);
    }, [data, material, category, species]);

    const executiveSummary = useMemo(() => {
        if (!statsData.length) return null;

        const isMyco = category === 'mycotoxins';
        const speciesLabel = SPECIES_LABELS.find(s => s.key === species)?.label || species;

        // 1. Trends summary
        const upRows = statsData.filter(r => r.trend === 'up').sort((a, b) => b.pctShift - a.pctShift);
        const downRows = statsData.filter(r => r.trend === 'down').sort((a, b) => a.pctShift - b.pctShift);
        const stableRows = statsData.filter(r => r.trend === 'stable');
        const insufficientRows = statsData.filter(r => r.trend === 'insufficient');

        let trendHeadline = '';
        if (insufficientRows.length === statsData.length) {
            trendHeadline = 'Se requieren al menos 4 muestras por parámetro para evaluar tendencias en el tiempo.';
        } else if (upRows.length === 0 && downRows.length === 0) {
            trendHeadline = `Comportamiento estable en los ${stableRows.length} parámetros evaluados, sin cambios bruscos en las entregas recientes.`;
        } else {
            const parts: string[] = [];
            if (upRows.length > 0) {
                const topUp = upRows[0];
                const others = upRows.slice(1, 3).map(r => r.label.replace(/\s*\(.*?\)/, ''));
                const extra = others.length > 0 ? ` (también subió ${others.join(' y ')})` : '';
                parts.push(
                    `${topUp.label.replace(/\s*\(.*?\)/, '')} va al alza (+${topUp.pctShift.toFixed(1)}% reciente: ${topUp.baseMean.toFixed(2)} → ${topUp.recentMean.toFixed(2)})${extra}`
                );
            }
            if (downRows.length > 0) {
                const topDown = downRows[0];
                const others = downRows.slice(1, 3).map(r => r.label.replace(/\s*\(.*?\)/, ''));
                const extra = others.length > 0 ? ` (también bajó ${others.join(' y ')})` : '';
                parts.push(
                    `${topDown.label.replace(/\s*\(.*?\)/, '')} va a la baja (${topDown.pctShift.toFixed(1)}% reciente: ${topDown.baseMean.toFixed(2)} → ${topDown.recentMean.toFixed(2)})${extra}`
                );
            }
            trendHeadline = parts.join('. ') + '.';
        }

        // 2. Stability & Uniformity summary
        const withCv = statsData.filter(r => r.cvNum !== null && r.count >= 2).sort((a, b) => (a.cvNum ?? 0) - (b.cvNum ?? 0));
        let stabilityText = '';
        if (withCv.length === 0) {
            stabilityText = 'Se necesita más de una muestra por parámetro para medir la consistencia entre lotes.';
        } else {
            const mostConsistent = withCv[0];
            const mostVariable = withCv[withCv.length - 1];
            const highDispersionCount = withCv.filter(r => (r.cvNum ?? 0) > (isMyco ? 40 : 8)).length;

            if (withCv.length === 1) {
                stabilityText = `${mostConsistent.label.replace(/\s*\(.*?\)/, '')} presenta una variación relativa de ${mostConsistent.cv} (rango ${mostConsistent.min} a ${mostConsistent.max}).`;
            } else {
                stabilityText = `Mayor uniformidad en ${mostConsistent.label.replace(/\s*\(.*?\)/, '')} (CV ${mostConsistent.cv}; DE ${mostConsistent.stdDev}). Mayor dispersión en ${mostVariable.label.replace(/\s*\(.*?\)/, '')} (CV ${mostVariable.cv}, rango ${mostVariable.min}–${mostVariable.max}).`;
                if (highDispersionCount > 0 && !isMyco) {
                    stabilityText += ` Hay ${highDispersionCount} parámetro${highDispersionCount > 1 ? 's' : ''} con variabilidad elevada (>8%).`;
                }
            }
        }

        // 3. Compliance & Alerts
        let complianceText = '';
        let overallBadge: { label: string; cls: string } = {
            label: 'Calidad Estable',
            cls: 'bg-emerald-50 text-emerald-800 border-emerald-300'
        };

        if (isMyco) {
            const riskRows = statsData.filter(r => r.status === 'high');
            const limitRows = statsData.filter(r => r.status === 'warning');
            const safeRows = statsData.filter(r => r.status === 'safe');

            if (riskRows.length > 0) {
                overallBadge = { label: 'Riesgo Toxicológico', cls: 'bg-rose-50 text-rose-800 border-rose-300' };
                complianceText = `Alerta para ${speciesLabel}: ${riskRows.map(r => `${r.label.replace(/\s*\(.*?\)/, '')} (prom. ${r.mean}, máx ${r.max})`).join(', ')} supera el límite crítico.`;
            } else if (limitRows.length > 0) {
                overallBadge = { label: 'Precaución (Límite)', cls: 'bg-amber-50 text-amber-800 border-amber-300' };
                complianceText = `${safeRows.length} de ${statsData.length} micotoxinas en zona segura para ${speciesLabel}. Atención preventiva en ${limitRows.map(r => `${r.label.replace(/\s*\(.*?\)/, '')} (prom. ${r.mean})`).join(', ')}.`;
            } else {
                const peakRow = [...statsData].sort((a, b) => b.exceedThresholdPct - a.exceedThresholdPct)[0];
                if (peakRow && peakRow.exceedThresholdPct > 0) {
                    overallBadge = { label: 'Con Picos Puntuales', cls: 'bg-amber-50 text-amber-800 border-amber-300' };
                    complianceText = `Los promedios están en nivel seguro para ${speciesLabel}, pero ${peakRow.label.replace(/\s*\(.*?\)/, '')} tuvo ${peakRow.exceedThresholdPct.toFixed(1)}% de muestras puntuales sobre el límite (máx ${peakRow.max}).`;
                } else {
                    complianceText = `Todas las micotoxinas analizadas (${statsData.length}) se mantienen dentro de los límites seguros para ${speciesLabel}.`;
                }
            }
        } else {
            const lowRows = statsData.filter(r => r.status === 'low');
            const highRows = statsData.filter(r => r.status === 'high');
            const normalRows = statsData.filter(r => r.status === 'normal');
            const evaluated = lowRows.length + highRows.length + normalRows.length;
            const outlierRow = [...statsData].sort((a, b) => b.outOfControlPct - a.outOfControlPct)[0];

            if (lowRows.length > 0 || highRows.length > 0) {
                overallBadge = { label: 'Requiere Revisión', cls: 'bg-amber-50 text-amber-800 border-amber-300' };
                const issues: string[] = [];
                if (lowRows.length > 0) issues.push(`por debajo de referencia: ${lowRows.map(r => `${r.label} (${r.mean})`).join(', ')}`);
                if (highRows.length > 0) issues.push(`por encima de referencia: ${highRows.map(r => `${r.label} (${r.mean})`).join(', ')}`);
                complianceText = `${normalRows.length} de ${evaluated} parámetros evaluados en rango normal. Desviación ${issues.join(' y ')}.`;
            } else if (evaluated > 0) {
                complianceText = `Todos los parámetros con estándar definido (${normalRows.length}/${evaluated}) cumplen dentro del rango de referencia para ${material}.`;
                if (outlierRow && outlierRow.outOfControlPct >= 25) {
                    overallBadge = { label: 'Atención en Variación', cls: 'bg-amber-50 text-amber-800 border-amber-300' };
                    complianceText += ` Sin embargo, ${outlierRow.label} registró ${outlierRow.outOfControlPct.toFixed(0)}% de muestras fuera de ±1 DE.`;
                }
            } else {
                if (outlierRow && outlierRow.outOfControlPct >= 25) {
                    overallBadge = { label: 'Con Variación', cls: 'bg-amber-50 text-amber-800 border-amber-300' };
                    complianceText = `Sin rango fijo asignado para "${material}". El parámetro con más lotes fuera de control (±1 DE) es ${outlierRow.label} (${outlierRow.outOfControlPct.toFixed(0)}%).`;
                } else {
                    complianceText = `Sin tabla de referencia fija para "${material}"; la mayoría de los lotes se mantienen concentrados dentro de ±1 desviación estándar.`;
                }
            }
        }

        // 4. Practical recommendation
        let actionText = '';
        if (isMyco) {
            const hasRiskOrWarn = statsData.some(r => r.status === 'high' || r.status === 'warning');
            const risingMyco = upRows[0];
            if (hasRiskOrWarn) {
                actionText = `Ajustar dosis de secuestrante de micotoxinas, segregar lotes con picos altos y priorizar su uso en especies menos sensibles.`;
            } else if (risingMyco) {
                actionText = `Vigilar la tendencia ascendente de ${risingMyco.label.replace(/\s*\(.*?\)/, '')} en próximos recibos de almacén aunque el promedio actual siga seguro.`;
            } else {
                actionText = `Inocuidad controlada para ${speciesLabel}; mantener el plan rutinario de muestreo al recibo.`;
            }
        } else {
            const humedadRow = statsData.find(r => r.key === 'humedad');
            const proteinaRow = statsData.find(r => r.key === 'proteina');
            if (humedadRow && (humedadRow.trend === 'up' || humedadRow.status === 'high')) {
                actionText = `Revisar condiciones de secado y almacenamiento por aumento/nivel alto de humedad (${humedadRow.mean}%), ya que favorece deterioro y hongos.`;
            } else if (proteinaRow && (proteinaRow.trend === 'down' || proteinaRow.status === 'low')) {
                actionText = `Actualizar la matriz nutricional de formulación considerando la baja en proteína (${proteinaRow.mean}%) y revisar consistencia con el proveedor.`;
            } else if (upRows.length > 0 || downRows.length > 0) {
                const topMover = upRows[0] || downRows[0];
                actionText = `Dar seguimiento al cambio reciente en ${topMover.label} y validar si obedece a cambio de proveedor, origen o lote antes de ajustar dietas.`;
            } else if (withCv.length > 0 && (withCv[withCv.length - 1].cvNum ?? 0) > 10) {
                const noisy = withCv[withCv.length - 1];
                actionText = `Aplicar margen de seguridad en formulación para ${noisy.label} debido a su dispersión entre entregas (CV ${noisy.cv}).`;
            } else {
                actionText = `Lote consistente y predecible: no se requieren ajustes urgentes en la matriz nutricional ni en los criterios de recepción.`;
            }
        }

        return {
            overallBadge,
            trendHeadline,
            stabilityText,
            complianceText,
            actionText
        };
    }, [statsData, category, material, species]);

    const getTrendLabel = (trend: TrendDirection): string => {
        switch (trend) {
            case 'up':
                return 'Al alza';
            case 'down':
                return 'A la baja';
            case 'stable':
                return 'Estable';
            default:
                return 'Sin tendencia';
        }
    };

    const handleDownloadCsv = () => {
        if (!statsData.length) return;

        const headers = ['Parámetro', 'Promedio', 'Rango Ref.', 'Estado', 'Tendencia', 'CV (%)', 'Mínimo', 'Máximo', 'Desv. Estándar', 'Muestras'];
        const rows = statsData.map(item => [
            item.label,
            item.mean,
            item.refRangeString,
            item.status,
            getTrendLabel(item.trend),
            item.cv,
            item.min,
            item.max,
            item.stdDev,
            item.count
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

    if (!statsData.length) {
        return (
            <div className={`flex items-center justify-center h-full ${isPdfMode ? 'text-slate-500' : 'text-slate-400'}`}>
                No hay datos suficientes para calcular estadísticas.
            </div>
        );
    }

    const getStatusBadge = (status: QualityStatus) => {
        if (isPdfMode) {
            switch (status) {
                case 'normal':
                    return <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-300">Normal</span>;
                case 'safe':
                    return <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-300">Seguro</span>;
                case 'warning':
                    return <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-300">Límite</span>;
                case 'low':
                    return <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-300">Bajo</span>;
                case 'high':
                    return (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-rose-50 text-rose-800 border border-rose-300">
                            {category === 'mycotoxins' ? 'Riesgo' : 'Alto'}
                        </span>
                    );
                default:
                    return <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-slate-100 text-slate-600 border border-slate-200">N/A</span>;
            }
        }

        switch (status) {
            case 'normal':
            case 'safe':
                return <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-ui-success/20 text-ui-success">{status === 'safe' ? 'Seguro' : 'Normal'}</span>;
            case 'low':
            case 'warning':
                return <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-ui-warning/20 text-ui-warning">{status === 'warning' ? 'Límite' : 'Bajo'}</span>;
            case 'high':
                return <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-ui-warning/20 text-ui-warning">{category === 'mycotoxins' ? 'Riesgo' : 'Alto'}</span>;
            default:
                return <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200">N/A</span>;
        }
    };

    const getTrendBadge = (row: NutrientStatRow) => {
        switch (row.trend) {
            case 'up':
                return (
                    <span
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-sky-50 text-sky-800 border border-sky-300 whitespace-nowrap"
                        title={`Cambio reciente: +${row.pctShift.toFixed(1)}% (${row.baseMean.toFixed(2)} → ${row.recentMean.toFixed(2)})`}
                    >
                        <TrendingUp className="w-3 h-3" />
                        Al alza
                    </span>
                );
            case 'down':
                return (
                    <span
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-300 whitespace-nowrap"
                        title={`Cambio reciente: ${row.pctShift.toFixed(1)}% (${row.baseMean.toFixed(2)} → ${row.recentMean.toFixed(2)})`}
                    >
                        <TrendingDown className="w-3 h-3" />
                        A la baja
                    </span>
                );
            case 'stable':
                return (
                    <span
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-300 whitespace-nowrap"
                        title={`Variación reciente: ${row.pctShift >= 0 ? '+' : ''}${row.pctShift.toFixed(1)}%`}
                    >
                        <Minus className="w-3 h-3" />
                        Estable
                    </span>
                );
            default:
                return <span className="text-xs text-slate-400 font-mono">—</span>;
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
                            <th className={`px-4 py-3 text-center font-bold ${isPdfMode ? 'text-slate-800 uppercase tracking-wider text-xs' : 'text-slate-400'}`}>Tendencia</th>
                            <th className={`px-4 py-3 text-right font-bold ${isPdfMode ? 'text-slate-800 uppercase tracking-wider text-xs' : 'text-slate-400'}`}>Mín</th>
                            <th className={`px-4 py-3 text-right font-bold ${isPdfMode ? 'text-slate-800 uppercase tracking-wider text-xs' : 'text-slate-400'}`}>Max</th>
                            <th className={`px-4 py-3 text-right font-bold ${isPdfMode ? 'text-slate-800 uppercase tracking-wider text-xs' : 'text-slate-400'}`}>DE</th>
                            <th className={`px-4 py-3 text-right font-bold ${isPdfMode ? 'text-slate-800 uppercase tracking-wider text-xs' : 'text-slate-400'}`}>CV%</th>
                            <th className={`px-4 py-3 text-right font-bold ${isPdfMode ? 'text-slate-800 uppercase tracking-wider text-xs' : 'text-slate-400'}`}>N</th>
                        </tr>
                    </thead>
                    <tbody className={`${isPdfMode ? 'divide-y divide-slate-200 bg-white' : 'divide-y divide-ui-border bg-ui-card'}`}>
                        {statsData.map((row, idx) => (
                            <tr key={idx} className={`${isPdfMode ? 'hover:bg-slate-50 transition-colors even:bg-slate-50/60' : 'hover:bg-ui-darkest transition-colors'}`}>
                                <td className={`px-4 py-2 font-bold ${isPdfMode ? 'text-slate-900' : 'text-slate-300'}`}>{row.label}</td>
                                <td className={`px-4 py-2 text-right font-black ${isPdfMode ? 'text-slate-900 font-mono text-base' : 'text-slate-100 font-semibold'}`}>{row.mean}</td>
                                <td className={`px-4 py-2 text-center text-xs font-mono font-medium ${isPdfMode ? 'text-slate-600' : 'text-slate-400'}`}>{row.refRangeString}</td>
                                <td className="px-4 py-2 text-center">{getStatusBadge(row.status)}</td>
                                <td className="px-4 py-2 text-center">{getTrendBadge(row)}</td>
                                <td className={`px-4 py-2 text-right font-mono font-medium ${isPdfMode ? 'text-slate-600' : 'text-slate-400'}`}>{row.min}</td>
                                <td className={`px-4 py-2 text-right font-mono font-medium ${isPdfMode ? 'text-slate-600' : 'text-slate-400'}`}>{row.max}</td>
                                <td className={`px-4 py-2 text-right font-mono font-medium ${isPdfMode ? 'text-slate-600' : 'text-slate-400'}`}>{row.stdDev}</td>
                                <td className={`px-4 py-2 text-right font-mono font-medium ${isPdfMode ? 'text-slate-700' : 'text-slate-400'}`}>{row.cv}</td>
                                <td className={`px-4 py-2 text-right font-mono font-bold ${isPdfMode ? 'text-slate-700' : 'text-slate-400'}`}>{row.count}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {showInsights && executiveSummary && (
                <div className="mt-6 bg-white border border-slate-300 rounded-xl p-5 shadow-sm">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
                        <div className="flex items-start gap-2.5">
                            <div className="p-2 rounded-lg bg-sky-50 border border-sky-200 text-sky-700 shrink-0">
                                <ClipboardCheck className="w-5 h-5" />
                            </div>
                            <div>
                                <h4 className="text-sm font-bold text-slate-900">
                                    Resumen Ejecutivo e Interpretación de Tendencias
                                </h4>
                                <p className="text-xs text-slate-600 mt-0.5">
                                    Lectura directa de los {data.length} registros filtrados ({material || 'Todos'} · {category === 'mycotoxins' ? 'Micotoxinas' : 'Calidad Nutricional'}).
                                </p>
                            </div>
                        </div>
                        <span className={`self-start sm:self-center px-3 py-1 rounded-lg border text-xs font-bold whitespace-nowrap ${executiveSummary.overallBadge.cls}`}>
                            {executiveSummary.overallBadge.label}
                        </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-1.5">
                            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-800">
                                <TrendingUp className="w-4 h-4 text-sky-700 shrink-0" />
                                <span>1. Tendencia Reciente (Subidas y Bajadas)</span>
                            </div>
                            <p className="text-xs text-slate-700 leading-relaxed">
                                {executiveSummary.trendHeadline}
                            </p>
                        </div>

                        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-1.5">
                            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-800">
                                <Activity className="w-4 h-4 text-slate-700 shrink-0" />
                                <span>2. Estabilidad y Uniformidad entre Lotes</span>
                            </div>
                            <p className="text-xs text-slate-700 leading-relaxed">
                                {executiveSummary.stabilityText}
                            </p>
                        </div>

                        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-1.5">
                            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-800">
                                {executiveSummary.overallBadge.label.includes('Estable') ? (
                                    <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                                ) : (
                                    <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                                )}
                                <span>3. Cumplimiento y Puntos de Atención</span>
                            </div>
                            <p className="text-xs text-slate-700 leading-relaxed">
                                {executiveSummary.complianceText}
                            </p>
                        </div>

                        <div className="bg-sky-50/70 border border-sky-200 rounded-xl p-4 space-y-1.5">
                            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-900">
                                <CheckCircle2 className="w-4 h-4 text-sky-700 shrink-0" />
                                <span>4. Conclusión Práctica</span>
                            </div>
                            <p className="text-xs text-slate-800 font-medium leading-relaxed">
                                {executiveSummary.actionText}
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
