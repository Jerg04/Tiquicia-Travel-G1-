import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2'; 
import { jsPDF } from 'jspdf'; 

function Perfil() {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState(null);
  const [reservas, setReservas] = useState([]);
  const [viajesIA, setViajesIA] = useState([]);
  const [favoritos, setFavoritos] = useState([]); 

  // Estados para editar Reservas (Fechas)
  const [editandoReservaId, setEditandoReservaId] = useState(null);
  const [nuevaFechaInicio, setNuevaFechaInicio] = useState('');
  const [nuevaFechaFin, setNuevaFechaFin] = useState('');
  const [validandoDisponibilidad, setValidandoDisponibilidad] = useState(false);

  // Estados para editar Viajes IA (CRUD)
  const [editandoViajeIndex, setEditandoViajeIndex] = useState(null);
  const [viajeEditado, setViajeEditado] = useState({ titulo: '', presupuesto: '', transporte: '' });

  // Utilidad para saber si el Modo Oscuro está activo y cambiar las Alertas
  const isDark = () => document.documentElement.classList.contains('dark');

  useEffect(() => {
    const user = localStorage.getItem('usuario');
    if (!user) {
      navigate('/login');
    } else {
      const usuarioObj = JSON.parse(user);
      setUsuario(usuarioObj);
      setReservas(JSON.parse(localStorage.getItem(`reservas_${usuarioObj.email}`) || '[]'));
      setViajesIA(JSON.parse(localStorage.getItem(`viajesIA_${usuarioObj.email}`) || '[]'));
      setFavoritos(JSON.parse(localStorage.getItem(`favoritos_${usuarioObj.email}`) || '[]'));
    }
  }, [navigate]);

  const cerrarSesion = () => {
    localStorage.removeItem('usuario');
    navigate('/');
  };

  // --- LÓGICA DE RESERVAS ---
  const cancelarReserva = (idReserva) => {
    Swal.fire({
      title: '¿Cancelar Reserva?',
      text: "Se aplicarán las políticas de reembolso establecidas.",
      icon: 'warning',
      background: isDark() ? '#1e293b' : '#ffffff',
      color: isDark() ? '#f8fafc' : '#1e293b',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Sí, cancelar',
      cancelButtonText: 'Volver'
    }).then((result) => {
      if (result.isConfirmed) {
        const nuevasReservas = reservas.filter(r => r.idReserva !== idReserva);
        setReservas(nuevasReservas);
        localStorage.setItem(`reservas_${usuario.email}`, JSON.stringify(nuevasReservas));
        
        Swal.fire({
          title: 'Cancelada', 
          text: 'La reserva ha sido eliminada.', 
          icon: 'success',
          background: isDark() ? '#1e293b' : '#ffffff',
          color: isDark() ? '#f8fafc' : '#1e293b',
        });
      }
    });
  };

  const iniciarEdicionReserva = (reserva) => {
    setEditandoReservaId(reserva.idReserva);
    setNuevaFechaInicio(reserva.fechaInicio);
    setNuevaFechaFin(reserva.fechaFin);
  };

  const guardarNuevasFechas = (e, idReserva) => {
    e.preventDefault();
    setValidandoDisponibilidad(true);

    setTimeout(() => {
      setValidandoDisponibilidad(false);
      const hayEspacio = Math.random() > 0.2; 
      
      if (hayEspacio) {
        const reservasActualizadas = reservas.map(r => {
          if (r.idReserva === idReserva) return { ...r, fechaInicio: nuevaFechaInicio, fechaFin: nuevaFechaFin };
          return r;
        });
        setReservas(reservasActualizadas);
        localStorage.setItem(`reservas_${usuario.email}`, JSON.stringify(reservasActualizadas));
        setEditandoReservaId(null);
        
        Swal.fire({
          title: '¡Fechas Actualizadas!', 
          text: 'Hay disponibilidad y tus fechas fueron modificadas.', 
          icon: 'success',
          background: isDark() ? '#1e293b' : '#ffffff',
          color: isDark() ? '#f8fafc' : '#1e293b',
        });
      } else {
        Swal.fire({
          title: 'Sin disponibilidad', 
          text: 'Lo sentimos, no hay espacios para estas fechas.', 
          icon: 'error',
          background: isDark() ? '#1e293b' : '#ffffff',
          color: isDark() ? '#f8fafc' : '#1e293b',
        });
      }
    }, 1500);
  };

  // --- LÓGICA CRUD PARA VIAJES IA ---
  const eliminarViajeIA = (indexAEliminar) => {
    Swal.fire({
      title: '¿Borrar itinerario?',
      text: "No podrás recuperar esta planificación de IA.",
      icon: 'question',
      background: isDark() ? '#1e293b' : '#ffffff',
      color: isDark() ? '#f8fafc' : '#1e293b',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Sí, borrarlo',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        const nuevosViajes = viajesIA.filter((_, index) => index !== indexAEliminar);
        setViajesIA(nuevosViajes);
        localStorage.setItem(`viajesIA_${usuario.email}`, JSON.stringify(nuevosViajes));
        
        Swal.fire({ 
          title: '¡Borrado!', 
          icon: 'success', 
          timer: 1500, 
          showConfirmButton: false,
          background: isDark() ? '#1e293b' : '#ffffff',
          color: isDark() ? '#f8fafc' : '#1e293b',
        });
      }
    });
  };

  const iniciarEdicionViaje = (index, viaje) => {
    setEditandoViajeIndex(index);
    setViajeEditado({ 
      titulo: viaje.titulo, 
      presupuesto: viaje.presupuesto, 
      transporte: viaje.transporte 
    });
  };

  const guardarEdicionViaje = (indexAGuardar) => {
    const nuevosViajes = [...viajesIA];
    nuevosViajes[indexAGuardar] = {
      ...nuevosViajes[indexAGuardar], 
      titulo: viajeEditado.titulo,
      presupuesto: viajeEditado.presupuesto,
      transporte: viajeEditado.transporte
    };
    
    setViajesIA(nuevosViajes);
    localStorage.setItem(`viajesIA_${usuario.email}`, JSON.stringify(nuevosViajes));
    setEditandoViajeIndex(null); 
  };

  const descargarItinerarioTxt = (viaje) => {
    let contenido = `✈️ ITINERARIO DE VIAJE: ${viaje.titulo.toUpperCase()} ✈️\n`;
    contenido += `=================================================\n`;
    contenido += `Duración: ${viaje.dias} días\nPresupuesto: ${viaje.presupuesto}\nTransporte: ${viaje.transporte}\n`;
    if (viaje.urlMapa) contenido += `Ruta en Maps: ${viaje.urlMapa}\n`;
    contenido += `\nDETALLE POR DÍA:\n`;
    viaje.itinerario.forEach(item => { contenido += `\n📍 DÍA ${item.dia} - ${item.lugar}:\n   ${item.plan}\n`; });
    
    const blob = new Blob([contenido], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `Itinerario_TiquiciaTravel_${viaje.dias}dias.txt`;
    a.click();
  };

  // --- 🎨 PDF PROFESIONAL "ENTERPRISE" ---
  const descargarItinerarioPDF = (viaje) => {
    const doc = new jsPDF();
    
    // Función para limpiar Emojis (jsPDF no soporta emojis y hace que se vea feo)
    const limpiarTexto = (texto) => texto.replace(/[^\w\sÁÉÍÓÚáéíóúÑñ.,()/-]/g, '').trim();

    // 1. Encabezado Verde Oscuro
    doc.setFillColor(15, 23, 42); // Slate-900
    doc.rect(0, 0, 210, 45, 'F');
    
    // 2. Textos del Membrete
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(26);
    doc.setFont("helvetica", "bold");
    doc.text("TiquiciaTravel", 20, 25);
    
    doc.setTextColor(16, 185, 129); // Emerald-500
    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.text("ITINERARIO INTELIGENTE DE VIAJE", 20, 35);

    // 3. Título del Viaje
    doc.setTextColor(30, 41, 59); // Slate-800
    doc.setFontSize(18);
    doc.setFont("helvetica", "bold");
    doc.text(limpiarTexto(viaje.titulo.toUpperCase()), 20, 60);

    // 4. Caja de Resumen Elegante
    doc.setFillColor(248, 250, 252); // Slate-50
    doc.setDrawColor(226, 232, 240); // Slate-200
    doc.roundedRect(20, 68, 170, 25, 3, 3, 'FD');

    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139); // Slate-500
    doc.setFont("helvetica", "bold");
    doc.text("DURACIÓN:", 25, 78);
    doc.text("PRESUPUESTO:", 85, 78);
    doc.text("TRANSPORTE:", 145, 78);

    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42); // Slate-900
    doc.setFont("helvetica", "normal");
    doc.text(`${viaje.dias} Días`, 25, 85);
    doc.text(limpiarTexto(viaje.presupuesto), 85, 85);
    doc.text(limpiarTexto(viaje.transporte), 145, 85);

    // 5. Línea de Tiempo (Día a Día)
    let y = 115;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.setTextColor(16, 185, 129); // Emerald
    doc.text("TU RUTA DETALLADA:", 20, 105);

    doc.setDrawColor(16, 185, 129);
    doc.setLineWidth(0.6);

    viaje.itinerario.forEach((item, index) => {
      // Salto de página automático
      if (y > 260) {
        doc.addPage();
        y = 20;
      }
      
      // Dibujar "Punto" del Timeline
      doc.setFillColor(16, 185, 129);
      doc.circle(23, y - 1.5, 2, 'F');
      
      // Dibujar "Línea conectora" (excepto en el último)
      if (index !== viaje.itinerario.length - 1) {
        doc.line(23, y + 2, 23, y + 16);
      }

      // Título del Día
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.setTextColor(30, 41, 59);
      doc.text(`DÍA ${item.dia} - ${limpiarTexto(item.lugar)}`, 30, y);

      // Descripción del Plan (Word Wrap automático)
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(71, 85, 105);
      const textLines = doc.splitTextToSize(limpiarTexto(item.plan), 155);
      doc.text(textLines, 30, y + 6);

      // Espaciado dinámico dependiendo de cuánto texto haya
      y += (textLines.length * 5) + 12; 
    });

    // 6. Pie de Página
    doc.setFontSize(9);
    doc.setTextColor(148, 163, 184);
    doc.text("Generado por el Motor de Inteligencia Turística - TiquiciaTravel", 105, 290, null, null, "center");

    // Ejecutar Descarga
    doc.save(`TiquiciaTravel_${limpiarTexto(viaje.titulo).replace(/\s+/g, '_')}.pdf`);
  };

  if (!usuario) return null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 py-12 px-6 transition-colors duration-500">
      <div className="container mx-auto max-w-5xl">
        
        {/* Cabecera */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-lg p-8 mb-8 flex justify-between items-center border-l-8 border-emerald-500 transition-colors duration-500">
          <div>
            <h2 className="text-3xl font-extrabold text-slate-800 dark:text-white transition-colors duration-500">Hola, {usuario.nombre} 👋</h2>
            <p className="text-slate-500 dark:text-slate-400">{usuario.email}</p>
          </div>
          <button onClick={cerrarSesion} className="bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 font-bold px-6 py-2 rounded-xl hover:bg-red-100 dark:hover:bg-red-500/20 transition-colors">
            Cerrar Sesión
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          
          {/* Columna 1: Reservas Confirmadas */}
          <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-lg p-8 transition-colors duration-500 border border-transparent dark:border-slate-700">
            <h3 className="text-2xl font-bold text-slate-800 dark:text-white mb-6 border-b border-slate-100 dark:border-slate-700 pb-4">Tus Reservas 🎟️</h3>
            {reservas.length === 0 ? (
              <p className="text-slate-500 dark:text-slate-400 text-center py-6">No tienes viajes reservados aún.</p>
            ) : (
              <div className="space-y-6">
                {reservas.map((reserva) => (
                  <div key={reserva.idReserva} className="bg-slate-50 dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 transition-colors duration-500">
                    <div className="flex items-center gap-4 mb-4">
                      <img src={reserva.imagen} alt="Destino" className="w-16 h-16 rounded-lg object-cover" />
                      <div>
                        <h4 className="font-bold text-slate-800 dark:text-white">{reserva.nombre}</h4>
                        <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Pagado: {reserva.precio}</p>
                      </div>
                    </div>

                    {editandoReservaId === reserva.idReserva ? (
                      <form onSubmit={(e) => guardarNuevasFechas(e, reserva.idReserva)} className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-emerald-200 dark:border-emerald-800 shadow-sm">
                        <div className="flex gap-2 mb-3">
                          <input type="date" required value={nuevaFechaInicio} onChange={(e)=>setNuevaFechaInicio(e.target.value)} className="w-1/2 border border-slate-300 dark:border-slate-600 rounded-lg p-2 text-sm bg-white dark:bg-slate-700 text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500"/>
                          <input type="date" required value={nuevaFechaFin} onChange={(e)=>setNuevaFechaFin(e.target.value)} className="w-1/2 border border-slate-300 dark:border-slate-600 rounded-lg p-2 text-sm bg-white dark:bg-slate-700 text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500"/>
                        </div>
                        <div className="flex gap-2">
                          <button type="submit" disabled={validandoDisponibilidad} className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-bold py-2 rounded-lg disabled:bg-slate-400 transition-colors">
                            {validandoDisponibilidad ? 'Verificando...' : 'Guardar'}
                          </button>
                          <button type="button" onClick={() => setEditandoReservaId(null)} className="flex-1 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-700 dark:text-white text-sm font-bold py-2 rounded-lg transition-colors">
                            Cancelar
                          </button>
                        </div>
                      </form>
                    ) : (
                      <div className="flex flex-col gap-3">
                        <div className="bg-white dark:bg-slate-800 px-3 py-2 rounded-lg border border-slate-100 dark:border-slate-700 text-sm flex justify-between text-slate-600 dark:text-slate-300">
                          <span>Del: <strong className="text-slate-800 dark:text-white">{reserva.fechaInicio}</strong></span>
                          <span>Al: <strong className="text-slate-800 dark:text-white">{reserva.fechaFin}</strong></span>
                        </div>
                        <div className="flex gap-2">
                          <button onClick={() => iniciarEdicionReserva(reserva)} className="flex-1 text-emerald-600 dark:text-emerald-400 font-bold text-sm bg-emerald-50 dark:bg-emerald-500/10 hover:bg-emerald-100 dark:hover:bg-emerald-500/20 py-2 rounded-lg transition-colors">
                            Modificar
                          </button>
                          <button onClick={() => cancelarReserva(reserva.idReserva)} className="flex-1 text-red-600 dark:text-red-400 font-bold text-sm bg-red-50 dark:bg-red-500/10 hover:bg-red-100 dark:hover:bg-red-500/20 py-2 rounded-lg transition-colors">
                            Cancelar
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Columna 2: Viajes de IA Guardados */}
          <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-lg p-8 h-fit transition-colors duration-500 border border-transparent dark:border-slate-700">
            <h3 className="text-2xl font-bold text-slate-800 dark:text-white mb-6 border-b border-slate-100 dark:border-slate-700 pb-4">Itinerarios IA ✨</h3>
            {viajesIA.length === 0 ? (
              <p className="text-slate-500 dark:text-slate-400 text-center py-6">No has guardado ningún viaje generado por IA.</p>
            ) : (
              <div className="space-y-4">
                {viajesIA.map((viaje, index) => (
                  <div key={index} className="bg-slate-900 dark:bg-slate-950 text-white p-5 rounded-2xl relative overflow-hidden group shadow-md border border-slate-800">
                    <div className="absolute top-0 right-0 p-4 opacity-10 text-4xl pointer-events-none">🤖</div>
                    
                    {editandoViajeIndex === index ? (
                      <div className="relative z-10 space-y-3 mb-4">
                        <input 
                          type="text" 
                          value={viajeEditado.titulo} 
                          onChange={(e) => setViajeEditado({...viajeEditado, titulo: e.target.value})}
                          className="w-full bg-slate-800 dark:bg-slate-900 border border-emerald-500 rounded-lg p-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                          placeholder="Título del viaje"
                        />
                        <div className="flex gap-2">
                          <input 
                            type="text" 
                            value={viajeEditado.presupuesto} 
                            onChange={(e) => setViajeEditado({...viajeEditado, presupuesto: e.target.value})}
                            className="w-1/2 bg-slate-800 dark:bg-slate-900 border border-slate-600 dark:border-slate-700 rounded-lg p-2 text-xs text-white outline-none focus:border-emerald-500"
                            placeholder="Presupuesto"
                          />
                          <input 
                            type="text" 
                            value={viajeEditado.transporte} 
                            onChange={(e) => setViajeEditado({...viajeEditado, transporte: e.target.value})}
                            className="w-1/2 bg-slate-800 dark:bg-slate-900 border border-slate-600 dark:border-slate-700 rounded-lg p-2 text-xs text-white outline-none focus:border-emerald-500"
                            placeholder="Transporte"
                          />
                        </div>
                        <div className="flex gap-2 pt-2">
                          <button onClick={() => guardarEdicionViaje(index)} className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold py-2 rounded-lg transition-colors">
                            Guardar
                          </button>
                          <button onClick={() => setEditandoViajeIndex(null)} className="flex-1 bg-slate-700 hover:bg-slate-800 text-white text-xs font-bold py-2 rounded-lg transition-colors border border-slate-600">
                            Cancelar
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="relative z-10">
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-bold text-emerald-400 text-lg">{viaje.titulo}</h4>
                          <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-800/80 px-2 py-1 rounded-lg">
                            <button onClick={() => iniciarEdicionViaje(index, viaje)} className="text-slate-300 hover:text-white" title="Editar Título">✏️</button>
                            <button onClick={() => eliminarViajeIA(index)} className="text-slate-300 hover:text-red-400" title="Eliminar Viaje">🗑️</button>
                          </div>
                        </div>
                        <p className="text-sm text-slate-300 mb-4 font-medium">{viaje.dias} días • {viaje.presupuesto} • {viaje.transporte}</p>
                      </div>
                    )}

                    {editandoViajeIndex !== index && (
                      <div className="flex flex-wrap gap-2 relative z-10 border-t border-slate-800 pt-3 mt-1">
                        <button onClick={() => descargarItinerarioTxt(viaje)} className="flex-1 min-w-[80px] bg-slate-800 hover:bg-slate-700 text-white font-bold py-2 rounded-lg text-xs transition-colors border border-slate-700">
                          .TXT
                        </button>
                        <button onClick={() => descargarItinerarioPDF(viaje)} className="flex-1 min-w-[80px] bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2 rounded-lg text-xs transition-colors shadow-lg">
                          PDF 📄
                        </button>
                        
                        {viaje.urlMapa && (
                          <a href={viaje.urlMapa} target="_blank" rel="noopener noreferrer" className="flex-1 min-w-[80px] text-center bg-slate-800 hover:bg-slate-700 text-emerald-400 font-bold py-2 rounded-lg text-xs transition-colors border border-slate-700">
                            Mapa 🗺️
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* --- SECCIÓN: FAVORITOS --- */}
          <div className="md:col-span-2 bg-white dark:bg-slate-800 rounded-3xl shadow-lg p-8 mt-4 border-t-4 border-red-400 dark:border-red-500 transition-colors duration-500">
            <h3 className="text-2xl font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
              ❤️ Mi Wishlist (Lugares Favoritos)
            </h3>
            
            {favoritos.length === 0 ? (
              <p className="text-slate-500 dark:text-slate-400 text-center py-6">Aún no has agregado ningún destino a tus favoritos.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
                {favoritos.map(fav => (
                  <Link to={`/destino/${fav.id}`} key={fav.id} className="group block relative overflow-hidden rounded-2xl shadow hover:shadow-xl transition-all border border-slate-100 dark:border-slate-700">
                    <img src={fav.imagen} alt={fav.nombre} className="w-full h-40 object-cover group-hover:scale-110 transition duration-700" />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/40 to-transparent flex flex-col justify-end p-4">
                      <h4 className="text-white font-bold text-lg leading-tight">{fav.nombre}</h4>
                      <p className="text-emerald-400 text-xs font-bold mt-1 uppercase tracking-wider">{fav.categoria}</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}

export default Perfil;