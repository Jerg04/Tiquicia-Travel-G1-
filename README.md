# 🦜 TiquiciaTravel - Inteligencia Turística
Proyecto Universitario - Herramientas de Modelado para la Ingeniería de Software

TiquiciaTravel es una **Aplicación Web Progresiva (PWA)** diseñada para revolucionar la planificación turística en Costa Rica. Mediante un motor de Inteligencia Artificial (simulado mediante algoritmos dinámicos), la plataforma genera itinerarios 100% personalizados y los enlaza con rutas de geolocalización reales.

---

## 🚀 Características Principales

* **Progressive Web App (PWA):** Instalable en dispositivos móviles y de escritorio, con un `manifest.json` y Service Worker configurado.

* **Motor de IA Generativo (Algoritmo Dinámico):** Genera viajes únicos leyendo +5 parámetros de usuario (Días, Ritmo, Presupuesto, Grupo, Estilo). Nunca repite el mismo plan exacto.

* **Aislamiento de Datos (Data Isolation):** Emulación de Bases de Datos relacionales en `localStorage`. La información de los usuarios no se interseca.

* **Sistema CRUD Completo:** Los usuarios pueden crear, leer, actualizar (editar fechas y títulos) y eliminar reservas o viajes guardados.

* **Geolocalización Dinámica:** Exporta el itinerario a un enlace interactivo de Google Maps que traza la ruta desde la ubicación actual (`Current+Location`).

* **Wishlist (Favoritos) y Barra de Búsqueda:** Filtros en tiempo real para explorar el catálogo de destinos.

* **Panel de Administración (RBAC):** Control de acceso basado en roles para el administrador del sistema (Acceso: `admin@tiquiciatravel.com`).

* **Exportación de Documentos:** Generación automática de archivos `.txt` para descargar el itinerario de viaje.

---

## 🛠️ Tecnologías Utilizadas

* **Frontend Framework:** React 18 (Vite)

* **Estilos:** Tailwind CSS

* **Enrutamiento:** React Router DOM

* **Alertas UX:** SweetAlert2

* **Persistencia:** LocalStorage API (Simulación de DB)

* **Control de Versiones:** Git / GitHub

---

## ⚙️ Instalación y Uso (Desarrollo)

Sigue estos pasos para correr el proyecto localmente en tu máquina:

1.  **Clonar el repositorio:**
    ```bash
    git clone [URL_DEL_REPOSITORIO]
    ```
2.  **Instalar dependencias:**
    ```bash
    npm install
    ```
3.  **Correr el entorno de desarrollo:**
    ```bash
    npm run dev
    ```
4.  **Abrir en el navegador:**
    Ve a la ruta `http://localhost:5173/`

## 👥 Credenciales de Prueba

Para probar las funcionalidades de persistencia de datos y roles, puedes usar:

* **Usuario Turista:** (Crea una cuenta en el módulo "Registrarse")
* **Usuario Administrador Supremo:**
    * **Email:** `admin@tiquiciatravel.com`
    * **Contraseña:** `admin123`

---
*Hecho con 💚 en Costa Rica para el curso de Herramientas de Modelado para la Ingeniería de Software.*