# Frontend · React + Vite

Interfaz web del Sistema de Gestión de Ventas Tienda Virtual. Consume la API REST del `backend/`; no se conecta a la base de datos ni guarda datos del negocio en el navegador.

## Configuración

Lee el `.env` de la **raíz del proyecto** (`envDir: '..'` en `vite.config.js`). Vite solo entrega al navegador las variables que empiezan por `VITE_`; la única que usa es:

| Variable | Uso |
|---|---|
| `VITE_API_URL` | URL de la API, por ejemplo `http://localhost:8080/api` |

Las credenciales de la base de datos y el `JWT_SECRET` nunca llegan al navegador.

## Ejecución

```powershell
cd frontend
npm install      # solo la primera vez
npm run dev      # http://localhost:5173
npm run build    # versión optimizada en frontend/dist
```

## Estructura

```
src/
├── api/client.js        Llamadas a la API con el token JWT y manejo de errores
├── auth/                Sesión del usuario y protección de rutas por rol
├── components/          Piezas reutilizables: campos con etiqueta, alertas, diálogo, diseños
├── utils/               Formato de pesos y fechas, página de inicio por rol, contador del carrito
├── styles/app.css       Estilos (paleta del mockup, responsive desde 360 px)
└── pages/<módulo>/      Un módulo por rol; cada uno declara sus rutas y su menú en module.jsx
    ├── public/          Inicio de sesión, registro y catálogo
    ├── cliente/         Carrito, compra y mis pedidos
    ├── vendedor/        Venta presencial y pedidos
    ├── domiciliario/    Mis entregas
    ├── inventario/      Existencias, entradas y salidas
    ├── facturacion/     Facturas
    └── admin/           Panel, usuarios y roles, productos
```

Los módulos se cargan solos (`src/modules.js`): para agregar uno basta con crear su carpeta con un `module.jsx`.

## Criterios aplicados

- **Seguridad:** el rol lo asigna el backend al iniciar sesión (no hay selector de rol ni accesos rápidos). El token se guarda en `sessionStorage` y se borra al cerrar la pestaña. React escapa todo el texto que muestra (no se usa `innerHTML`).
- **Formularios:** cada campo tiene su etiqueta (`for`/`id`), límites de longitud iguales a los de la base de datos y mensajes de error junto al campo. Las mismas reglas se validan otra vez en el backend.
- **Responsive:** el menú del personal se convierte en un panel desplegable en pantallas menores de 1024 px y las tablas se muestran como tarjetas en celular.
- **Navegación:** las rutas y los filtros viven en la URL, así que el botón Atrás del navegador funciona; las páginas de detalle tienen además su enlace "Volver".
