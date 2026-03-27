import { useParams, Link, useNavigate } from 'react-router-dom';
import { destinos } from '../data/destinos';
import { useEffect, useState } from 'react';
import Swal from 'sweetalert2';

function Detail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const destinoId = parseInt(id);
  const lugar = destinos.find(d => d.id === destinoId);

  // Estados para el Sistema de Reseñas
  const [reseñas, setReseñas] = useState([]);
  const [nuevaReseña, setNuevaReseña] = useState('');
  const [estrellas, setEstrellas] = useState(5);
  const [usuarioActual, setUsuarioActual] = useState(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    // Cargar Usuario Logueado
    const userString = localStorage.getItem('usuario');
    if (userString) setUsuarioActual(JSON.parse(userString));

    // Cargar Reseñas de este destino específico
    const todasLasReseñas = JSON.parse(localStorage.getItem('db_reseñas') || '[]');
    const reseñasDelLugar = todasLasReseñas.filter(r => r.idDestino === destinoId);
    setReseñas(reseñasDelLugar);
  }, [id, destinoId]);

  // Lógica para Guardar Reseñas
  const enviarReseña = (e) => {
    e.preventDefault();
    if (!usuarioActual) {
      Swal.fire('¡Atención!', 'Debes iniciar sesión para dejar una reseña.', 'warning');
      return;
    }

    const review = {
      id: Date.now(),
      idDestino: destinoId,
      usuario: usuarioActual.nombre,
      texto: nuevaReseña,
      estrellas: estrellas,
      fecha: new Date().toLocaleDateString()
    };

    const todasLasReseñas = JSON.parse(localStorage.getItem('db_reseñas') || '[]');
    todasLasReseñas.push(review);
    localStorage.setItem('db_reseñas', JSON.stringify(todasLasReseñas));

    setReseñas([...reseñas, review]);
    setNuevaReseña('');
    setEstrellas(5);
    Swal.fire({ title: '¡Gracias!', text: 'Tu reseña ha sido publicada.', icon: 'success', timer: 1500, showConfirmButton: false });
  };

  // Calcular Promedio Matemático
  const calcularPromedio = () => {
    if (reseñas.length === 0) return "Nuevo";
    const suma = reseñas.reduce((acc, curr) => acc + curr.estrellas, 0);
    return (suma / reseñas.length).toFixed(1);
  };

  if (!lugar) {
    return (
      <main className="min-h-screen flex flex-col justify-center items-center bg-slate-50 p-6">
        <h1 className="text-4xl font-extrabold text-slate-800 mb-4">Destino no encontrado</h1>
        <Link to="/destinos" className="bg-emerald-600 text-white px-8 py-3 rounded-xl font-bold">Volver</Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 pb-12 animate-fade-in" aria-labelledby="titulo-destino">
      
      {/* Hero Section */}
      <header className="relative h-[60vh] min-h-[400px]">
        <img src={lugar.imagen} alt={lugar.nombre} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent flex flex-col justify-end pb-16 px-6">
          <div className="container mx-auto max-w-6xl">
            <h1 id="titulo-destino" className="text-5xl md:text-7xl font-extrabold text-white drop-shadow-xl mb-2">{lugar.nombre}</h1>
            <div className="flex items-center gap-4">
              <p className="text-emerald-400 font-bold text-lg tracking-wide flex items-center gap-2">📍 Costa Rica</p>
              <div className="bg-black/50 backdrop-blur-sm px-3 py-1 rounded-full text-yellow-400 font-bold flex items-center gap-1 text-sm border border-white/10">
                ⭐ {calcularPromedio()} ({reseñas.length} reseñas)
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Contenido Principal */}
      <section className="container mx-auto max-w-6xl px-6 -mt-10 relative z-10">
        <article className="bg-white rounded-3xl shadow-2xl p-8 md:p-12 flex flex-col md:flex-row gap-12 border border-slate-100 mb-8">
          
          <div className="flex-1 flex flex-col">
            <header className="flex flex-wrap gap-3 mb-6">
              <span className={`${lugar.color} px-5 py-2 rounded-full font-black text-xs uppercase tracking-widest shadow-sm`}>{lugar.categoria}</span>
              <span className="bg-slate-100 text-slate-800 px-5 py-2 rounded-full font-bold text-sm shadow-sm border border-slate-200">💰 {lugar.precio}</span>
            </header>
            <h2 className="text-3xl font-extrabold text-slate-800 mb-4">Sobre este paraíso</h2>
            <div className="text-lg text-slate-600 leading-relaxed mb-10 space-y-4 flex-grow"><p>{lugar.descripcion}</p></div>

            <footer className="flex flex-col sm:flex-row gap-4 mt-auto">
              <Link to="/checkout" state={{ destino: lugar }} className="flex-1 text-center bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-4 px-6 rounded-xl shadow-lg transform hover:-translate-y-1 transition">
                Pagar Reserva 💳
              </Link>
              <button onClick={() => navigate(-1)} className="sm:w-1/3 text-center px-8 py-4 bg-slate-100 border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-200 transition">
                Volver
              </button>
            </footer>
          </div>

          <aside className="md:w-5/12 rounded-2xl overflow-hidden shadow-inner border border-slate-200 h-80 md:h-auto min-h-[350px] relative bg-slate-100 flex justify-center items-center">
            <iframe title="Mapa" className="w-full h-full absolute inset-0 z-10" loading="lazy" src={`https://maps.google.com/maps?q=${encodeURIComponent(lugar.nombre + " Costa Rica")}&t=&z=13&ie=UTF8&iwloc=&output=embed`}></iframe>
          </aside>
        </article>

        {/* --- NUEVO: SECCIÓN DE RESEÑAS --- */}
        <section className="bg-white rounded-3xl shadow-lg p-8 md:p-12 border border-slate-100">
          <h3 className="text-2xl font-bold text-slate-800 mb-8 flex items-center gap-2">🗣️ Reseñas de Viajeros</h3>
          
          <div className="grid md:grid-cols-2 gap-12">
            {/* Formulario de Reseña */}
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
              <h4 className="font-bold text-slate-700 mb-4">Deja tu opinión</h4>
              <form onSubmit={enviarReseña} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-600 mb-2">Calificación</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((num) => (
                      <button type="button" key={num} onClick={() => setEstrellas(num)} className={`text-2xl transition-transform ${estrellas >= num ? 'text-yellow-400 scale-110' : 'text-slate-300 hover:scale-110'}`}>
                        ★
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <textarea required value={nuevaReseña} onChange={(e) => setNuevaReseña(e.target.value)} placeholder="¿Qué te pareció este lugar? Comparte tu experiencia..." className="w-full bg-white border border-slate-200 rounded-xl p-4 focus:ring-2 focus:ring-emerald-500 focus:outline-none min-h-[100px] resize-none"></textarea>
                </div>
                <button type="submit" disabled={!usuarioActual} className="w-full bg-slate-800 hover:bg-slate-900 text-white font-bold py-3 rounded-xl transition disabled:bg-slate-300 disabled:cursor-not-allowed">
                  {usuarioActual ? 'Publicar Reseña' : 'Inicia sesión para opinar'}
                </button>
              </form>
            </div>

            {/* Lista de Comentarios */}
            <div className="space-y-6 max-h-[400px] overflow-y-auto pr-4 custom-scrollbar">
              {reseñas.length === 0 ? (
                <div className="text-center text-slate-400 py-10">
                  <span className="text-4xl block mb-2">🌱</span>
                  <p>Sé el primero en dejar una reseña sobre este increíble destino.</p>
                </div>
              ) : (
                reseñas.map((res) => (
                  <div key={res.id} className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <span className="font-bold text-slate-800 block">{res.usuario}</span>
                        <span className="text-xs text-slate-400">{res.fecha}</span>
                      </div>
                      <div className="text-yellow-400 text-sm">
                        {"★".repeat(res.estrellas)}{"☆".repeat(5 - res.estrellas)}
                      </div>
                    </div>
                    <p className="text-slate-600 text-sm leading-relaxed">{res.texto}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

      </section>
    </main>
  );
}

export default Detail;