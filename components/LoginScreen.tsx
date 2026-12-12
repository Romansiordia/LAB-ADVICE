import React, { useState } from 'react';
import { KeyRound, Mail, User, ShieldAlert, ArrowRight, BookOpen, ChevronDown, ChevronUp, CheckCircle, Database } from 'lucide-react';
import { UserProfile } from '../types';

interface LoginScreenProps {
  onLoginSuccess: (user: UserProfile) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLoginSuccess }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [showGuide, setShowGuide] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError('Por favor, ingresa tu usuario y contraseña.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: username.trim(),
          password: password.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Usuario o contraseña incorrectos.');
      }

      setSuccessMsg(`¡Bienvenido, ${data.user.nombre}!`);
      
      // Delay to show a smooth success state before transitioning
      setTimeout(() => {
        onLoginSuccess(data.user);
      }, 1000);

    } catch (err: any) {
      setError(err.message || 'Error al conectar con el servidor.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col justify-center items-center p-4 relative overflow-y-auto">
      <div className="w-full max-w-md z-10 flex flex-col space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 bg-sky-50 rounded-2xl border border-sky-200 mb-2">
            <Database className="w-8 h-8 text-sky-600" />
          </div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 uppercase font-sans">
            LAB <span className="text-sky-600">ADVICE</span>
          </h1>
          <p className="text-xs text-slate-600 max-w-xs mx-auto">
            Plataforma de Control de Calidad y Análisis de Materias Primas Pecuarias
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-sky-500/20 via-sky-600 to-sky-500/20" />

          <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center justify-between">
            <span>Iniciar Sesión</span>
            <span className="text-[10px] bg-sky-50 text-sky-700 border border-sky-200 px-2 py-0.5 rounded-full flex items-center gap-1 font-mono font-semibold">
              <CheckCircle className="w-3 h-3" /> Secure Auth
            </span>
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Username Input */}
            <div className="space-y-1.5">
              <label htmlFor="username" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                Usuario / Correo
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <User className="w-4 h-4" />
                </div>
                <input
                  id="username"
                  type="text"
                  required
                  placeholder="ej. romansiordias@gmail.com o admin"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-600 transition-all"
                  disabled={isLoading}
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-1.5">
              <label htmlFor="password" className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                Contraseña
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <KeyRound className="w-4 h-4" />
                </div>
                <input
                  id="password"
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-600 transition-all"
                  disabled={isLoading}
                />
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-rose-50 border border-rose-200 text-rose-800 text-xs px-3 py-2.5 rounded-xl flex items-start gap-2.5 animate-shake">
                <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold block">Error de acceso</span>
                  {error}
                </div>
              </div>
            )}

            {/* Success Message */}
            {successMsg && (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs px-3 py-2.5 rounded-xl flex items-center gap-2.5">
                <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="font-semibold">{successMsg}</span>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-sky-600 hover:bg-sky-700 text-white font-bold py-2.5 px-4 rounded-xl active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-sm disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  <span>Verificando credenciales...</span>
                </>
              ) : (
                <>
                  <span>Ingresar</span>
                  <ArrowRight className="w-4 h-4 stroke-[3]" />
                </>
              )}
            </button>
          </form>

          {/* Collapsible Info Guide */}
          <div className="mt-6 pt-4 border-t border-slate-200">
            <button
              onClick={() => setShowGuide(!showGuide)}
              className="w-full flex items-center justify-between text-xs text-slate-600 hover:text-sky-700 transition-colors font-semibold cursor-pointer"
              type="button"
            >
              <span className="flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" /> ¿Cómo conectar tu Google Sheet?
              </span>
              {showGuide ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            {showGuide && (
              <div className="mt-3 space-y-3 text-xs text-slate-600 leading-relaxed max-h-[220px] overflow-y-auto pr-1 custom-scrollbar">
                <p>
                  Puedes controlar el acceso de los usuarios agregando o modificando registros en una hoja de Google Sheets en tiempo real. Sigue estos simples pasos:
                </p>
                <ol className="list-decimal pl-4 space-y-1.5 text-slate-600">
                  <li>
                    Crea una hoja en Google Sheets con las siguientes columnas en la primera fila:
                    <div className="bg-slate-100 text-sky-800 font-mono py-1 px-2 rounded mt-1 select-all border border-slate-200 text-center text-[11px]">
                      usuario, contraseña, nombre, clientes_permitidos
                    </div>
                    <span className="text-[10px] text-slate-500 block mt-1">
                      *(Nota: La columna <code className="text-slate-900 font-semibold">clientes_permitidos</code> es opcional. Usa <code className="text-sky-700 font-semibold">TODOS</code> para administradores o especifica el nombre del cliente ej. <code className="text-slate-900 font-semibold">SALVADOR ALDRETE IBARRA</code>).*
                    </span>
                  </li>
                  <li>
                    Agrega las filas con las credenciales y permisos de tus usuarios.
                  </li>
                  <li>
                    Haz clic en <span className="text-slate-900 font-semibold">Archivo &gt; Compartir &gt; Publicar en la Web</span>.
                  </li>
                  <li>
                    Selecciona tu pestaña y elige el formato <span className="text-sky-700 font-semibold">Valores separados por comas (.csv)</span>. Haz clic en "Publicar".
                  </li>
                  <li>
                    Copia la URL generada y agrégala en tus secretos de Vercel o en las variables de entorno como:
                    <div className="bg-slate-100 text-slate-900 font-mono py-1 px-2 rounded mt-1 select-all border border-slate-200 text-center">
                      GOOGLE_SHEET_CSV_URL
                    </div>
                  </li>
                </ol>
                <div className="bg-sky-50 border border-sky-200 p-2.5 rounded-xl text-[11px] text-slate-700">
                  <span className="font-bold text-sky-800 block mb-1">Acceso de pruebas out-of-the-box:</span>
                  Mientras configuras tu hoja, puedes ingresar con:
                  <ul className="list-disc pl-4 mt-1 space-y-0.5 text-slate-700">
                    <li><strong className="text-slate-900">Administrador global:</strong> <code className="text-slate-900">admin</code> / Clave: <code className="text-slate-900">admin123</code> (Acceso a todos)</li>
                    <li><strong className="text-slate-900">Usuario de Román:</strong> <code className="text-slate-900">romansiordias@gmail.com</code> / Clave: <code className="text-slate-900">lab123</code> (Acceso a todos)</li>
                    <li><strong className="text-slate-900">Usuario con Cliente Asignado:</strong> <code className="text-slate-900">salvador@empresa.com</code> / Clave: <code className="text-slate-900">salvador123</code> (Solo ve a Salvador Aldrete)</li>
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer info */}
        <div className="text-center text-[10px] text-slate-400">
          Desarrollado en entorno seguro y conectado a Google Cloud Platform
        </div>
      </div>
    </div>
  );
};
