import React from 'react';
import { NUTRIENTS } from '../constants';
import { XIcon } from './icons/XIcon';

interface DataFormatModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export const DataFormatModal: React.FC<DataFormatModalProps> = ({ isOpen, onClose }) => {
    if (!isOpen) return null;

    const nutrientHeaders = NUTRIENTS.map(n => n.key);
    const otherHeaders = ['Cliente', 'Proveedor', 'Origen'];

    return (
        <div 
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex justify-center items-center z-50 transition-opacity"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
        >
            <div 
                className="bg-white border border-slate-200 rounded-2xl shadow-xl p-6 m-4 max-w-5xl w-full text-slate-700 relative transform transition-all max-h-[90vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
            >
                <button 
                    onClick={onClose} 
                    className="absolute top-4 right-4 text-slate-500 hover:text-slate-900 hover:bg-slate-100 p-1.5 rounded-lg transition-colors cursor-pointer"
                    aria-label="Cerrar modal"
                >
                    <XIcon />
                </button>
                <h2 className="text-2xl font-bold text-slate-900 mb-3">Formato de Archivo Requerido</h2>
                <p className="mb-4 text-sm text-slate-600">
                    Para asegurar una correcta visualización, tu archivo (CSV o Excel) debe contener las siguientes columnas en la primera fila (cabeceras). El orden no es estricto, pero los nombres deben coincidir.
                </p>

                <div className="mb-5 p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-start space-x-3">
                    <span className="text-2xl">📊</span>
                    <div>
                        <h3 className="font-bold text-emerald-900 text-sm mb-1">Recomendado: Cargar directamente en Excel (.xlsx o .xls)</h3>
                        <p className="text-xs text-emerald-800 leading-relaxed">
                            Al subir tu archivo de Excel original, las columnas permanecen <strong>fijas por posición de celda</strong> (Columna I = Proteína, Columna J = Humedad, etc.). No tienes que preocuparte por comas vacías, delimitadores ni separadores como en los archivos CSV.
                        </p>
                    </div>
                </div>

                <div className="mb-6 p-4 bg-slate-50 border border-slate-200 rounded-xl">
                    <h3 className="font-bold text-sky-800 mb-2">Notas Importantes:</h3>
                    <ul className="list-disc list-inside text-sm space-y-1.5 text-slate-700">
                        <li>Las columnas <code className="bg-slate-200 text-slate-900 px-1.5 py-0.5 rounded text-xs font-mono">date</code> (o <code className="bg-slate-200 text-slate-900 px-1.5 py-0.5 rounded text-xs font-mono">Fecha</code>) y <code className="bg-slate-200 text-slate-900 px-1.5 py-0.5 rounded text-xs font-mono">material</code> (o <code className="bg-slate-200 text-slate-900 px-1.5 py-0.5 rounded text-xs font-mono">Materia Prima</code>) son <span className="font-bold text-slate-900">obligatorias</span>.</li>
                        <li>Las columnas <code className="bg-slate-200 text-slate-900 px-1.5 py-0.5 rounded text-xs font-mono">No Id</code>, <code className="bg-slate-200 text-slate-900 px-1.5 py-0.5 rounded text-xs font-mono">subtipo</code>, <code className="bg-slate-200 text-slate-900 px-1.5 py-0.5 rounded text-xs font-mono">Lote</code>, <code className="bg-slate-200 text-slate-900 px-1.5 py-0.5 rounded text-xs font-mono">Cliente</code>, <code className="bg-slate-200 text-slate-900 px-1.5 py-0.5 rounded text-xs font-mono">Proveedor</code>, y <code className="bg-slate-200 text-slate-900 px-1.5 py-0.5 rounded text-xs font-mono">Origen</code> son <span className="font-bold text-slate-900">opcionales</span>.</li>
                        <li><span className="font-semibold text-sky-800">Formatos de fecha aceptados:</span> Se admiten múltiples formatos: <code className="bg-slate-200 text-slate-900 px-1.5 py-0.5 rounded text-xs font-mono">DD/MM/AAAA</code>, <code className="bg-slate-200 text-slate-900 px-1.5 py-0.5 rounded text-xs font-mono">MM/DD/AAAA</code>, <code className="bg-slate-200 text-slate-900 px-1.5 py-0.5 rounded text-xs font-mono">AAAA-MM-DD</code>, nombres de mes (ej. <code className="bg-slate-200 text-slate-900 px-1.5 py-0.5 rounded text-xs font-mono">1-ago-2026</code> o <code className="bg-slate-200 text-slate-900 px-1.5 py-0.5 rounded text-xs font-mono">1 de agosto de 2026</code>), años de 2 dígitos (<code className="bg-slate-200 text-slate-900 px-1.5 py-0.5 rounded text-xs font-mono">8/1/26</code>), fechas con hora, y números de serie de Excel (<code className="bg-slate-200 text-slate-900 px-1.5 py-0.5 rounded text-xs font-mono">46235</code>).</li>
                        <li>Las cabeceras aceptan acentos, mayúsculas, minúsculas y sufijos (ej. <code className="bg-slate-200 text-slate-900 px-1.5 py-0.5 rounded text-xs font-mono">Proteína (%)</code>, <code className="bg-slate-200 text-slate-900 px-1.5 py-0.5 rounded text-xs font-mono">Almidón</code>, <code className="bg-slate-200 text-slate-900 px-1.5 py-0.5 rounded text-xs font-mono">Fósforo</code>).</li>
                        <li><span className="font-semibold text-emerald-700">Recomendación:</span> Puedes cargar directamente tu archivo en formato <code className="bg-slate-200 text-slate-900 px-1.5 py-0.5 rounded text-xs font-mono">.xlsx</code> o <code className="bg-slate-200 text-slate-900 px-1.5 py-0.5 rounded text-xs font-mono">.xls</code>. Excel mantiene la posición fija de cada columna y previene desfasamientos causados por comas vacías en archivos CSV.</li>
                        <li>Los nombres de las columnas (cabeceras) no distinguen entre mayúsculas y minúsculas (ej. <code className="bg-slate-200 text-slate-900 px-1.5 py-0.5 rounded text-xs font-mono">no id</code> es igual que <code className="bg-slate-200 text-slate-900 px-1.5 py-0.5 rounded text-xs font-mono">No Id</code>).</li>
                        <li>Los nombres de las columnas de nutrientes deben coincidir con los "keys" de la tabla de abajo (ej. <code className="bg-slate-200 text-slate-900 px-1.5 py-0.5 rounded text-xs font-mono">proteina</code>, <code className="bg-slate-200 text-slate-900 px-1.5 py-0.5 rounded text-xs font-mono">humedad</code>).</li>
                        <li>Solo necesitas incluir las columnas de los nutrientes que deseas analizar.</li>
                        <li>Las celdas sin valor numérico serán ignoradas.</li>
                    </ul>
                </div>

                <h3 className="text-lg font-bold text-slate-900 mb-2">Tabla de Ejemplo Simplificada:</h3>
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                    <table className="min-w-full divide-y divide-slate-200 text-sm">
                        <thead className="bg-slate-100 text-slate-800">
                            <tr>
                                <th className="px-4 py-2 text-left font-semibold">No Id</th>
                                <th className="px-4 py-2 text-left font-semibold">date</th>
                                <th className="px-4 py-2 text-left font-semibold">material</th>
                                <th className="px-4 py-2 text-left font-semibold">subtipo</th>
                                <th className="px-4 py-2 text-left font-semibold">Lote</th>
                                {otherHeaders.map(key => (
                                     <th key={key} className="px-4 py-2 text-left font-semibold">{key}</th>
                                ))}
                                {nutrientHeaders.slice(0, 3).map(key => (
                                    <th key={key} className="px-4 py-2 text-left font-semibold">{key}</th>
                                ))}
                                <th className="px-4 py-2 text-left font-semibold">...</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-slate-200 text-slate-700">
                            <tr>
                                <td className="px-4 py-2 whitespace-nowrap">ID-1051</td>
                                <td className="px-4 py-2 whitespace-nowrap">26/10/2023</td>
                                <td className="px-4 py-2 whitespace-nowrap">Soya</td>
                                <td className="px-4 py-2 whitespace-nowrap">Harina</td>
                                <td className="px-4 py-2 whitespace-nowrap">LT-431</td>
                                <td className="px-4 py-2 whitespace-nowrap">Cliente A</td>
                                <td className="px-4 py-2 whitespace-nowrap">Cargill</td>
                                <td className="px-4 py-2 whitespace-nowrap">Argentina</td>
                                <td className="px-4 py-2 whitespace-nowrap">46.5</td>
                                <td className="px-4 py-2 whitespace-nowrap">12.1</td>
                                <td className="px-4 py-2 whitespace-nowrap">1.8</td>
                                <td className="px-4 py-2 whitespace-nowrap">...</td>
                            </tr>
                            <tr>
                                <td className="px-4 py-2 whitespace-nowrap">ID-9082</td>
                                <td className="px-4 py-2 whitespace-nowrap">26/10/2023</td>
                                <td className="px-4 py-2 whitespace-nowrap">Maiz</td>
                                <td className="px-4 py-2 whitespace-nowrap">Grano Entero</td>
                                <td className="px-4 py-2 whitespace-nowrap">LT-771</td>
                                <td className="px-4 py-2 whitespace-nowrap">Cliente B</td>
                                <td className="px-4 py-2 whitespace-nowrap">ADM</td>
                                <td className="px-4 py-2 whitespace-nowrap">USA</td>
                                <td className="px-4 py-2 whitespace-nowrap">8.8</td>
                                <td className="px-4 py-2 whitespace-nowrap">14.5</td>
                                <td className="px-4 py-2 whitespace-nowrap">4.2</td>
                                <td className="px-4 py-2 whitespace-nowrap">...</td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                 <div className="mt-6 text-right">
                    <button 
                        onClick={onClose} 
                        className="bg-sky-600 hover:bg-sky-700 text-white font-bold py-2 px-5 rounded-lg transition-colors cursor-pointer"
                    >
                        Entendido
                    </button>
                </div>
            </div>
        </div>
    );
};