import { Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';

// Importación de Páginas
import Home from './pages/Home';
import Destinos from './pages/Destinos';
import GeneradorIA from './pages/GeneradorIA';
import Login from './pages/Login';
import Perfil from './pages/Perfil';
import AdminDashboard from './pages/AdminDashboard';
import Detail from './pages/Detail';
import Checkout from './pages/Checkout';

// --- COMPONENTE: BARRA DE NAVEGACIÓN INTELIGENTE ---
function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState(null);
  const [menuAbierto, setMenuAbierto] = useState(false);
  
  // LÓGICA DE MODO OSCURO
  const [temaOscuro, setTemaOscuro] = useState(false);

  useEffect(() => {
    // Verificar sesión
    const userString = localStorage.getItem('usuario');
    setUsuario(userString ? JSON.parse(userString) : null);
    setMenuAbierto(false); 

    // Verificar tema guardado
    const isDark = localStorage.getItem('tema') === 'dark';
    setTemaOscuro(isDark);
    if (isDark) document.documentElement.classList.add('dark');
  }, [location]);

  const toggleTema = () => {
    if (temaOscuro) {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('tema', 'light');
      setTemaOscuro(false);
    } else {
      document.documentElement.classList.add('dark');
      localStorage.setItem('tema', 'dark');
      setTemaOscuro(true);
    }
  };

  const cerrarSesion = () => {
    localStorage.removeItem('usuario');
    setUsuario(null);
    navigate('/');
  };

  return (
    <nav className="bg-slate-900 dark:bg-black text-white sticky top-0 z-50 shadow-lg border-b border-transparent dark:border-slate-800 transition-colors duration-300">
      <div className="container mx-auto max-w-7xl px-6 py-4 flex justify-between items-center">
        <Link to="/" className="text-2xl font-black text-emerald-400 flex items-center gap-2 tracking-tighter hover:scale-105 transition-transform">
          🦜 TiquiciaTravel
        </Link>

        <div className="hidden md:flex items-center gap-6 font-semibold text-sm">
          <Link to="/destinos" className="hover:text-emerald-400 transition-colors">Explorar Destinos</Link>
          <Link to="/ia" className="hover:text-emerald-400 transition-colors">Generador IA ✨</Link>
          
          <div className="h-6 w-px bg-slate-700 mx-2"></div>

          {/* Botón de Modo Oscuro */}
          <button onClick={toggleTema} className="text-xl p-2 rounded-full hover:bg-slate-800 transition-colors focus:outline-none" title="Cambiar Tema">
            {temaOscuro ? '🌞' : '🌙'}
          </button>

          {!usuario ? (
            <Link to="/login" className="bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-2 rounded-full transition-all shadow-md transform hover:-translate-y-0.5">
              Iniciar Sesión
            </Link>
          ) : (
            <div className="flex items-center gap-4">
              {usuario.rol === 'admin' ? (
                <Link to="/admin" className="text-red-400 hover:text-red-300 font-bold flex items-center gap-1">🛡️ Admin</Link>
              ) : (
                <Link to="/perfil" className="text-emerald-400 hover:text-emerald-300 font-bold flex items-center gap-1">👤 Perfil</Link>
              )}
              <button onClick={cerrarSesion} className="text-slate-400 hover:text-white text-xs underline">Salir</button>
            </div>
          )}
        </div>

        <div className="md:hidden flex items-center gap-4">
          <button onClick={toggleTema} className="text-xl">{temaOscuro ? '🌞' : '🌙'}</button>
          <button onClick={() => setMenuAbierto(!menuAbierto)} className="text-2xl focus:outline-none">
            {menuAbierto ? '✖' : '☰'}
          </button>
        </div>
      </div>

      {menuAbierto && (
        <div className="md:hidden bg-slate-800 dark:bg-black border-t border-slate-700 flex flex-col px-6 py-4 space-y-4 font-semibold shadow-inner animate-fade-in">
          <Link to="/destinos" className="block text-slate-300 hover:text-emerald-400">Explorar Destinos</Link>
          <Link to="/ia" className="block text-slate-300 hover:text-emerald-400">Generador IA ✨</Link>
          <hr className="border-slate-700" />
          {!usuario ? (
            <Link to="/login" className="block text-center bg-emerald-600 text-white py-2 rounded-xl">Iniciar Sesión</Link>
          ) : (
            <div className="flex flex-col space-y-3">
              {usuario.rol === 'admin' ? (
                <Link to="/admin" className="block text-red-400 font-bold">🛡️ Dashboard Admin</Link>
              ) : (
                <Link to="/perfil" className="block text-emerald-400 font-bold">👤 Mi Perfil</Link>
              )}
              <button onClick={cerrarSesion} className="text-left text-slate-400">Cerrar Sesión</button>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}

function Footer() {
  return (
    <footer className="bg-slate-950 dark:bg-black text-slate-400 py-8 border-t border-slate-800 mt-auto transition-colors duration-300">
      <div className="container mx-auto px-6 text-center md:flex md:justify-between md:items-center">
        <p className="text-sm font-semibold mb-4 md:mb-0">
          © {new Date().getFullYear()} TiquiciaTravel. Todos los derechos reservados.
        </p>
        <div className="flex justify-center gap-4 text-sm">
          <a href="#" className="hover:text-emerald-400 transition">Términos</a>
          <a href="#" className="hover:text-emerald-400 transition">Privacidad</a>
          <a href="#" className="hover:text-emerald-400 transition">Soporte</a>
        </div>
      </div>
    </footer>
  );
}

function App() {
  return (
    <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 transition-colors duration-300">
      <Navbar />
      <main className="flex-grow">
        <Routes>
          <Route path="/" element={<Home />} /> 
          <Route path="/destinos" element={<Destinos />} />
          <Route path="/ia" element={<GeneradorIA />} />
          <Route path="/login" element={<Login />} />
          <Route path="/perfil" element={<Perfil />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/destino/:id" element={<Detail />} /> 
          <Route path="/checkout" element={<Checkout />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default App;