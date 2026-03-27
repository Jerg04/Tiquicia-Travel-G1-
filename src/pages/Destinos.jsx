import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { destinos } from '../data/destinos';
import Swal from 'sweetalert2';

function Destinos() {
  const navigate = useNavigate();
  
  // Estados Generales
  const [filtroActivo, setFiltroActivo] = useState('Todos');
  const [busqueda, setBusqueda] = useState(''); 
  const [favoritos, setFavoritos] = useState([]);
  const [usuarioActual, setUsuarioActual] = useState(null);
  
  // Estado para el Conversor de Moneda
  const [moneda, setMoneda] = useState('CRC'); 
  const TIPO_CAMBIO = 515; 

  // Efecto de inicialización
  useEffect(() => {
    const userString = localStorage.getItem('usuario');
    if (userString) {
      const user = JSON.parse(userString);
      setUsuarioActual(user);
      const favsGuardados = JSON.parse(localStorage.getItem(`favoritos_${user.email}`) || '[]');
      setFavoritos(favsGuardados);
    }
  }, []);

  // Lógica de Wishlist
  const toggleFavorito = (destino) => {
    if (!usuarioActual) {
      Swal.fire({
        title: '¡Acceso requerido!',
        text: 'Para guardar tus destinos favoritos necesitas una cuenta.',
        icon: 'info',
        confirmButtonColor: '#10b981',
        confirmButtonText: 'Ir al Login'
      }).then((result) => {
        if (result.isConfirmed) navigate('/login');
      });
      return;
    }

    let nuevosFavoritos = [...favoritos];
    const index = nuevosFavoritos.findIndex(fav => fav.id === destino.id);
    
    if (index === -1) {
      nuevosFavoritos.push(destino);
    } else {
      nuevosFavoritos.splice(index, 1);
    }
    
    setFavoritos(nuevosFavoritos);
    localStorage.setItem(`favoritos_${usuarioActual.email}`, JSON.stringify(nuevosFavoritos));
  };

  // Motor de Búsqueda y Filtrado
  const destinosFiltrados = destinos.filter(destino => {
    const coincideCategoria = filtroActivo === 'Todos' || destino.categoria === filtroActivo;
    const coincideBusqueda = destino.nombre.toLowerCase().includes(busqueda.toLowerCase()) || 
                             destino.descripcion.toLowerCase().includes(busqueda.toLowerCase());
    return coincideCategoria && coincideBusqueda;
  });

  // Utilidad de Clases CSS
  const claseBoton = (categoria) => {
    return filtroActivo === categoria
      ? "bg-emerald-600 text-white px-6 py-2 rounded-full font-bold shadow-md transition transform scale-105 outline-none focus:ring-4 focus:ring-emerald-300"
      : "bg-white text-slate-600 border border-slate-200 px-6 py-2 rounded-full font-bold hover:bg-slate-50 transition outline-none focus:ring-2 focus:ring-slate-300";
  };

  // Lógica de Conversión Monetaria Robusta
  const formatearPrecio = (precioTexto) => {
    if (!precioTexto) return "Consultar"; 
    if (moneda === 'CRC') return precioTexto; 

    const soloNumeros = precioTexto.replace(/[^0-9]/g, '');
    if (!soloNumeros) return precioTexto; 

    const precioNumerico = parseInt(soloNumeros, 10);
    const precioEnDolares = (precioNumerico / TIPO_CAMBIO).toFixed(2);
    
    return `$${precioEnDolares} USD`;
  };

  return (
    <section className="min-h-screen bg-slate-50 py-12 px-6" aria-labelledby="titulo-destinos">
      <div className="container mx-auto max-w-6xl">
        
        {/* Encabezado Principal */}
        <header className="mb-10 animate-fade-in">
          <h1 id="titulo-destinos" className="text-4xl md:text-5xl font-extrabold text-slate-800 mb-4 text-center tracking-tight">
            Descubre <span className="text-emerald-600">Costa Rica</span>
          </h1>
          <p className="text-slate-600 text-center max-w-2xl mx-auto text-lg leading-relaxed">
            Desde volcanes majestuosos hasta playas cristalinas. Utiliza nuestras herramientas para encontrar tu próxima aventura Pura Vida.
          </p>
        </header>

        {/* Panel de Herramientas (Buscador, Filtros, Moneda) */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 mb-12">
          
          <div className="max-w-2xl mx-auto mb-6 relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-xl" aria-hidden="true">🔍</div>
            <input 
              type="search" 
              placeholder="Buscar por nombre o palabra clave (ej. Surf, Volcán...)" 
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              aria-label="Buscar destinos turísticos"
              className="w-full pl-12 pr-4 py-4 rounded-2xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 outline-none transition text-slate-700 font-medium"
            />
          </div>

          <div className="flex flex-col lg:flex-row justify-between items-center gap-6 border-t border-slate-100 pt-6">
            <nav aria-label="Filtros de categoría" className="flex flex-wrap justify-center gap-3">
              <button onClick={() => setFiltroActivo('Todos')} className={claseBoton('Todos')}>Todos</button>
              <button onClick={() => setFiltroActivo('Playa')} className={claseBoton('Playa')}>Playa 🏖️</button>
              <button onClick={() => setFiltroActivo('Montaña')} className={claseBoton('Montaña')}>Montaña ⛰️</button>
              <button onClick={() => setFiltroActivo('Aventura')} className={claseBoton('Aventura')}>Aventura 🧗</button>
            </nav>
            
            <div className="bg-slate-100 p-1 rounded-xl flex items-center shadow-inner" aria-label="Conversor de moneda">
              <button 
                onClick={() => setMoneda('CRC')} 
                aria-pressed={moneda === 'CRC'}
                className={`px-5 py-2 text-sm font-bold rounded-lg transition-all ${moneda === 'CRC' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
              >
                ₡ CRC
              </button>
              <button 
                onClick={() => setMoneda('USD')} 
                aria-pressed={moneda === 'USD'}
                className={`px-5 py-2 text-sm font-bold rounded-lg transition-all ${moneda === 'USD' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
              >
                $ USD
              </button>
            </div>
          </div>
        </div>

        {/* Galería de Resultados */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {destinosFiltrados.length === 0 ? (
            <div className="col-span-full bg-white rounded-3xl p-12 text-center shadow-sm border border-slate-100 animate-fade-in">
              <span className="text-6xl block mb-4" aria-hidden="true">🧭</span>
              <h3 className="text-2xl font-bold text-slate-800 mb-2">No encontramos resultados</h3>
              <p className="text-slate-500">Intenta buscando con otras palabras o quitando los filtros de categoría.</p>
              <button onClick={() => { setBusqueda(''); setFiltroActivo('Todos'); }} className="mt-6 text-emerald-600 font-bold hover:underline">
                Limpiar búsqueda
              </button>
            </div>
          ) : (
            destinosFiltrados.map((lugar) => {
              const esFavorito = favoritos.some(fav => fav.id === lugar.id);
              
              // Uso de <article> para mejorar la semántica web y SEO
              return (
                <article key={lugar.id} className="bg-white rounded-3xl shadow-lg overflow-hidden hover:shadow-2xl transition-shadow duration-300 group flex flex-col relative border border-slate-50">
                  
                  <button 
                    onClick={() => toggleFavorito(lugar)} 
                    aria-label={esFavorito ? `Quitar ${lugar.nombre} de favoritos` : `Añadir ${lugar.nombre} a favoritos`}
                    className="absolute top-4 right-4 z-10 bg-white/90 backdrop-blur-md p-3 rounded-full shadow-lg hover:scale-110 active:scale-95 transition-transform"
                  >
                    <span className={`text-xl block transition-colors ${esFavorito ? 'text-red-500' : 'text-slate-300 grayscale hover:grayscale-0'}`} aria-hidden="true">
                      {esFavorito ? '❤️' : '🤍'}
                    </span>
                  </button>
                  
                  <figure className="h-64 overflow-hidden m-0 relative bg-slate-200">
                    <img 
                      src={lugar.imagen} 
                      alt={`Fotografía representativa de ${lugar.nombre}`} 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-in-out" 
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  </figure>
                  
                  <div className="p-6 flex flex-col flex-grow relative z-10 bg-white">
                    <div className="flex justify-between items-start mb-3 gap-2">
                      <h2 className="font-extrabold text-xl text-slate-900 leading-tight">{lugar.nombre}</h2>
                      <span className={`${lugar.color} text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest border border-current/20`}>
                        {lugar.categoria}
                      </span>
                    </div>
                    
                    <p className="text-slate-600 text-sm mb-6 flex-grow leading-relaxed">
                      {lugar.descripcion}
                    </p>
                    
                    <footer className="flex justify-between items-center pt-4 border-t border-slate-100">
                        <div className="flex flex-col">
                          <span className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">Costo Estimado</span>
                          <span className="font-black text-slate-800 text-lg">
                            {formatearPrecio(lugar.precio)}
                          </span>
                        </div>
                        <Link 
                          to={`/destino/${lugar.id}`} 
                          className="bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white px-4 py-2 rounded-xl font-bold transition-colors text-sm"
                          aria-label={`Ver detalles de ${lugar.nombre}`}
                        >
                          Ver Detalles →
                        </Link>
                    </footer>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}

export default Destinos;