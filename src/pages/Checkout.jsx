import { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import Swal from 'sweetalert2';

function Checkout() {
  const location = useLocation();
  const navigate = useNavigate();
  
  // Recibimos los datos del destino que el usuario eligió en Detail.jsx
  const destino = location.state?.destino;
  const [usuarioActual, setUsuarioActual] = useState(null);

  // Estados del formulario
  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaFin, setFechaFin] = useState('');
  const [tarjeta, setTarjeta] = useState('');

  useEffect(() => {
    // 1. Verificamos que esté logueado
    const userString = localStorage.getItem('usuario');
    if (!userString) {
      Swal.fire({
        title: '¡Alto ahí!',
        text: 'Debes iniciar sesión para realizar una reserva.',
        icon: 'warning',
        confirmButtonColor: '#10b981'
      }).then(() => {
        navigate('/login');
      });
      return;
    }
    setUsuarioActual(JSON.parse(userString));

    // 2. Si entró aquí directamente sin elegir un destino, lo devolvemos
    if (!destino) {
      navigate('/destinos');
    }
  }, [navigate, destino]);

  const procesarPago = (e) => {
    e.preventDefault();

    // Mostramos la animación de "Procesando"
    Swal.fire({
      title: 'Procesando pago...',
      text: 'Conectando con la pasarela segura',
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });

    // Simulamos que el banco tarda 2 segundos en responder
    setTimeout(() => {
      // 1. Creamos el objeto de la reserva
      const nuevaReserva = {
        idReserva: `RES-${Math.floor(Math.random() * 1000000)}`,
        idDestino: destino.id,
        nombre: destino.nombre,
        imagen: destino.imagen,
        precio: destino.precio, // Guardamos el precio original
        fechaInicio: fechaInicio,
        fechaFin: fechaFin,
        fechaCompra: new Date().toLocaleDateString()
      };

      // 2. Guardamos en la base de datos "aislada" de este usuario
      const claveReservas = `reservas_${usuarioActual.email}`;
      const reservasGuardadas = JSON.parse(localStorage.getItem(claveReservas) || '[]');
      reservasGuardadas.push(nuevaReserva);
      localStorage.setItem(claveReservas, JSON.stringify(reservasGuardadas));

      // 3. Notificamos éxito y redirigimos al perfil
      Swal.fire({
        title: '¡Pago Exitoso! 🎉',
        text: 'Tu reserva está confirmada. Prepara tus maletas.',
        icon: 'success',
        confirmButtonColor: '#10b981'
      }).then(() => {
        navigate('/perfil');
      });

    }, 2000);
  };

  if (!destino) return null; // Previene errores si no hay destino cargado

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-6">
      <div className="container mx-auto max-w-4xl">
        <h2 className="text-3xl md:text-4xl font-extrabold text-slate-800 mb-8 text-center">Finalizar Reserva</h2>

        <div className="bg-white rounded-3xl shadow-xl overflow-hidden md:flex">
          
          {/* Resumen de Compra (Lado Izquierdo) */}
          <div className="md:w-5/12 bg-slate-900 text-white p-8">
            <h3 className="text-xl font-bold text-emerald-400 border-b border-slate-700 pb-4 mb-6">Resumen del Viaje</h3>
            <img src={destino.imagen} alt={destino.nombre} className="w-full h-40 object-cover rounded-xl mb-6 shadow-md" />
            
            <div className="space-y-4">
              <div>
                <p className="text-slate-400 text-xs uppercase tracking-wider">Destino</p>
                <p className="font-bold text-lg">{destino.nombre}</p>
              </div>
              <div>
                <p className="text-slate-400 text-xs uppercase tracking-wider">Total a Pagar</p>
                <p className="font-black text-3xl text-emerald-400">{destino.precio}</p>
              </div>
            </div>
          </div>

          {/* Formulario de Pago (Lado Derecho) */}
          <div className="md:w-7/12 p-8">
            <form onSubmit={procesarPago} className="space-y-6">
              
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-bold text-slate-700 mb-2">Fecha de Llegada</label>
                  <input type="date" required value={fechaInicio} onChange={(e) => setFechaInicio(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-bold text-slate-700 mb-2">Fecha de Salida</label>
                  <input type="date" required value={fechaFin} onChange={(e) => setFechaFin(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
                </div>
              </div>

              <hr className="border-slate-100" />

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Número de Tarjeta (Simulado)</label>
                <input 
                  type="text" 
                  required 
                  maxLength="16"
                  placeholder="1234 5678 9101 1121" 
                  value={tarjeta} 
                  onChange={(e) => setTarjeta(e.target.value.replace(/\D/g, ''))} // Solo permite números
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 font-mono tracking-widest" 
                />
              </div>

              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-bold text-slate-700 mb-2">Expiración</label>
                  <input type="text" required placeholder="MM/YY" maxLength="5" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500 font-mono" />
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-bold text-slate-700 mb-2">CVV</label>
                  <input type="password" required placeholder="123" maxLength="4" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500 font-mono" />
                </div>
              </div>

              <div className="pt-4 flex gap-4">
                <Link to="/destinos" className="flex-1 text-center py-4 rounded-xl font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition">
                  Cancelar
                </Link>
                <button type="submit" className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-4 rounded-xl transition shadow-lg transform hover:-translate-y-1">
                  Pagar Ahora 🔒
                </button>
              </div>

            </form>
          </div>

        </div>
      </div>
    </div>
  );
}

export default Checkout;