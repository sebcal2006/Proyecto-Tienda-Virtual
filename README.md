# Proyecto Tienda Virtual — Grupo 03

**SENA · ADSO · Ficha 3239188**
**Integrantes:** Sebastián Calderón Briñez, Luis Alfredo Corrales Arrieta, Juan José Cuéllar Rojas
**Instructor:** Carlos Julio Cadena

Sistema de tienda virtual de productos de tecnología con dos canales de venta, presencial/telefónico y en línea, sobre un mismo catálogo, inventario, gestión de pedidos, domicilios y facturación. Tiene 6 roles: Administrador, Vendedor, Encargado de inventario, Encargado de facturación, Domiciliario y Cliente.

## Contenido del repositorio

| Fase | Entregable | Dónde está |
|---|---|---|
| 1 · Épicas e historias de usuario | Problema, objetivos, roles, 11 épicas, 43 HU y priorización del MVP | Documento, capítulo 2 |
| 2 · Requerimientos | RF, RNF, reglas de negocio, restricciones, matriz de trazabilidad y criterios de aceptación | Documento, capítulo 4 |
| 3 · Diagramas UML | Casos de uso, clases, secuencia, actividades, estados, componentes y despliegue | Documento, capítulo 5 · [`Fase-3/diagramas`](Fase-3/diagramas) |
| 3 · Programación POO | Modelo en Java con las reglas de negocio y 33 pruebas unitarias | [`Fase-3/tienda-virtual-poo`](Fase-3/tienda-virtual-poo) |
| 4 · Base de datos | Modelo conceptual, lógico y físico (3FN), diccionario de datos y script SQL con datos de prueba | Documento, capítulo 6 · [`Fase-4/database/tienda_virtual.sql`](Fase-4/database/tienda_virtual.sql) |
| 5 · Mockup | 16 pantallas para los 6 roles y prototipo navegable | Documento, capítulo 7 · [`FASE_5_MOCKUP.md`](FASE_5_MOCKUP.md) · [`mockup/`](mockup) · [`prototipo/`](prototipo) |
| 6 · Programa funcional | MVP con API REST en Spring Boot, frontend en React y MySQL en Docker: las 30 historias Must de la Fase 1, con módulos para los 6 roles | Documento, capítulo 8 · [`backend/`](backend) · [`frontend/`](frontend) · [`docker/`](docker) |

## Estructura del proyecto

```
Proyecto-Tienda-Virtual/
├── backend/            API REST (Spring Boot 3.5, Java 17+, JWT)
├── frontend/           Interfaz web (React 18 + Vite)
├── docker/
│   ├── docker-compose.yml   Contenedor MySQL 8.4
│   └── init/                Script SQL que crea la base y los datos de prueba
├── .env.example        Variables de entorno requeridas (sin credenciales reales)
├── .gitignore          Excluye .env, node_modules y target
├── Fase-3/ Fase-4/     Modelo POO, diagramas y script SQL de las fases de diseño
├── mockup/ prototipo/  Mockup y prototipo navegable de la Fase 5
└── PROYECTO_TIENDA_VIRTUAL_GRUPO_3_FASE_6.docx   Documento consolidado
```

## Cómo ejecutar el proyecto

**Requisitos:** Docker Desktop, Java 17 o superior, Maven 3.9 y Node.js 20 o superior.

### 1. Variables de entorno

Toda la configuración está en **un solo archivo `.env` en la raíz**. Se crea a partir de la plantilla:

```powershell
Copy-Item .env.example .env
```

Abra `.env` y cambie los valores marcados con "cambiar" (contraseñas de la base de datos y `JWT_SECRET`, de al menos 32 caracteres). Escriba los valores sin comillas. El `.env` está en `.gitignore` y nunca se sube a GitHub.

| Variable | Componente | Descripción |
|---|---|---|
| `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` | Docker y backend | Conexión a MySQL. `DB_PORT` es el puerto del computador (3307 por defecto). |
| `DB_ROOT_PASSWORD` | Docker | Clave del usuario root de MySQL; el backend no la usa. |
| `BACKEND_PORT` | Backend | Puerto de la API (8080). |
| `JWT_SECRET`, `JWT_EXPIRATION_MINUTES` | Backend | Firma y duración de los tokens de sesión. |
| `CORS_ALLOWED_ORIGINS` | Backend | URL del frontend autorizada para llamar a la API. |
| `VITE_API_URL` | Frontend | URL de la API. Es la única variable que llega al navegador. |

### 2. Base de datos (Docker)

Desde la raíz del proyecto:

```powershell
docker compose --env-file .env -f docker/docker-compose.yml up -d
```

La primera vez, MySQL ejecuta `docker/init/01_tienda_virtual.sql` y crea las 17 tablas con los datos de prueba. Para comprobar que está lista:

```powershell
docker compose --env-file .env -f docker/docker-compose.yml ps
```

Debe decir `healthy`. Para borrar los datos y volver a cargarlos desde cero: `docker compose --env-file .env -f docker/docker-compose.yml down -v` y luego `up -d`.

### 3. Backend

En otra ventana, desde la raíz:

```powershell
cd backend
mvn test
mvn spring-boot:run
```

La API queda en http://localhost:8080/api.

### 4. Frontend

En otra ventana, desde la raíz:

```powershell
cd frontend
npm install
npm run dev
```

Abra http://localhost:5173.

### Cuentas de prueba

| Correo | Contraseña | Rol |
|---|---|---|
| admin@tienda.com | Tienda123 | Administrador (y vendedor) |
| vendedor@tienda.com | Tienda123 | Vendedor |
| inventario@tienda.com | Tienda123 | Encargado de inventario |
| facturacion@tienda.com | Tienda123 | Encargado de facturación |
| domiciliario@tienda.com | Tienda123 | Domiciliario |
| laura.gomez@correo.com | Cliente123 | Cliente |
| inactivo@tienda.com | Tienda123 | Cuenta inactiva (debe ser rechazada) |

**Prototipo navegable (sin cuenta):** https://sebcal2006.github.io/Proyecto-Tienda-Virtual/prototipo/

**Documento consolidado (Fases 1 a 6):** [`PROYECTO_TIENDA_VIRTUAL_GRUPO_3_FASE_6.docx`](PROYECTO_TIENDA_VIRTUAL_GRUPO_3_FASE_6.docx)

Las versiones anteriores del documento siguen en el historial de Git.
