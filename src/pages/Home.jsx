import { Link } from 'react-router-dom';
import { destinos } from '../data/destinos';

function Home() {
  return (
    <div className="bg-slate-50 font-sans">
      
      {/* Hero Section (Portada) */}
      <header className="relative bg-slate-900 text-white py-24">
        {/* Imagen de fondo */}
        <div className="absolute inset-0 overflow-hidden">
            <img 
              src="/manuel.jpeg" 
              alt="Fondo Costa Rica" 
              className="w-full h-full object-cover opacity-40 blur-sm"
            />
        </div>
        
        <div className="container mx-auto px-6 relative z-10 text-center">
          <h2 className="text-5xl md:text-6xl font-extrabold mb-6 leading-tight">
            Descubre Costa Rica <span className="text-emerald-400">con IA</span>
          </h2>
          <p className="text-xl md:text-2xl text-gray-200 mb-10 max-w-2xl mx-auto">
            Tu itinerario perfecto en segundos. Playas, montañas y aventuras en un solo lugar.
          </p>
          
          <div className="flex justify-center gap-4">
            {/* Este es el botón que lleva a la página de Inteligencia Artificial */}
            <Link 
              to="/ia" 
              className="bg-emerald-500 hover:bg-emerald-600 text-white px-8 py-4 rounded-xl font-bold text-lg shadow-lg transition transform hover:-translate-y-1 inline-block"
            >
              Crear Viaje IA ✨
            </Link>
          </div>
        </div>
      </header>

      {/* Sección Dinámica de Destinos Populares (Mostramos solo los primeros 3 para no saturar el inicio) */}
      <section className="container mx-auto py-16 px-6">
        <div className="flex justify-between items-end mb-10">
          <div>
            <h3 className="text-3xl font-bold text-slate-800 mb-2">Destinos Populares</h3>
            <p className="text-slate-500">Los lugares más visitados por nuestros viajeros esta semana.</p>
          </div>
          <Link to="/destinos" className="text-emerald-600 font-bold hover:text-emerald-800 hidden md:block">
            Ver todos los destinos →
          </Link>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Usamos .slice(0, 3) para mostrar solo las primeras 3 tarjetas en la portada */}
          {destinos.slice(0, 3).map((lugar) => (
            <div key={lugar.id} className="bg-white rounded-2xl shadow-xl overflow-hidden hover:shadow-2xl transition duration-300 group flex flex-col">
              
              <div className="h-64 overflow-hidden">
                  <img 
                      src={lugar.imagen} 
                      alt={lugar.nombre} 
                      className="w-full h-full object-cover group-hover:scale-110 transition duration-500"
                  />
              </div>

              <div className="p-6 flex flex-col flex-grow">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-bold text-xl text-slate-900">{lugar.nombre}</h4>
                  <span className={`${lugar.color} text-xs font-bold px-2 py-1 rounded uppercase tracking-wide`}>
                    {lugar.categoria}
                  </span>
                </div>
                
                <p className="text-slate-600 text-sm mb-4 flex-grow line-clamp-2">
                  {lugar.descripcion}
                </p>
                
                <div className="flex justify-between items-center mt-4 border-t pt-4 border-slate-100">
                    <span className="font-bold text-slate-700">{lugar.precio}</span>
                    <Link to={`/destino/${lugar.id}`} className="text-emerald-600 font-bold hover:text-emerald-800 flex items-center gap-1">
                      Ver Detalles →
                    </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        {/* Botón para móviles para ver todos los destinos */}
        <div className="mt-8 text-center md:hidden">
            <Link to="/destinos" className="inline-block border-2 border-emerald-600 text-emerald-600 font-bold px-6 py-3 rounded-xl hover:bg-emerald-50 transition">
              Explorar más lugares
            </Link>
        </div>
      </section>
    </div>
  )
}

export default Home;