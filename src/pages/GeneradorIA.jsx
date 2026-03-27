import { useState } from 'react';
import { destinos } from '../data/destinos';
import Swal from 'sweetalert2'; // <-- Importación de la nueva librería de alertas

function GeneradorIA() {
  const [loading, setLoading] = useState(false);
  const [resultado, setResultado] = useState(null);

  // --- BASE DE CONOCIMIENTOS DE LA IA ---
  const actividadesDinamicas = {
    "La Fortuna / Arenal": [
      "Relajación en aguas termales volcánicas como Tabacón o Baldi.",
      "Caminata guiada por los senderos de las coladas de lava de 1968.",
      "Aventura en los puentes colgantes de Místico Park y avistamiento de aves.",
      "Nado refrescante en las aguas cristalinas de la Catarata La Fortuna."
    ],
    "Manuel Antonio": [
      "Exploración profunda del Parque Nacional y avistamiento de monos y perezosos.",
      "Día de sol, snorkel y relax en las arenas blancas de Playa Espadilla.",
      "Tour en catamarán bordeando la costa al atardecer con avistamiento de delfines.",
      "Tarde de parasailing o clases de surf locales en el pueblo."
    ],
    "Monteverde": [
      "Vuelo extremo en el canopy (tirolesa) más largo de Latinoamérica.",
      "Caminata nocturna por el bosque nuboso para observar ranas de ojos rojos y fauna endémica.",
      "Recorrido tranquilo por los puentes colgantes buscando al majestuoso Quetzal.",
      "Tour cultural e inmersivo de café, chocolate y trapiche."
    ],
    "Tamarindo": [
      "Clases de surf para todos los niveles en la vibrante playa principal.",
      "Tour en bote por los manglares del estuario observando cocodrilos.",
      "Visita de un día a la cercana Playa Conchal (arena de conchas) para hacer snorkel.",
      "Atardecer épico en catamarán y vida nocturna en la avenida central."
    ],
    "Cerro Chirripó": [
      "Caminata de aclimatación por los senderos nubosos de la base.",
      "Ascenso exigente y espectacular hacia el refugio Base Crestones.",
      "Cumbre al amanecer y observación simultánea del Océano Pacífico y el Mar Caribe.",
      "Descenso por la montaña y relajación muscular profunda en aguas termales de la zona."
    ],
    "Río Pacuare": [
      "Rafting de clase mundial (Clase III-IV) por rápidos emocionantes en la selva.",
      "Día de desconexión y lectura en un eco-lodge inmerso en la selva virgen.",
      "Caminata guiada hacia cascadas escondidas en lo profundo del cañón del río.",
      "Intercambio cultural con guías locales y avistamiento de tucanes."
    ],
    "Puerto Viejo": [
      "Paseo en bicicleta por la espectacular costa caribeña hasta Punta Uva o Manzanillo.",
      "Visita inmersiva al centro de rescate de jaguares, perezosos y vida silvestre.",
      "Día de relax en la playa, snorkel en arrecifes y degustación de gastronomía afrocaribeña.",
      "Clases de surf en la famosa ola Salsa Brava y música calipso en vivo."
    ],
    "Volcán Poás": [
      "Visita a primera hora al inmenso cráter activo y su laguna ácida turquesa.",
      "Caminata por el bosque enano hacia la extinta y hermosa Laguna Botos.",
      "Tour a las fincas cafetaleras tradicionales en las laderas del volcán.",
      "Tour gastronómico local: degustación de quesos artesanales y fresas de Fraijanes."
    ],
    "Rincón de la Vieja": [
      "Caminata por el sector Las Pailas observando barro hirviendo y fumarolas.",
      "Día de máxima aventura: tubing en el río celeste y cabalgata por la sabana.",
      "Relajación total en las aguas termales naturales y baños curativos de lodo volcánico.",
      "Senderismo exigente hacia la impresionante catarata La Cangreja."
    ]
  };

  const simularGeneracionIA = (e) => {
    e.preventDefault();
    setLoading(true);
    setResultado(null);

    const form = new FormData(e.target);
    const dias = parseInt(form.get('dias'));
    const presupuesto = form.get('presupuesto');
    const transporte = form.get('transporte');
    const compania = form.get('compania');
    const ritmo = form.get('ritmo');

    const estilosSeleccionados = [];
    if (form.get('playa')) estilosSeleccionados.push('Playa');
    if (form.get('aventura')) estilosSeleccionados.push('Aventura');
    if (form.get('naturaleza')) estilosSeleccionados.push('Montaña');
    
    if (estilosSeleccionados.length === 0) estilosSeleccionados.push('Playa', 'Aventura', 'Montaña');

    setTimeout(() => {
      const destinosPosibles = destinos.filter(d => estilosSeleccionados.includes(d.categoria));
      const catalogo = destinosPosibles.length > 0 ? destinosPosibles : destinos;

      let itinerarioDinamico = [];
      let destinoActual = catalogo[Math.floor(Math.random() * catalogo.length)];
      let conteoActividades = {};

      for (let i = 1; i <= dias; i++) {
        const diasPorLugar = ritmo === 'Acelerado' ? 2 : 3;
        
        if (i > 1 && (i - 1) % diasPorLugar === 0) {
           let nuevoDestino;
           do {
             nuevoDestino = catalogo[Math.floor(Math.random() * catalogo.length)];
           } while (nuevoDestino.nombre === destinoActual.nombre && catalogo.length > 1);
           destinoActual = nuevoDestino;
        }

        if (!conteoActividades[destinoActual.nombre]) {
          conteoActividades[destinoActual.nombre] = 0;
        }
        
        let listaActividades = actividadesDinamicas[destinoActual.nombre] || ["Exploración libre del área.", "Día de relajación y fotografía.", "Caminata y descubrimiento local."];
        let indiceActividad = conteoActividades[destinoActual.nombre] % listaActividades.length;
        let actividadRecomendada = listaActividades[indiceActividad];
        conteoActividades[destinoActual.nombre]++;

        let textoPlan = "";
        if (i === 1) {
          textoPlan = `Llegada inicial y traslado vía ${transporte} hacia ${destinoActual.nombre}. Tras el check-in en tu alojamiento (${presupuesto}), el resto del día es para ti. Te sugerimos: ${actividadRecomendada}`;
        } else if (i === dias) {
          textoPlan = `Tu última mañana en ${destinoActual.nombre}. Aprovecharemos el tiempo para: ${actividadRecomendada} Después, preparación de equipaje y traslado de regreso al aeropuerto. ¡Buen viaje!`;
        } else {
          textoPlan = `Día completo inmerso en ${destinoActual.nombre}. Una jornada ideal para disfrutar con ${compania}. La IA te ha programado lo siguiente: ${actividadRecomendada}`;
        }

        itinerarioDinamico.push({
          dia: i,
          lugar: destinoActual.nombre,
          plan: textoPlan
        });
      }

      // --- NUEVO MAPA INTELIGENTE (Calcula desde tu ubicación actual) ---
      const lugaresEnOrden = [];
      itinerarioDinamico.forEach(item => {
        if (lugaresEnOrden[lugaresEnOrden.length - 1] !== item.lugar) {
          lugaresEnOrden.push(item.lugar);
        }
      });
      
      // Armamos la ruta real de Google Maps usando 'Current+Location' como punto de partida
      const rutaParams = lugaresEnOrden.map(lugar => encodeURIComponent(lugar + ", Costa Rica")).join('/');
      const enlaceMapaReal = `https://www.google.com/maps/dir/Current+Location/${rutaParams}`;

      setResultado({
        titulo: `Ruta Pura Vida: Viaje para ${compania}`,
        dias: dias,
        presupuesto: presupuesto,
        transporte: transporte,
        ritmo: ritmo,
        itinerario: itinerarioDinamico,
        urlMapa: enlaceMapaReal
      });

      setLoading(false);
    }, 2500); 
  };

  const guardarViajeEnPerfil = () => {
    const userString = localStorage.getItem('usuario');
    if (!userString) {
      // --- ALERTA MODERNA (Error de sesión) ---
      Swal.fire({
        title: '¡Alto ahí!',
        text: 'Debes iniciar sesión para guardar viajes.',
        icon: 'info',
        confirmButtonColor: '#10b981'
      });
      return; 
    }
    
    const usuarioActual = JSON.parse(userString);
    const claveViajesIA = `viajesIA_${usuarioActual.email}`; 
    
    const viajesGuardados = JSON.parse(localStorage.getItem(claveViajesIA) || '[]');
    viajesGuardados.push(resultado);
    localStorage.setItem(claveViajesIA, JSON.stringify(viajesGuardados));
    
    // --- ALERTA MODERNA (Éxito automático) ---
    Swal.fire({
      title: '¡Guardado!',
      text: 'Tu itinerario está a salvo en tu perfil.',
      icon: 'success',
      timer: 2000,
      showConfirmButton: false
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-6">
      <div className="container mx-auto max-w-6xl">
        <div className="text-center mb-10">
          <h2 className="text-4xl font-extrabold text-slate-800 mb-4 flex justify-center items-center gap-2">✨ Motor de Inteligencia Artificial</h2>
          <p className="text-slate-600 text-lg">Ajusta los parámetros. Nuestro algoritmo hiper-personalizará tu ruta por Costa Rica.</p>
        </div>

        <div className="bg-white rounded-3xl shadow-xl overflow-hidden md:flex">
          <div className="p-8 md:w-5/12 bg-slate-900 text-white">
            <h3 className="text-2xl font-bold mb-6 text-emerald-400 border-b border-slate-700 pb-4">Parámetros del Viaje</h3>
            <form onSubmit={simularGeneracionIA} className="space-y-5">
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-bold text-slate-300 mb-2">Días</label>
                  <input type="number" name="dias" min="1" max="21" defaultValue="7" className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500" required />
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-bold text-slate-300 mb-2">Ritmo</label>
                  <select name="ritmo" className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500">
                    <option value="Relajado">Relajado 🧘</option>
                    <option value="Acelerado">Acelerado 🏃</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-bold text-slate-300 mb-2">Presupuesto</label>
                  <select name="presupuesto" className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500">
                    <option value="Económico (Mochilero)">Económico</option>
                    <option value="Estándar (Confort)">Estándar</option>
                    <option value="Premium (Lujo VIP)">Premium VIP</option>
                  </select>
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-bold text-slate-300 mb-2">Grupo</label>
                  <select name="compania" className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500">
                    <option value="Solo (Aventurero)">Solo</option>
                    <option value="Pareja (Romántico)">Pareja</option>
                    <option value="Familia (Con Niños)">Familia</option>
                    <option value="Amigos (Diversión)">Amigos</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-300 mb-2">Transporte Preferido</label>
                <select name="transporte" className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500">
                  <option value="Bus Público / Compartido">Bus Público (Barato)</option>
                  <option value="Vehículo Rentado (4x4)">Rent a Car (Flexible)</option>
                  <option value="Shuttle Privado VIP">Shuttles Privados (Cómodo)</option>
                </select>
              </div>

              <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
                <label className="block text-sm font-bold text-slate-300 mb-3">Estilos de Destinos</label>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <label className="flex items-center gap-2 cursor-pointer hover:text-emerald-400 transition"><input type="checkbox" name="playa" defaultChecked className="text-emerald-500 rounded w-4 h-4" /> 🏖️ Playas</label>
                  <label className="flex items-center gap-2 cursor-pointer hover:text-emerald-400 transition"><input type="checkbox" name="aventura" defaultChecked className="text-emerald-500 rounded w-4 h-4" /> 🧗 Aventura</label>
                  <label className="flex items-center gap-2 cursor-pointer hover:text-emerald-400 transition"><input type="checkbox" name="naturaleza" className="text-emerald-500 rounded w-4 h-4" /> ⛰️ Montaña</label>
                </div>
              </div>

              <button type="submit" disabled={loading} className={`w-full py-4 rounded-xl font-bold text-lg transition shadow-lg mt-4 flex justify-center items-center gap-2 ${loading ? 'bg-slate-700 text-slate-400 cursor-not-allowed' : 'bg-emerald-500 hover:bg-emerald-600 text-white transform hover:-translate-y-1'}`}>
                {loading ? 'Procesando Algoritmo... ⏳' : 'Generar Itinerario Dinámico ✨'}
              </button>
            </form>
          </div>

          <div className="p-8 md:w-7/12 bg-white flex flex-col justify-center min-h-[500px]">
            {!loading && !resultado && (
              <div className="text-center text-slate-400">
                <div className="text-7xl mb-4 opacity-50">🧩</div>
                <h3 className="text-2xl font-bold text-slate-600 mb-2">Sistema Listo</h3>
                <p>Modifica los parámetros a la izquierda.<br/>Crearemos un viaje único evaluando miles de combinaciones posibles.</p>
              </div>
            )}
            {loading && (
              <div className="text-center">
                <div className="inline-block animate-spin rounded-full h-16 w-16 border-b-4 border-emerald-500 mb-6"></div>
                <h3 className="text-2xl font-bold text-slate-700">Calculando ruta óptima...</h3>
                <ul className="text-slate-500 mt-4 text-sm space-y-2 font-mono">
                  <li className="animate-pulse">✓ Analizando preferencias de transporte...</li>
                  <li className="animate-pulse" style={{ animationDelay: '0.5s' }}>✓ Verificando catálogo de destinos...</li>
                  <li className="animate-pulse" style={{ animationDelay: '1s' }}>✓ Estructurando tiempos y distancias...</li>
                </ul>
              </div>
            )}
            {resultado && (
              <div className="animate-fade-in max-h-[600px] overflow-y-auto pr-4 custom-scrollbar">
                <div className="sticky top-0 bg-white pb-4 border-b border-slate-100 mb-6 z-10">
                  <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">Resultado Generado</span>
                  <h3 className="text-3xl font-extrabold text-slate-800 mt-3 mb-2">{resultado.titulo}</h3>
                  <p className="text-slate-500 text-sm flex flex-wrap gap-x-4 gap-y-1 font-medium">
                    <span>⏱️ {resultado.dias} Días</span>
                    <span>💰 {resultado.presupuesto}</span>
                    <span>🚙 {resultado.transporte}</span>
                    <span>🏃 Ritmo {resultado.ritmo}</span>
                  </p>
                </div>
                <div className="space-y-6">
                  {resultado.itinerario.map((item, index) => (
                    <div key={index} className="flex gap-4 border-l-4 border-emerald-200 pl-4 relative group hover:border-emerald-500 transition-colors">
                      <div className="absolute -left-[10px] top-1 w-4 h-4 bg-emerald-500 rounded-full shadow-[0_0_0_4px_white] group-hover:scale-125 transition-transform"></div>
                      <div>
                        <h4 className="font-bold text-lg text-slate-900 flex items-center gap-2">Día {item.dia}: <span className="text-emerald-600">{item.lugar}</span></h4>
                        <p className="text-slate-600 text-sm mt-2 leading-relaxed">{item.plan}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-8 pt-6 border-t border-slate-100 flex gap-3 sticky bottom-0 bg-white pb-2">
                  <button onClick={guardarViajeEnPerfil} className="flex-1 bg-slate-900 text-white font-bold py-3 rounded-xl hover:bg-slate-800 transition shadow-lg transform hover:-translate-y-1">Guardar en Mi Perfil 💾</button>
                  <a href={resultado.urlMapa} target="_blank" rel="noopener noreferrer" className="flex-1 text-center border-2 border-slate-200 text-slate-600 font-bold py-3 rounded-xl hover:bg-slate-50 transition flex justify-center items-center gap-2">Ruta en Mapa 🗺️</a>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default GeneradorIA;