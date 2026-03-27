import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';

function Login() {
  const navigate = useNavigate();
  const [esRegistro, setEsRegistro] = useState(false);
  
  // Estados
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // --- FUNCIÓN: RECUPERAR CONTRASEÑA ---
  const manejarRecuperacion = async () => {
    const { value: emailRecuperacion } = await Swal.fire({
      title: 'Recuperar Contraseña',
      text: 'Ingresa tu correo electrónico registrado:',
      input: 'email',
      inputPlaceholder: 'puravida@correo.com',
      showCancelButton: true,
      confirmButtonText: 'Buscar Cuenta',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#10b981',
      cancelButtonColor: '#64748b'
    });

    if (emailRecuperacion) {
      if (emailRecuperacion === 'admin@tiquiciatravel.com') {
        return Swal.fire('Acceso Denegado', 'El Administrador Supremo no puede cambiar credenciales por esta vía.', 'error');
      }

      let usuariosRegistrados = JSON.parse(localStorage.getItem('db_usuarios') || '[]');
      let indiceUsuario = usuariosRegistrados.findIndex(u => u.email === emailRecuperacion);

      if (indiceUsuario !== -1) {
        const { value: nuevaPassword } = await Swal.fire({
          title: 'Cuenta Encontrada',
          text: `Hola ${usuariosRegistrados[indiceUsuario].nombre}, ingresa tu nueva contraseña:`,
          input: 'password',
          inputPlaceholder: '••••••••',
          showCancelButton: true,
          confirmButtonText: 'Actualizar',
          cancelButtonText: 'Cancelar',
          confirmButtonColor: '#10b981'
        });

        if (nuevaPassword) {
          usuariosRegistrados[indiceUsuario].password = nuevaPassword;
          localStorage.setItem('db_usuarios', JSON.stringify(usuariosRegistrados));
          Swal.fire('¡Éxito!', 'Tu contraseña ha sido actualizada correctamente. Ya puedes iniciar sesión.', 'success');
        }
      } else {
        Swal.fire('Cuenta no encontrada', 'No hay ningún usuario registrado con ese correo.', 'warning');
      }
    }
  };

  // --- FUNCIÓN: MANEJAR ENVÍO DE FORMULARIO ---
  const manejarSubmit = (e) => {
    e.preventDefault();
    
    // 1. Blindaje de seguridad para el Administrador
    if (email === 'admin@tiquiciatravel.com') {
      if (esRegistro) {
        return Swal.fire('Operación Inválida', 'No puedes registrar una cuenta con credenciales reservadas del sistema.', 'error');
      }
      if (password === 'admin123') {
        localStorage.setItem('usuario', JSON.stringify({ 
          nombre: 'Administrador Supremo', 
          email: 'admin@tiquiciatravel.com',
          rol: 'admin' 
        }));
        
        // Alerta bonita y redirección forzada
        Swal.fire({
          title: 'Acceso Concedido',
          text: 'Bienvenido al Panel de Control',
          icon: 'success',
          timer: 1500,
          showConfirmButton: false
        }).then(() => {
          navigate('/admin', { replace: true }); // Replace borra el historial para no volver atrás con la flecha
        });
        return;
      } else {
        return Swal.fire('Error de Acceso', 'Credenciales de administrador incorrectas.', 'error');
      }
    }

    // 2. Lógica para usuarios normales
    const usuariosRegistrados = JSON.parse(localStorage.getItem('db_usuarios') || '[]');

    if (esRegistro) {
      const existeUsuario = usuariosRegistrados.find(u => u.email === email);
      if (existeUsuario) {
        return Swal.fire('Correo en uso', 'Este correo ya está registrado. Por favor, intenta iniciar sesión.', 'warning');
      }
      
      const nuevoUsuario = { nombre, email, password, rol: 'usuario' };
      usuariosRegistrados.push(nuevoUsuario);
      localStorage.setItem('db_usuarios', JSON.stringify(usuariosRegistrados));
      
      Swal.fire({
        title: '¡Cuenta Creada!',
        text: 'Te hemos registrado con éxito.',
        icon: 'success',
        timer: 1500,
        showConfirmButton: false
      }).then(() => {
        localStorage.setItem('usuario', JSON.stringify({ nombre: nuevoUsuario.nombre, email: nuevoUsuario.email, rol: 'usuario' }));
        navigate('/perfil');
      });
      
    } else {
      const usuarioEncontrado = usuariosRegistrados.find(u => u.email === email && u.password === password);
      
      if (usuarioEncontrado) {
        localStorage.setItem('usuario', JSON.stringify({ 
          nombre: usuarioEncontrado.nombre, 
          email: usuarioEncontrado.email, 
          rol: usuarioEncontrado.rol || 'usuario' 
        }));
        navigate('/perfil');
      } else {
        Swal.fire('Error de autenticación', 'El correo o la contraseña son incorrectos.', 'error');
      }
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 flex flex-col justify-center items-center px-4 py-12">
      <section className="bg-white p-8 md:p-10 rounded-3xl shadow-xl max-w-md w-full border border-slate-100 transition-all duration-300 hover:shadow-2xl">
        
        <header className="text-center mb-8">
            <h1 className="text-3xl font-extrabold text-slate-800 mb-2 tracking-tight">
              {esRegistro ? 'Crea tu Cuenta' : 'Bienvenido de vuelta'}
            </h1>
            <p className="text-slate-500 text-sm">
              {esRegistro ? 'Únete a TiquiciaTravel y comienza tu aventura' : 'Ingresa para gestionar tus itinerarios inteligentes'}
            </p>
        </header>

        <form onSubmit={manejarSubmit} className="space-y-5" aria-label="Formulario de autenticación">
          
          {esRegistro && (
            <div className="animate-fade-in transition-all duration-300">
              <label htmlFor="nombre" className="block text-sm font-bold text-slate-700 mb-1">Nombre Completo</label>
              <input 
                id="nombre"
                type="text" 
                required 
                value={nombre} 
                onChange={(e) => setNombre(e.target.value)} 
                placeholder="Ej: Juan Pérez" 
                className="w-full border border-slate-300 rounded-xl px-4 py-3 bg-slate-50 text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors" 
              />
            </div>
          )}

          <div>
            <label htmlFor="email" className="block text-sm font-bold text-slate-700 mb-1">Correo Electrónico</label>
            <input 
              id="email"
              type="email" 
              required 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              placeholder="puravida@correo.com" 
              className="w-full border border-slate-300 rounded-xl px-4 py-3 bg-slate-50 text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors" 
            />
          </div>
          
          <div>
            <div className="flex justify-between items-center mb-1">
              <label htmlFor="password" className="block text-sm font-bold text-slate-700">Contraseña</label>
              {/* Opción de recuperar contraseña solo en Inicio de Sesión */}
              {!esRegistro && (
                <button 
                  type="button" 
                  onClick={manejarRecuperacion}
                  className="text-xs font-bold text-emerald-600 hover:text-emerald-700 hover:underline focus:outline-none"
                >
                  ¿Olvidaste tu contraseña?
                </button>
              )}
            </div>
            <input 
              id="password"
              type="password" 
              required 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              placeholder="••••••••" 
              className="w-full border border-slate-300 rounded-xl px-4 py-3 bg-slate-50 text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors" 
            />
          </div>

          <button 
            type="submit" 
            className="w-full bg-emerald-600 text-white font-bold text-lg py-3 rounded-xl hover:bg-emerald-700 active:bg-emerald-800 focus:ring-4 focus:ring-emerald-200 transition-all shadow-md mt-6 transform hover:-translate-y-0.5"
          >
            {esRegistro ? 'Completar Registro' : 'Ingresar al Sistema'}
          </button>
        </form>

        <footer className="mt-8 text-center text-sm text-slate-600">
          <p>
            {esRegistro ? '¿Ya tienes una cuenta?' : '¿No tienes cuenta aún?'} 
            <button 
              type="button" 
              onClick={() => {
                setEsRegistro(!esRegistro);
                setPassword(''); // Limpia campos al cambiar de modo
              }} 
              className="ml-1 text-emerald-600 font-bold hover:underline focus:outline-none"
            >
              {esRegistro ? 'Inicia sesión aquí' : 'Regístrate gratis'}
            </button>
          </p>
          
          <div className="mt-6 border-t border-slate-100 pt-6">
            <Link to="/" className="text-slate-400 font-semibold hover:text-emerald-600 transition-colors flex items-center justify-center gap-2">
              <span>←</span> Volver a la página principal
            </Link>
          </div>
        </footer>

      </section>
    </main>
  );
}

export default Login;