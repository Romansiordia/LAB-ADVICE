import React from 'react';
import { RawMaterialData } from '../types';

interface DataTableProps {
    data: (RawMaterialData & { value: number })[];
    nutrient: string;
}

export const DataTable: React.FC<DataTableProps> = ({ data, nutrient }) => {
    if (!data || data.length === 0) {
        return null;
    }
    
    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        const day = String(date.getUTCDate()).padStart(2, '0');
        const month = String(date.getUTCMonth() + 1).padStart(2, '0');
        const year = date.getUTCFullYear();
        return `${day}-${month}-${year}`;
    };

    return (
        <div className="bg-slate-100 border border-slate-300 p-4 rounded-xl shadow-sm">
            <h3 className="text-lg font-bold text-slate-900 mb-4">Datos Crudos (primeras 50 filas)</h3>
            <div className="overflow-x-auto max-h-96 border border-slate-300 rounded-lg">
                <table className="min-w-full divide-y divide-slate-200">
                    <thead className="bg-slate-50 sticky top-0">
                        <tr>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">No Id</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">Fecha</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">Subtipo</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">Lote</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">Materia Prima</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">Cliente</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">Proveedor</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">Origen</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">{nutrient}</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-slate-200">
                        {data.slice(0, 50).map((item, index) => (
                            <tr key={index} className="hover:bg-slate-50">
                                <td className="px-6 py-3 whitespace-nowrap text-sm text-slate-700 font-mono">{item.noId || '-'}</td>
                                <td className="px-6 py-3 whitespace-nowrap text-sm text-slate-700">{formatDate(item.date)}</td>
                                <td className="px-6 py-3 whitespace-nowrap text-sm text-slate-700">{item.subtipo || '-'}</td>
                                <td className="px-6 py-3 whitespace-nowrap text-sm text-slate-700 font-mono">{item.lote || '-'}</td>
                                <td className="px-6 py-3 whitespace-nowrap text-sm text-slate-900 font-medium">{item.material}</td>
                                <td className="px-6 py-3 whitespace-nowrap text-sm text-slate-700">{item.Cliente || '-'}</td>
                                <td className="px-6 py-3 whitespace-nowrap text-sm text-slate-700">{item.Proveedor || '-'}</td>
                                <td className="px-6 py-3 whitespace-nowrap text-sm text-slate-700">{item.Origen || '-'}</td>
                                <td className="px-6 py-3 whitespace-nowrap text-sm font-bold text-sky-700 font-mono">{item.value.toFixed(2)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};