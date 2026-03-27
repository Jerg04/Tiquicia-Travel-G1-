import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'; // <-- NUEVA LIBRERÍA

function AdminDashboard() {
  const navigate = useNavigate();
  const [estadisticas, setEstadisticas] = useState({
    totalIngresos: 0,
    totalReservas: 0,
    totalViajesIA: 0,
    todasLasReservas: [],
    logsAuditoria: [],
    datosGrafico: [] // <-- NUEVO ESTADO PARA EL GRÁFICO
  });

  useEffect(() => {
    const userString = localStorage.getItem('usuario');
    if (!userString) { navigate('/login'); return; }
    
    const user = JSON.parse(userString);
    if (user.rol !== 'admin') { navigate('/perfil'); return; }

    let todasReservas = [];
    let contadorViajesIA = 0;
    let ingresosCalculados = 0;
    let logsExtraidos = JSON.parse(localStorage.getItem('sistema_auditoria') || '[]');
    
    // Diccionario para contar reservas por destino (Para el gráfico)
    let conteoDestinos = {};

    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      
      if (key.startsWith('reservas_')) {
        const reservasUsuario = JSON.parse(localStorage.getItem(key));
        const emailUsuario = key.replace('reservas_', '');
        
        reservasUsuario.forEach(r => {
          todasReservas.push({ ...r, cliente: emailUsuario });
          const precioNumerico = parseInt(r.precio.replace(/\D/g, ''));
          ingresosCalculados += precioNumerico || 0;

          // Llenamos los datos del gráfico
          if (conteoDestinos[r.nombre]) {
            conteoDestinos[r.nombre] += 1;
          } else {
            conteoDestinos[r.nombre] = 1;
          }
        });
      }
      
      if (key.startsWith('viajesIA_')) {
        contadorViajesIA += JSON.parse(localStorage.getItem(key)).length;
      }
    }

    if (logsExtraidos.length === 0) {
       logsExtraidos = [{ id: 'LOG-001', fecha: new Date().toLocaleString(), usuario: 'admin@tiquiciatravel.com', accion: 'SYSTEM_LOGIN', detalle: 'Acceso inicial al sistema de auditoría' }];
       localStorage.setItem('sistema_auditoria', JSON.stringify(logsExtraidos));
    }

    // Convertimos el diccionario en un arreglo para Recharts
    const dataGraficoFormateada = Object.keys(conteoDestinos).map(nombre => ({
      nombreDestino: nombre,
      Ventas: conteoDestinos[nombre]
    }));

    setEstadisticas({
      totalIngresos: ingresosCalculados,
      totalReservas: todasReservas.length,
      totalViajesIA: contadorViajesIA,
      todasLasReservas: todasReservas,
      logsAuditoria: logsExtraidos,
      datosGrafico: dataGraficoFormateada
    });

  }, [navigate]);

  const cerrarSesion = () => {
    localStorage.removeItem('usuario');
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-slate-900 py-12 px-6 font-sans">
      <div className="container mx-auto max-w-6xl">
        
        <div className="flex justify-between items-center bg-slate-800 p-6 rounded-2xl mb-8 border-l-4 border-emerald-500 shadow-2xl">
          <div>
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">🛡️ Panel de Control</h1>
            <p className="text-emerald-400">Acceso Nivel: Administrador Supremo</p>
          </div>
          <button onClick={cerrarSesion} className="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-6 rounded-lg transition">Cerrar Sesión Segura</button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-slate-800 p-6 rounded-2xl shadow-xl border border-slate-700">
            <h3 className="text-slate-400 text-sm font-bold uppercase tracking-wider mb-2">Total Ingresos Simulados</h3>
            <p className="text-4xl font-black text-emerald-400">₡{estadisticas.totalIngresos.toLocaleString()}</p>
          </div>
          <div className="bg-slate-800 p-6 rounded-2xl shadow-xl border border-slate-700">
            <h3 className="text-slate-400 text-sm font-bold uppercase tracking-wider mb-2">Reservas Exitosas</h3>
            <p className="text-4xl font-black text-blue-400">{estadisticas.totalReservas}</p>
          </div>
          <div className="bg-slate-800 p-6 rounded-2xl shadow-xl border border-slate-700">
            <h3 className="text-slate-400 text-sm font-bold uppercase tracking-wider mb-2">Itinerarios IA</h3>
            <p className="text-4xl font-black text-purple-400">{estadisticas.totalViajesIA}</p>
          </div>
        </div>

        {/* --- NUEVO: GRÁFICO DE BARRAS DE RENDIMIENTO --- */}
        <div className="bg-slate-800 rounded-2xl shadow-xl p-6 border border-slate-700 mb-8">
          <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">📊 Rendimiento de Destinos (Top Ventas)</h3>
          {estadisticas.datosGrafico.length === 0 ? (
            <div className="text-center text-slate-500 py-10">No hay suficientes datos de ventas para generar el gráfico.</div>
          ) : (
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={estadisticas.datosGrafico} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="nombreDestino" stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                  <YAxis stroke="#94a3b8" tick={{ fill: '#94a3b8' }} allowDecimals={false} />
                  <Tooltip cursor={{ fill: '#1e293b' }} contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#fff', borderRadius: '8px' }} />
                  <Bar dataKey="Ventas" fill="#10b981" radius={[4, 4, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* TABLA 1: BITÁCORA */}
          <div className="bg-black rounded-2xl shadow-xl overflow-hidden border border-slate-800 h-96 flex flex-col">
            <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-900">
              <h3 className="text-lg font-bold text-red-400 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span> Audit Trail
              </h3>
            </div>
            <div className="overflow-x-auto flex-grow custom-scrollbar">
              <table className="w-full text-left text-slate-400 font-mono text-xs">
                <thead className="bg-slate-900 text-slate-500">
                  <tr><th className="px-4 py-2">Timestamp</th><th className="px-4 py-2">Usuario / Acción</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {estadisticas.logsAuditoria.map((log, index) => (
                    <tr key={index} className="hover:bg-slate-800 transition">
                      <td className="px-4 py-3 text-emerald-500">{log.fecha}</td>
                      <td className="px-4 py-3"><span className="text-blue-400">{log.usuario}</span> <br/><span className="text-yellow-500 font-bold">{log.accion}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* TABLA 2: RESERVAS */}
          <div className="bg-slate-800 rounded-2xl shadow-xl overflow-hidden border border-slate-700 h-96 flex flex-col">
            <div className="p-4 border-b border-slate-700"><h3 className="text-lg font-bold text-white">Reservas Globales</h3></div>
            <div className="overflow-x-auto flex-grow custom-scrollbar">
              <table className="w-full text-left text-slate-300 text-sm">
                <thead className="bg-slate-900 text-slate-400 text-xs uppercase font-bold">
                  <tr><th className="px-4 py-2">Cliente</th><th className="px-4 py-2">Destino / Valor</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-700/50">
                  {estadisticas.todasLasReservas.length === 0 ? (
                    <tr><td colSpan="2" className="px-6 py-8 text-center text-slate-500">Sin reservas.</td></tr>
                  ) : (
                    estadisticas.todasLasReservas.map((res, i) => (
                      <tr key={i} className="hover:bg-slate-700/30 transition">
                        <td className="px-4 py-3 font-bold text-emerald-400">{res.cliente}</td>
                        <td className="px-4 py-3">{res.nombre} <br/><span className="font-bold">{res.precio}</span></td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

export default AdminDashboard;