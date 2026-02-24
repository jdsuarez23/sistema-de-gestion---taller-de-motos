# 🏍️ Sistema de Gestión de Taller de Motos

Sistema completo para el control de alistamientos y reparaciones de un taller de motos. Incluye gestión de clientes, motos, órdenes de trabajo con flujo de estados controlado y gestión de ítems (mano de obra y repuestos).

## 📋 Tabla de Contenidos

- [Características](#-características)
- [Arquitectura](#-arquitectura)
- [Tecnologías](#-tecnologías)
- [Requisitos Previos](#-requisitos-previos)
- [Instalación](#-instalación)
- [Configuración](#-configuración)
- [Ejecución](#-ejecución)
- [Endpoints de la API](#-endpoints-de-la-api)
- [Reglas de Negocio](#-reglas-de-negocio)
- [Estructura del Proyecto](#-estructura-del-proyecto)

## ✨ Características

### Backend
- ✅ API RESTful con Node.js + Express
- ✅ ORM Sequelize con MySQL
- ✅ Validaciones robustas en modelos y rutas
- ✅ Manejo centralizado de errores
- ✅ Flujo de estados controlado para órdenes de trabajo
- ✅ Transacciones para operaciones críticas
- ✅ Arquitectura por capas (routes, controllers, services, models)

### Frontend
- ✅ SPA con React + React Router
- ✅ Consumo de API con Axios
- ✅ Sistema de notificaciones
- ✅ Modales para formularios
- ✅ Paginación en listados
- ✅ Filtros por estado y placa
- ✅ Gestión completa de órdenes de trabajo
- ✅ Registro rápido de cliente/moto

## 🏗️ Arquitectura

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│                 │     │                 │     │                 │
│   Frontend      │────▶│   Backend       │────▶│   MySQL         │
│   (React)       │     │   (Express)     │     │   Database      │
│   Port: 3000    │     │   Port: 3001    │     │   Port: 3308    │
│                 │     │                 │     │                 │
└─────────────────┘     └─────────────────┘     └─────────────────┘
```

### Modelo de Datos

```
┌──────────────┐       ┌──────────────┐       ┌──────────────┐
│   Client     │───┐   │    Bike      │───┐   │  WorkOrder   │
├──────────────┤   │   ├──────────────┤   │   ├──────────────┤
│ id           │   │   │ id           │   │   │ id           │
│ name         │   └──▶│ plate        │   └──▶│ motoId       │
│ phone        │       │ brand        │       │ entryDate    │
│ email        │       │ model        │       │ faultDesc    │
└──────────────┘       │ cylinder     │       │ status       │
                       │ clientId     │       │ total        │
                       └──────────────┘       └──────┬───────┘
                                                     │
                                              ┌──────▼───────┐
                                              │  OrderItem   │
                                              ├──────────────┤
                                              │ id           │
                                              │ workOrderId  │
                                              │ type         │
                                              │ description  │
                                              │ count        │
                                              │ unitValue    │
                                              └──────────────┘
```

## 🛠️ Tecnologías

### Backend
- **Node.js** (ES6+)
- **Express** 4.x
- **Sequelize** 6.x (ORM)
- **MySQL** 8.x
- **express-validator** (Validaciones)

### Frontend
- **React** 18.x
- **React Router** 6.x
- **Axios** (HTTP Client)
- **Vite** (Build tool)

## 📦 Requisitos Previos

- **Node.js** >= 18.x
- **npm** >= 9.x
- **MySQL** >= 8.x

## 🚀 Instalación

### 1. Clonar/Descargar el proyecto

```bash
cd prueba1
```

### 2. Configurar la Base de Datos

Crear la base de datos en MySQL:

```sql
CREATE DATABASE taller_motos CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

O ejecutar el script SQL completo:

```bash
mysql -u root -p < backend/src/database/schema.sql
```

### 3. Instalar dependencias del Backend

```bash
cd backend
npm install
```

### 4. Instalar dependencias del Frontend

```bash
cd ../frontend
npm install
```

## ⚙️ Configuración

### Backend

Crear archivo `.env` en la carpeta `backend/`:

```env
# Server Configuration
PORT=3001
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_NAME=taller_motos
DB_USER=root
DB_PASSWORD=tu_password_aqui

# CORS
CORS_ORIGIN=http://localhost:3000
```

### Frontend

El frontend está preconfigurado para conectarse al backend en `http://localhost:3001`. Si necesitas cambiar esto, crea un archivo `.env` en `frontend/`:

```env
VITE_API_URL=http://localhost:3001/api
```

## ▶️ Ejecución

### Iniciar Backend

```bash
cd backend
npm run dev
```

El servidor iniciará en `http://localhost:3001`

### Cargar Datos de Prueba (Opcional)

```bash
cd backend
npm run db:seed
```

### Iniciar Frontend

```bash
cd frontend
npm run dev
```

La aplicación estará disponible en `http://localhost:3000`

## 📡 Endpoints de la API

### Health Check
```
GET /api/health
```

### Clientes
```
POST   /api/clients           - Crear cliente
GET    /api/clients?search=   - Listar clientes (con búsqueda)
GET    /api/clients/:id       - Obtener cliente por ID
PUT    /api/clients/:id       - Actualizar cliente
DELETE /api/clients/:id       - Eliminar cliente
```

### Motos
```
POST   /api/bikes             - Registrar moto
GET    /api/bikes?plate=      - Listar motos (filtrar por placa)
GET    /api/bikes/:id         - Obtener moto por ID
GET    /api/bikes/plate/:plate - Buscar moto por placa exacta
POST   /api/bikes/find-or-create - Buscar o crear moto con cliente
PUT    /api/bikes/:id         - Actualizar moto
DELETE /api/bikes/:id         - Eliminar moto
```

### Órdenes de Trabajo
```
POST   /api/work-orders                - Crear orden
GET    /api/work-orders?status=&plate=&page=&pageSize= - Listar órdenes
GET    /api/work-orders/:id            - Obtener orden por ID
PATCH  /api/work-orders/:id/status     - Cambiar estado
POST   /api/work-orders/:id/items      - Agregar ítem
DELETE /api/work-orders/items/:itemId  - Eliminar ítem
PUT    /api/work-orders/items/:itemId  - Actualizar ítem
GET    /api/work-orders/catalogs       - Obtener catálogos
GET    /api/work-orders/stats          - Obtener estadísticas
```

## 📜 Reglas de Negocio

### Flujo de Estados de Órdenes

```
RECIBIDA → DIAGNOSTICO → EN_PROCESO → LISTA → ENTREGADA
    ↓           ↓            ↓          ↓
    └───────────┴────────────┴──────────┘
                     ↓
                CANCELADA
```

- ✅ Una orden nueva siempre inicia en estado `RECIBIDA`
- ✅ Solo se permiten transiciones secuenciales hacia adelante
- ✅ Se puede `CANCELAR` desde cualquier estado excepto `ENTREGADA`
- ✅ Una orden `ENTREGADA` o `CANCELADA` no puede cambiar de estado
- ❌ No se pueden modificar ítems de órdenes `ENTREGADA` o `CANCELADA`

### Validaciones

- ✅ Placa de moto única en el sistema
- ✅ No se puede crear orden sin moto válida
- ✅ count (cantidad) debe ser > 0
- ✅ unitValue (valor unitario) debe ser >= 0
- ✅ El total de la orden se recalcula automáticamente

## 📁 Estructura del Proyecto

```
prueba1/
├── backend/
│   ├── src/
│   │   ├── config/          # Configuración (DB, env)
│   │   ├── controllers/     # Controladores HTTP
│   │   ├── database/        # Scripts SQL y seeds
│   │   ├── middlewares/     # Validaciones y errores
│   │   ├── models/          # Modelos Sequelize
│   │   ├── routes/          # Definición de rutas
│   │   ├── services/        # Lógica de negocio
│   │   ├── utils/           # Utilidades y errores
│   │   └── index.js         # Entry point
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/      # Componentes reutilizables
│   │   ├── context/         # Context API (notificaciones)
│   │   ├── hooks/           # Custom hooks
│   │   ├── pages/           # Páginas/Vistas
│   │   ├── services/        # Cliente API
│   │   ├── utils/           # Utilidades y constantes
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
└── README.md
```

## 🧪 Pruebas con Postman

Puedes probar los endpoints importando la siguiente colección básica:

### Ejemplo: Crear Cliente
```json
POST http://localhost:3001/api/clients
Content-Type: application/json

{
  "name": "Juan Pérez",
  "phone": "3001234567",
  "email": "juan@email.com"
}
```

### Ejemplo: Crear Orden de Trabajo
```json
POST http://localhost:3001/api/work-orders
Content-Type: application/json

{
  "motoId": 1,
  "faultDescription": "Revisión general de la moto, cambio de aceite y filtros.",
  "entryDate": "2026-02-24"
}
```

### Ejemplo: Cambiar Estado
```json
PATCH http://localhost:3001/api/work-orders/1/status
Content-Type: application/json

{
  "status": "DIAGNOSTICO"
}
```

### Ejemplo: Agregar Ítem
```json
POST http://localhost:3001/api/work-orders/1/items
Content-Type: application/json

{
  "type": "MANO_OBRA",
  "description": "Cambio de aceite",
  "count": 1,
  "unitValue": 30000
}
```

## 📝 Notas Adicionales

- El backend sincroniza automáticamente los modelos con la base de datos al iniciar (modo `alter`)
- Los estilos CSS están incluidos en un único archivo para simplicidad
- El frontend incluye validaciones en tiempo real y feedback visual
- Los errores de la API se muestran como notificaciones al usuario

## 👨‍💻 Autor

Prueba Técnica - Sistema de Control de Taller de Motos

---

**Versión:** 1.0.0  
**Última actualización:** Febrero 2026
