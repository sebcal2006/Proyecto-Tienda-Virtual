# Backend · API REST (Spring Boot)

API del Sistema de Gestión de Ventas Tienda Virtual. Aplica las reglas de negocio de la Fase 2 sobre la base de datos MySQL de la Fase 4 y la consume el frontend de la carpeta `frontend/`.

**Tecnologías:** Java 17+, Spring Boot 3.5 (Web, Data JPA, Security, Validation), JWT (jjwt), MySQL 8.4, JUnit 5 y Mockito.

## Configuración

No tiene credenciales en el código. Lee el archivo `.env` de la **raíz del proyecto** (ver `.env.example`); si falta una variable, no arranca.

| Variable | Uso |
|---|---|
| `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` | Conexión a MySQL (contenedor de `docker/`) |
| `BACKEND_PORT` | Puerto de la API |
| `JWT_SECRET`, `JWT_EXPIRATION_MINUTES` | Firma y duración de los tokens (mínimo 32 caracteres) |
| `CORS_ALLOWED_ORIGINS` | URL exacta del frontend autorizado (no acepta `*`) |

## Ejecución

Con la base de datos de Docker ya levantada:

```powershell
cd backend
mvn test            # pruebas unitarias (no necesitan base de datos)
mvn spring-boot:run # API en http://localhost:8080/api
```

## Arquitectura

```
src/main/java/co/edu/sena/tiendavirtual/
├── api/          Controladores REST, DTO de entrada (Requests) y de salida (Views), manejo global de errores
├── service/      Reglas de negocio (RN-001 a RN-008) en transacciones
├── repository/   Spring Data JPA
├── entity/       Entidades mapeadas a las tablas de la Fase 4
├── security/     Emisión y validación de tokens JWT
└── config/       Seguridad por rol (RNF-002), CORS y cifrado BCrypt (RNF-003)
```

- **Autenticación:** `POST /api/auth/login` verifica el correo y la contraseña contra la base de datos y devuelve un token JWT con los roles. El frontend lo envía en `Authorization: Bearer <token>`. Si un usuario se desactiva, pierde el acceso aunque su token no haya vencido.
- **Autorización:** cada ruta exige su rol en `SecurityConfig`; el administrador consulta inventario y facturas pero no los modifica.
- **Errores:** `ApiExceptionHandler` responde siempre JSON `{"message": "...", "fields": {...}}` con textos en español; nunca envía la traza interna.
- **Validación:** los datos de entrada se validan con Bean Validation; las longitudes coinciden con las columnas de la base de datos.
- **Concurrencia (RNF-008):** al vender se bloquea la fila del producto para que dos ventas no tomen la misma unidad.

## Endpoints

| Método y ruta | Rol | Historia |
|---|---|---|
| `POST /api/auth/login` · `POST /api/auth/register` · `GET /api/auth/me` | Público / sesión | HU01, HU04 |
| `GET /api/catalog/products?q=&categoryId=` · `GET /api/catalog/products/{id}` · `GET /api/catalog/categories` | Público | HU08, HU09 |
| `GET/POST /api/cart/items` · `PUT/DELETE /api/cart/items/{productId}` · `GET /api/cart` | Cliente | HU23 a HU25 |
| `GET /api/my/payment-methods` · `POST /api/checkout` | Cliente | HU26, HU27, HU32, HU33 |
| `GET /api/my/orders` · `GET /api/my/orders/{id}` · `POST /api/my/orders/{id}/payments` | Cliente | HU34, HU39, HU40 |
| `GET /api/customers?document=` · `POST /api/customers` · `POST /api/sales` | Vendedor | HU15, HU16, HU18 a HU22 |
| `GET /api/orders?status=&channel=` · `GET /api/orders/{id}` | Vendedor, Administrador | HU28 |
| `POST /api/orders/{id}/advance` · `POST /api/orders/{id}/cancel` | Vendedor | HU30, HU31 |
| `GET /api/couriers` · `POST /api/orders/{id}/delivery` | Vendedor | HU35 |
| `GET /api/deliveries/mine` · `POST /api/deliveries/{id}/on-the-way` · `/delivered` · `/incident` | Domiciliario | HU36 a HU38 |
| `GET /api/inventory/products?q=&lowStock=` · `GET /api/inventory/products/{id}` · `GET /api/inventory/movements` | Inventario, Administrador | HU13, HU14 |
| `POST /api/inventory/products/{id}/entries` · `/exits` | Inventario | HU11, HU12 |
| `GET /api/invoices` · `GET /api/invoices/pending` · `GET /api/invoices/{id}` | Facturación, Administrador | HU42 |
| `POST /api/invoices` | Facturación | HU41 |
| `GET /api/admin/dashboard` · `GET /api/admin/roles` · `GET/POST /api/admin/users` · `GET/PUT /api/admin/users/{id}` | Administrador | HU02, HU03 |
| `GET/POST /api/admin/products` · `GET/PUT /api/admin/products/{id}` · `PATCH /api/admin/products/{id}/active` | Administrador | HU05 a HU07 |
