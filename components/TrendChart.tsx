
import React, { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Brush, ReferenceLine } from 'recharts';
import { getPrintContrastingColor } from '../constants';

interface TrendChartProps {
    data: { date: string, value: number, noId?: string, lote?: string }[];
    nutrient: string;
    color?: string;
    isCompact?: boolean;
    isPdfMode?: boolean;
    hideBrush?: boolean;
}

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        const dataItem = payload[0].payload;
        return (
            <div className="bg-white border border-slate-200 p-3 rounded-lg shadow-lg text-xs space-y-1.5 min-w-[160px] text-slate-800">
                <p className="text-slate-900 font-bold border-b border-slate-200 pb-1 mb-1">
                    {isNaN(Date.parse(label)) ? label : new Date(label).toLocaleDateString('es-ES', { dateStyle: 'medium' })}
                </p>
                {dataItem.noId && (
                    <p className="text-slate-600">
                        <span className="font-semibold text-sky-700">ID Muestra:</span>{' '}
                        <span className="font-mono bg-slate-100 px-1.5 py-0.5 rounded text-[11px] text-slate-900">{dataItem.noId}</span>
                    </p>
                )}
                {dataItem.lote && (
                    <p className="text-slate-600">
                        <span className="font-semibold text-slate-700">Lote:</span>{' '}
                        <span className="font-mono bg-slate-100 px-1.5 py-0.5 rounded text-[11px] text-slate-900">{dataItem.lote}</span>
                    </p>
                )}
                <p className="text-slate-900 font-semibold mt-1">
                    {payload[0].name}: <span className="text-sky-700 text-sm font-bold">{dataItem.value}</span>
                </p>
            </div>
        );
    }
    return null;
};

export const TrendChart: React.FC<TrendChartProps> = ({ data, nutrient, color, isCompact = false, isPdfMode = false, hideBrush = false }) => {
    const stats = useMemo(() => {
        if (!data || data.length === 0) return null;
        
        const values = data.map(d => d.value);
        const mean = values.reduce((a, b) => a + b, 0) / values.length;
        const variance = values.length > 1 ? values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / (values.length - 1) : 0;
        const stdDev = Math.sqrt(variance);
        
        return {
            mean,
            ucl: mean + (1 * stdDev), // Límite de Control Superior
            lcl: mean - (1 * stdDev)  // Límite de Control Inferior
        };
    }, [data]);

    const chartColor = getPrintContrastingColor(color || "#06b6d4", isPdfMode);

    if (!data || data.length === 0 || !stats) {
        return <div className={`flex items-center justify-center h-full ${isPdfMode ? 'text-slate-500' : 'text-slate-400'}`}>No hay datos disponibles para esta selección.</div>;
    }

    const formatDate = (tickItem: string) => {
        return new Date(tickItem).toLocaleDateString('es-ES', { month: 'short', day: 'numeric' });
    };

    return (
        <ResponsiveContainer width="100%" height="100%">
            <LineChart
                data={data}
                margin={isCompact ? { top: 10, right: 10, left: 10, bottom: 5 } : {
                    top: 5,
                    right: 30,
                    left: 0,
                    bottom: 5,
                }}
            >
                {!isCompact && (
                    <CartesianGrid 
                        strokeDasharray="3 3" 
                        stroke={isPdfMode ? "#e2e8f0" : "rgba(255,255,255,0.1)"} 
                    />
                )}
                <XAxis 
                    dataKey="date" 
                    tickFormatter={formatDate} 
                    stroke={isPdfMode ? "#64748b" : "#94a3b8"} 
                    fontSize={11} 
                    fontWeight={isPdfMode ? 600 : 500}
                    tick={{ fill: isPdfMode ? '#334155' : '#cbd5e1' }}
                    hide={isCompact} 
                    axisLine={isCompact ? { stroke: isPdfMode ? '#cbd5e1' : '#94a3b8', strokeWidth: 1 } : true}
                />
                {/* We show the XAxis line even in compact mode to provide a baseline */}
                {isCompact && <XAxis dataKey="date" hide={false} tick={false} axisLine={{ stroke: isPdfMode ? '#cbd5e1' : '#94a3b8', strokeWidth: 1 }} height={1} />}
                
                <YAxis 
                    stroke={isPdfMode ? "#64748b" : "#94a3b8"} 
                    fontSize={11} 
                    fontWeight={isPdfMode ? 600 : 500}
                    tick={{ fill: isPdfMode ? '#334155' : '#cbd5e1' }}
                    domain={['auto', 'auto']} 
                    hide={isCompact} 
                />
                
                <Tooltip content={<CustomTooltip />} />
                {!isCompact && (
                    <Legend 
                        verticalAlign="top" 
                        height={36} 
                        formatter={() => (
                            <span className={isPdfMode ? "text-slate-800 font-bold text-xs" : "text-slate-200 text-xs"}>
                                Tendencia Diaria ({nutrient})
                            </span>
                        )} 
                    />
                )}
                {!isCompact && !hideBrush && (
                    <Brush 
                        dataKey="date" 
                        height={30} 
                        stroke="#94a3b8" 
                        fill="#f8fafc"
                        tickFormatter={formatDate}
                    />
                )}
                
                {!isCompact && (
                    <ReferenceLine 
                        y={stats.ucl} 
                        stroke={isPdfMode ? "#dc2626" : "#f43f5e"} 
                        strokeDasharray="3 3" 
                        opacity={isPdfMode ? 0.85 : 0.5} 
                        label={{ position: 'insideTopRight', value: 'LCS', fill: isPdfMode ? '#dc2626' : '#f43f5e', fontSize: 10, fontWeight: 700 }} 
                    />
                )}
                {!isCompact && (
                    <ReferenceLine 
                        y={stats.mean} 
                        stroke={isPdfMode ? "#16a34a" : "#22c55e"} 
                        strokeDasharray="3 3" 
                        opacity={isPdfMode ? 0.85 : 0.5} 
                        label={{ position: 'insideTopRight', value: 'LC', fill: isPdfMode ? '#16a34a' : '#22c55e', fontSize: 10, fontWeight: 700 }} 
                    />
                )}
                {!isCompact && (
                    <ReferenceLine 
                        y={stats.lcl} 
                        stroke={isPdfMode ? "#dc2626" : "#f43f5e"} 
                        strokeDasharray="3 3" 
                        opacity={isPdfMode ? 0.85 : 0.5} 
                        label={{ position: 'insideBottomRight', value: 'LCI', fill: isPdfMode ? '#dc2626' : '#f43f5e', fontSize: 10, fontWeight: 700 }} 
                    />
                )}

                {isCompact && <ReferenceLine y={stats.ucl} stroke={isPdfMode ? "#dc2626" : "#f43f5e"} strokeDasharray="2 2" opacity={0.4} />}
                {isCompact && <ReferenceLine y={stats.mean} stroke={isPdfMode ? "#16a34a" : "#22c55e"} strokeDasharray="2 2" opacity={0.4} />}
                {isCompact && <ReferenceLine y={stats.lcl} stroke={isPdfMode ? "#dc2626" : "#f43f5e"} strokeDasharray="2 2" opacity={0.4} />}

                <Line isAnimationActive={false} 
                    type="monotone" 
                    dataKey="value" 
                    name={nutrient} 
                    stroke={chartColor} 
                    strokeWidth={isCompact ? 3 : (isPdfMode ? 2.5 : 2)} 
                    dot={isCompact ? false : { r: isPdfMode ? 3 : 2, fill: chartColor }} 
                    activeDot={{ r: 6 }} 
                    connectNulls
                    animationDuration={1000}
                />
            </LineChart>
        </ResponsiveContainer>
    );
};

