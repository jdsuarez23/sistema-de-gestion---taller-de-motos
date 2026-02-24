# 📚 Documentación Completa del Proyecto: Sistema de Gestión de Taller de Motos

## Índice
1. [Visión General](#visión-general)
2. [Arquitectura del Sistema](#arquitectura-del-sistema)
3. [Backend - Explicación Detallada](#backend---explicación-detallada)
4. [Frontend - Explicación Detallada](#frontend---explicación-detallada)
5. [Flujo de Datos](#flujo-de-datos)
6. [Reglas de Negocio](#reglas-de-negocio)

---

## Visión General

Este es un sistema **full-stack** para gestionar órdenes de trabajo en un taller de motos. Permite:
- Registrar clientes
- Registrar motos asociadas a clientes
- Crear órdenes de trabajo con ítems (repuestos/servicios)
- Seguir el flujo de estados de cada orden

### Tecnologías Utilizadas

| Capa | Tecnología | Propósito |
|------|------------|-----------|
| Backend | Node.js + Express | Servidor API REST |
| ORM | Sequelize | Mapeo objeto-relacional con MySQL |
| Base de datos | MySQL | Almacenamiento de datos |
| Frontend | React 18 | Interfaz de usuario |
| Enrutamiento | React Router 6 | Navegación SPA |
| HTTP Client | Axios | Peticiones al backend |
| Build Tool | Vite | Compilación rápida del frontend |

---

## Arquitectura del Sistema

```
┌─────────────────┐     HTTP      ┌─────────────────┐     SQL      ┌─────────────────┐
│                 │   Requests    │                 │   Queries    │                 │
│    FRONTEND     │ ───────────▶  │     BACKEND     │ ───────────▶ │     MySQL       │
│    (React)      │ ◀───────────  │   (Express)     │ ◀─────────── │    Database     │
│    Port 3000    │   JSON        │    Port 3001    │   Results    │    Port 3306    │
│                 │   Response    │                 │              │                 │
└─────────────────┘               └─────────────────┘              └─────────────────┘
```

### Patrón de Arquitectura Backend: Capas (Layered Architecture)

```
┌─────────────────────────────────────────────────────────────────┐
│                         ROUTES (Rutas)                          │
│         Define los endpoints y conecta con controladores        │
└─────────────────────────────────────────────────────────────────┘
                                 │
                                 ▼
┌─────────────────────────────────────────────────────────────────┐
│                      CONTROLLERS (Controladores)                │
│         Reciben peticiones, validan y llaman a servicios        │
└─────────────────────────────────────────────────────────────────┘
                                 │
                                 ▼
┌─────────────────────────────────────────────────────────────────┐
│                       SERVICES (Servicios)                      │
│         Contienen la lógica de negocio y operaciones CRUD       │
└─────────────────────────────────────────────────────────────────┘
                                 │
                                 ▼
┌─────────────────────────────────────────────────────────────────┐
│                        MODELS (Modelos)                         │
│         Definen la estructura de datos y relaciones             │
└─────────────────────────────────────────────────────────────────┘
```

---

## Backend - Explicación Detallada

### Estructura de Carpetas

```
backend/
├── src/
│   ├── config/          # Configuración de la aplicación
│   ├── controllers/     # Controladores (manejan peticiones HTTP)
│   ├── database/        # Scripts SQL y seeders
│   ├── middlewares/     # Funciones intermedias (validación, errores)
│   ├── models/          # Modelos Sequelize (tablas de BD)
│   ├── routes/          # Definición de rutas/endpoints
│   ├── services/        # Lógica de negocio
│   ├── utils/           # Utilidades y constantes
│   └── index.js         # Punto de entrada principal
├── .env                 # Variables de entorno
└── package.json         # Dependencias y scripts
```

---

### 📁 `backend/.env`

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=tu_password
DB_NAME=taller_motos
PORT=3001
```

**Propósito**: Almacena variables de configuración sensibles que NO deben subirse a repositorios públicos. Usa el paquete `dotenv` para cargarlas.

**Variables**:
- `DB_HOST`: Servidor de MySQL (localhost para desarrollo)
- `DB_PORT`: Puerto de MySQL (3306 por defecto)
- `DB_USER`: Usuario de la base de datos
- `DB_PASSWORD`: Contraseña del usuario
- `DB_NAME`: Nombre de la base de datos
- `PORT`: Puerto donde correrá el servidor Express

---

### 📁 `backend/package.json`

```json
{
  "name": "taller-motos-backend",
  "type": "module",
  "scripts": {
    "dev": "node --watch src/index.js",
    "start": "node src/index.js",
    "seed": "node src/database/seed.js"
  }
}
```

**Propósito**: Define el proyecto Node.js, sus dependencias y scripts.

**Campos importantes**:
- `"type": "module"`: Habilita ES Modules (permite usar `import/export` en lugar de `require`)
- `scripts.dev`: Ejecuta el servidor con hot-reload (se reinicia al cambiar archivos)
- `scripts.seed`: Ejecuta el script para poblar la BD con datos de prueba

**Dependencias principales**:
- `express`: Framework web para crear el servidor
- `sequelize`: ORM para interactuar con MySQL
- `mysql2`: Driver de MySQL para Node.js
- `cors`: Permite peticiones desde otros dominios (frontend)
- `express-validator`: Validación de datos de entrada
- `dotenv`: Carga variables de entorno

---

### 📄 `backend/src/index.js`

```javascript
import express from 'express';
import cors from 'cors';
import { config } from './config/index.js';
import routes from './routes/index.js';
import { errorHandler, notFoundHandler } from './middlewares/index.js';
import { sequelize } from './config/database.js';
```

**Propósito**: Punto de entrada de la aplicación. Configura y arranca el servidor Express.

**Flujo de ejecución**:
1. Importa todas las dependencias necesarias
2. Crea la instancia de Express (`const app = express()`)
3. Configura middlewares globales:
   - `cors()`: Permite peticiones del frontend
   - `express.json()`: Parsea el body de peticiones JSON
4. Monta las rutas en `/api`
5. Registra manejadores de errores
6. Sincroniza modelos con la BD (`sequelize.sync()`)
7. Inicia el servidor en el puerto configurado

**Código clave**:
```javascript
// Middlewares globales
app.use(cors());                    // Habilita CORS
app.use(express.json());            // Parsea JSON del body

// Montar rutas bajo /api
app.use('/api', routes);

// Manejadores de errores (van al final)
app.use(notFoundHandler);           // 404 para rutas no encontradas
app.use(errorHandler);              // Manejo centralizado de errores
```

---

### 📁 `backend/src/config/`

#### 📄 `config/index.js`

```javascript
import dotenv from 'dotenv';
dotenv.config();

export const config = {
  port: process.env.PORT || 3001,
  database: {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    name: process.env.DB_NAME || 'taller_motos'
  }
};
```

**Propósito**: Centraliza toda la configuración. Lee variables de `.env` y proporciona valores por defecto.

**Por qué es útil**: 
- Un solo lugar para modificar configuración
- Valores por defecto si no existe `.env`
- Fácil de cambiar entre entornos (desarrollo/producción)

---

#### 📄 `config/database.js`

```javascript
import { Sequelize } from 'sequelize';
import { config } from './index.js';

export const sequelize = new Sequelize(
  config.database.name,
  config.database.user,
  config.database.password,
  {
    host: config.database.host,
    port: config.database.port,
    dialect: 'mysql',
    logging: false
  }
);
```

**Propósito**: Crea y exporta la conexión a MySQL usando Sequelize.

**Parámetros de Sequelize**:
- `dialect: 'mysql'`: Indica que usamos MySQL
- `logging: false`: Desactiva logs de queries SQL (poner `console.log` para debug)

**Uso**: Todos los modelos importan este `sequelize` para definir sus tablas.

---

### 📁 `backend/src/models/`

Los modelos definen la estructura de las tablas en la base de datos y sus relaciones.

#### 📄 `models/Client.js`

```javascript
import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

const Client = sequelize.define('Client', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      notEmpty: { msg: 'El nombre es requerido' }
    }
  },
  phone: {
    type: DataTypes.STRING(20),
    allowNull: false
  },
  email: {
    type: DataTypes.STRING(100),
    allowNull: true,
    validate: {
      isEmail: { msg: 'Email inválido' }
    }
  },
  document: {
    type: DataTypes.STRING(20),
    allowNull: false,
    unique: true
  }
}, {
  tableName: 'clients',
  timestamps: true,         // Crea createdAt y updatedAt
  underscored: true         // Usa snake_case en BD
});
```

**Propósito**: Define la tabla `clients` con campos para nombre, teléfono, email y documento.

**Campos DataTypes**:
- `STRING(100)`: VARCHAR de 100 caracteres
- `INTEGER`: Número entero
- `BOOLEAN`: Verdadero/Falso

**Opciones importantes**:
- `primaryKey: true`: Define la clave primaria
- `autoIncrement: true`: Se autogenera el ID
- `allowNull: false`: Campo obligatorio
- `unique: true`: No permite duplicados
- `validate`: Reglas de validación a nivel de modelo

---

#### 📄 `models/Bike.js`

```javascript
const Bike = sequelize.define('Bike', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  plate: {
    type: DataTypes.STRING(10),
    allowNull: false,
    unique: true              // Cada placa es única
  },
  brand: { type: DataTypes.STRING(50), allowNull: false },
  model: { type: DataTypes.STRING(50), allowNull: false },
  year: { type: DataTypes.INTEGER, allowNull: true },
  color: { type: DataTypes.STRING(30), allowNull: true },
  clientId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'clients',       // Referencia a tabla clients
      key: 'id'
    }
  }
});
```

**Propósito**: Define la tabla `bikes`. Cada moto pertenece a un cliente.

**Relación**: `clientId` es una **Foreign Key** que referencia a `clients.id`.

---

#### 📄 `models/WorkOrder.js`

```javascript
const WorkOrder = sequelize.define('WorkOrder', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  status: {
    type: DataTypes.ENUM('RECIBIDA', 'DIAGNOSTICO', 'EN_PROCESO', 'LISTA', 'ENTREGADA', 'CANCELADA'),
    defaultValue: 'RECIBIDA'
  },
  notes: { type: DataTypes.TEXT, allowNull: true },
  diagnosis: { type: DataTypes.TEXT, allowNull: true },
  totalAmount: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0
  },
  receivedDate: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  deliveredDate: { type: DataTypes.DATE, allowNull: true },
  bikeId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'bikes', key: 'id' }
  }
});
```

**Propósito**: Define las órdenes de trabajo. Es la entidad central del sistema.

**Campo ENUM**: `status` solo acepta los valores definidos. Esto garantiza integridad a nivel de BD.

**Campo DECIMAL(10, 2)**: Número con hasta 10 dígitos totales y 2 decimales (ideal para dinero).

---

#### 📄 `models/OrderItem.js`

```javascript
const OrderItem = sequelize.define('OrderItem', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  description: { type: DataTypes.STRING(200), allowNull: false },
  quantity: { type: DataTypes.INTEGER, defaultValue: 1 },
  unitPrice: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  itemType: {
    type: DataTypes.ENUM('REPUESTO', 'SERVICIO'),
    allowNull: false
  },
  workOrderId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'work_orders', key: 'id' }
  }
});
```

**Propósito**: Representa los ítems (repuestos o servicios) dentro de una orden de trabajo.

---

#### 📄 `models/index.js`

```javascript
import Client from './Client.js';
import Bike from './Bike.js';
import WorkOrder from './WorkOrder.js';
import OrderItem from './OrderItem.js';

// Definir relaciones
Client.hasMany(Bike, { foreignKey: 'clientId', as: 'bikes' });
Bike.belongsTo(Client, { foreignKey: 'clientId', as: 'client' });

Bike.hasMany(WorkOrder, { foreignKey: 'bikeId', as: 'workOrders' });
WorkOrder.belongsTo(Bike, { foreignKey: 'bikeId', as: 'bike' });

WorkOrder.hasMany(OrderItem, { foreignKey: 'workOrderId', as: 'items' });
OrderItem.belongsTo(WorkOrder, { foreignKey: 'workOrderId', as: 'workOrder' });

export { Client, Bike, WorkOrder, OrderItem };
```

**Propósito**: Centraliza los modelos y define las **relaciones** entre ellos.

**Tipos de relaciones**:
- `hasMany`: "Un cliente TIENE MUCHAS motos"
- `belongsTo`: "Una moto PERTENECE A un cliente"

**Uso del alias (`as`)**:
- Permite acceder a datos relacionados: `client.bikes` o `bike.client`
- Necesario para hacer includes en queries

**Diagrama de relaciones**:
```
┌──────────┐       ┌──────────┐       ┌─────────────┐       ┌─────────────┐
│  Client  │ 1───N │   Bike   │ 1───N │  WorkOrder  │ 1───N │  OrderItem  │
└──────────┘       └──────────┘       └─────────────┘       └─────────────┘
```

---

### 📁 `backend/src/services/`

Los servicios contienen la **lógica de negocio**. Interactúan con los modelos para realizar operaciones CRUD.

#### 📄 `services/clientService.js`

```javascript
import { Client, Bike } from '../models/index.js';
import { NotFoundError, ConflictError } from '../utils/errors.js';

export const clientService = {
  // Obtener todos los clientes
  async findAll() {
    return Client.findAll({
      include: [{ association: 'bikes' }],  // Incluye las motos de cada cliente
      order: [['createdAt', 'DESC']]
    });
  },

  // Obtener cliente por ID
  async findById(id) {
    const client = await Client.findByPk(id, {
      include: [{ association: 'bikes' }]
    });
    if (!client) {
      throw new NotFoundError('Cliente no encontrado');
    }
    return client;
  },

  // Crear cliente
  async create(data) {
    const existing = await Client.findOne({ where: { document: data.document } });
    if (existing) {
      throw new ConflictError('Ya existe un cliente con ese documento');
    }
    return Client.create(data);
  },

  // Actualizar cliente
  async update(id, data) {
    const client = await this.findById(id);
    return client.update(data);
  },

  // Eliminar cliente
  async delete(id) {
    const client = await this.findById(id);
    await client.destroy();
    return { message: 'Cliente eliminado' };
  }
};
```

**Propósito**: Encapsula todas las operaciones de clientes.

**Métodos Sequelize usados**:
- `findAll()`: Obtiene todos los registros
- `findByPk(id)`: Busca por Primary Key
- `findOne({ where: {} })`: Busca uno con condiciones
- `create(data)`: Crea nuevo registro
- `update(data)`: Actualiza registro existente
- `destroy()`: Elimina registro

**Opción `include`**: Permite hacer **JOINs** y traer datos relacionados.

**Por qué lanzar errores**: Los errores personalizados (`NotFoundError`) permiten un manejo uniforme en los controladores.

---

#### 📄 `services/bikeService.js`

Similar a clientService pero para motos. Incluye búsqueda por placa:

```javascript
async findByPlate(plate) {
  const bike = await Bike.findOne({
    where: { plate: plate.toUpperCase() },  // Normaliza a mayúsculas
    include: [{ association: 'client' }]
  });
  if (!bike) {
    throw new NotFoundError('Moto no encontrada');
  }
  return bike;
}
```

---

#### 📄 `services/workOrderService.js`

El servicio más complejo. Maneja la lógica de órdenes de trabajo.

```javascript
export const workOrderService = {
  // Obtener órdenes con filtros y paginación
  async findAll({ status, plate, page = 1, pageSize = 10 }) {
    const where = {};
    const include = [{
      association: 'bike',
      include: [{ association: 'client' }]
    }, {
      association: 'items'
    }];

    // Filtro por estado
    if (status) {
      where.status = status;
    }

    // Filtro por placa (búsqueda en tabla relacionada)
    if (plate) {
      include[0].where = { plate: { [Op.like]: `%${plate}%` } };
    }

    const offset = (page - 1) * pageSize;
    
    const { count, rows } = await WorkOrder.findAndCountAll({
      where,
      include,
      order: [['createdAt', 'DESC']],
      limit: pageSize,
      offset
    });

    return {
      data: rows,
      pagination: {
        total: count,
        page: parseInt(page),
        pageSize: parseInt(pageSize),
        totalPages: Math.ceil(count / pageSize)
      }
    };
  },

  // Cambiar estado con validación de transiciones
  async updateStatus(id, newStatus) {
    const order = await this.findById(id);
    const currentStatus = order.status;

    // Validar transición permitida
    const allowedTransitions = {
      'RECIBIDA': ['DIAGNOSTICO', 'CANCELADA'],
      'DIAGNOSTICO': ['EN_PROCESO', 'CANCELADA'],
      'EN_PROCESO': ['LISTA', 'CANCELADA'],
      'LISTA': ['ENTREGADA', 'CANCELADA'],
      'ENTREGADA': [],
      'CANCELADA': []
    };

    if (!allowedTransitions[currentStatus].includes(newStatus)) {
      throw new ValidationError(
        `No se puede cambiar de ${currentStatus} a ${newStatus}`
      );
    }

    // Si se entrega, registrar fecha
    const updateData = { status: newStatus };
    if (newStatus === 'ENTREGADA') {
      updateData.deliveredDate = new Date();
    }

    return order.update(updateData);
  }
};
```

**Conceptos importantes**:

1. **Paginación**: Usa `limit` y `offset` para paginar resultados
   - `offset = (page - 1) * pageSize`: Calcula cuántos registros saltar
   
2. **Operadores Sequelize**: `Op.like` para búsquedas parciales (`%texto%`)

3. **findAndCountAll**: Retorna `{ count, rows }` - útil para paginación

4. **Máquina de estados**: `allowedTransitions` define qué cambios son válidos

---

### 📁 `backend/src/controllers/`

Los controladores reciben las peticiones HTTP, extraen datos, llaman a servicios y responden.

#### 📄 `controllers/clientController.js`

```javascript
import { clientService } from '../services/index.js';

export const clientController = {
  // GET /api/clients
  async getAll(req, res, next) {
    try {
      const clients = await clientService.findAll();
      res.json(clients);
    } catch (error) {
      next(error);  // Pasa el error al middleware de errores
    }
  },

  // GET /api/clients/:id
  async getById(req, res, next) {
    try {
      const { id } = req.params;  // Extrae el ID de la URL
      const client = await clientService.findById(id);
      res.json(client);
    } catch (error) {
      next(error);
    }
  },

  // POST /api/clients
  async create(req, res, next) {
    try {
      const client = await clientService.create(req.body);  // req.body contiene el JSON enviado
      res.status(201).json(client);  // 201 = Created
    } catch (error) {
      next(error);
    }
  },

  // PUT /api/clients/:id
  async update(req, res, next) {
    try {
      const { id } = req.params;
      const client = await clientService.update(id, req.body);
      res.json(client);
    } catch (error) {
      next(error);
    }
  },

  // DELETE /api/clients/:id
  async delete(req, res, next) {
    try {
      const { id } = req.params;
      const result = await clientService.delete(id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }
};
```

**Patrón común en todos los controladores**:
1. `try/catch` para manejar errores
2. `next(error)` delega errores al middleware
3. Extraer datos de `req.params`, `req.query`, `req.body`
4. Llamar al servicio correspondiente
5. Responder con `res.json()`

**Objetos de Express**:
- `req.params`: Parámetros de URL (ej: `/clients/:id` → `req.params.id`)
- `req.query`: Query strings (ej: `?page=1` → `req.query.page`)
- `req.body`: Cuerpo de la petición (JSON enviado en POST/PUT)

---

#### 📄 `controllers/workOrderController.js`

Incluye métodos adicionales para la lógica específica de órdenes:

```javascript
// PATCH /api/work-orders/:id/status
async updateStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const order = await workOrderService.updateStatus(id, status);
    res.json(order);
  } catch (error) {
    next(error);
  }
}

// POST /api/work-orders/:id/items
async addItem(req, res, next) {
  try {
    const { id } = req.params;
    const order = await workOrderService.addItem(id, req.body);
    res.status(201).json(order);
  } catch (error) {
    next(error);
  }
}
```

---

### 📁 `backend/src/routes/`

Las rutas definen los **endpoints** de la API y los conectan con controladores.

#### 📄 `routes/clientRoutes.js`

```javascript
import { Router } from 'express';
import { clientController } from '../controllers/index.js';
import { clientValidation } from '../middlewares/validators.js';

const router = Router();

router.get('/', clientController.getAll);
router.get('/:id', clientController.getById);
router.post('/', clientValidation, clientController.create);
router.put('/:id', clientValidation, clientController.update);
router.delete('/:id', clientController.delete);

export default router;
```

**Verbos HTTP y su uso**:
| Verbo | Uso | Ejemplo |
|-------|-----|---------|
| GET | Obtener datos | Listar clientes |
| POST | Crear nuevo | Crear cliente |
| PUT | Actualizar completo | Editar cliente |
| PATCH | Actualizar parcial | Cambiar solo el estado |
| DELETE | Eliminar | Borrar cliente |

**Middleware de validación**: `clientValidation` se ejecuta ANTES del controlador para validar datos.

---

#### 📄 `routes/workOrderRoutes.js`

```javascript
const router = Router();

router.get('/', workOrderQueryValidation, workOrderController.getAll);
router.get('/:id', workOrderController.getById);
router.post('/', workOrderValidation, workOrderController.create);
router.patch('/:id/status', statusValidation, workOrderController.updateStatus);
router.post('/:id/items', orderItemValidation, workOrderController.addItem);
router.delete('/:id/items/:itemId', workOrderController.removeItem);

export default router;
```

**Rutas anidadas**: `/work-orders/:id/items` - Los ítems son un recurso dentro de la orden.

---

#### 📄 `routes/index.js`

```javascript
import { Router } from 'express';
import clientRoutes from './clientRoutes.js';
import bikeRoutes from './bikeRoutes.js';
import workOrderRoutes from './workOrderRoutes.js';

const router = Router();

router.use('/clients', clientRoutes);
router.use('/bikes', bikeRoutes);
router.use('/work-orders', workOrderRoutes);

export default router;
```

**Propósito**: Agrupa todas las rutas bajo prefijos. Resultado:
- `/api/clients/*`
- `/api/bikes/*`
- `/api/work-orders/*`

---

### 📁 `backend/src/middlewares/`

Middlewares son funciones que se ejecutan entre la petición y la respuesta.

#### 📄 `middlewares/validators.js`

```javascript
import { body, param, query, validationResult } from 'express-validator';

// Función que verifica errores de validación
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

// Validación para clientes
export const clientValidation = [
  body('name')
    .notEmpty().withMessage('El nombre es requerido')
    .isLength({ max: 100 }).withMessage('Máximo 100 caracteres'),
  body('phone')
    .notEmpty().withMessage('El teléfono es requerido'),
  body('email')
    .optional()
    .isEmail().withMessage('Email inválido'),
  body('document')
    .notEmpty().withMessage('El documento es requerido'),
  validate  // Ejecutar validación
];

// Validación para query de órdenes
export const workOrderQueryValidation = [
  query('status')
    .optional({ checkFalsy: true })  // Ignora strings vacíos
    .isIn(['RECIBIDA', 'DIAGNOSTICO', 'EN_PROCESO', 'LISTA', 'ENTREGADA', 'CANCELADA'])
    .withMessage('Estado inválido'),
  query('page')
    .optional({ checkFalsy: true })
    .isInt({ min: 1 }).withMessage('Página debe ser mayor a 0'),
  validate
];
```

**express-validator**:
- `body()`: Valida campos del body
- `query()`: Valida query strings
- `param()`: Valida parámetros de URL
- `optional()`: Campo no requerido
- `optional({ checkFalsy: true })`: También ignora `""`, `0`, `null`
- `notEmpty()`: No puede estar vacío
- `isEmail()`: Formato de email
- `isIn([])`: Debe ser uno de los valores

---

#### 📄 `middlewares/errorHandler.js`

```javascript
import { NotFoundError, ValidationError, ConflictError } from '../utils/errors.js';

export const errorHandler = (err, req, res, next) => {
  console.error('Error:', err.message);

  if (err instanceof NotFoundError) {
    return res.status(404).json({ error: err.message });
  }
  
  if (err instanceof ValidationError) {
    return res.status(400).json({ error: err.message });
  }
  
  if (err instanceof ConflictError) {
    return res.status(409).json({ error: err.message });
  }

  // Error genérico
  res.status(500).json({ error: 'Error interno del servidor' });
};

export const notFoundHandler = (req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
};
```

**Propósito**: Manejo centralizado de errores. Convierte errores en respuestas HTTP apropiadas.

**Códigos HTTP comunes**:
| Código | Significado | Uso |
|--------|-------------|-----|
| 200 | OK | Operación exitosa |
| 201 | Created | Recurso creado |
| 400 | Bad Request | Datos inválidos |
| 404 | Not Found | No existe |
| 409 | Conflict | Ya existe |
| 500 | Internal Error | Error del servidor |

---

### 📁 `backend/src/utils/`

#### 📄 `utils/constants.js`

```javascript
export const WORK_ORDER_STATUS = {
  RECIBIDA: 'RECIBIDA',
  DIAGNOSTICO: 'DIAGNOSTICO',
  EN_PROCESO: 'EN_PROCESO',
  LISTA: 'LISTA',
  ENTREGADA: 'ENTREGADA',
  CANCELADA: 'CANCELADA'
};

export const ITEM_TYPES = {
  REPUESTO: 'REPUESTO',
  SERVICIO: 'SERVICIO'
};
```

**Propósito**: Constantes compartidas para evitar strings mágicos y errores de typo.

---

#### 📄 `utils/errors.js`

```javascript
export class NotFoundError extends Error {
  constructor(message) {
    super(message);
    this.name = 'NotFoundError';
  }
}

export class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ValidationError';
  }
}

export class ConflictError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ConflictError';
  }
}
```

**Propósito**: Errores personalizados que permiten distinguir tipos de error y responder con el código HTTP adecuado.

---

### 📁 `backend/src/database/`

#### 📄 `database/schema.sql`

```sql
CREATE DATABASE IF NOT EXISTS taller_motos;
USE taller_motos;

CREATE TABLE clients (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  email VARCHAR(100),
  document VARCHAR(20) NOT NULL UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Más tablas...
```

**Propósito**: Script SQL para crear la base de datos manualmente si prefieres no usar `sequelize.sync()`.

---

#### 📄 `database/seed.js`

```javascript
import { Client, Bike, WorkOrder, OrderItem } from '../models/index.js';

async function seed() {
  // Crear cliente de prueba
  const client = await Client.create({
    name: 'Juan Pérez',
    phone: '3001234567',
    email: 'juan@email.com',
    document: '123456789'
  });

  // Crear moto
  const bike = await Bike.create({
    plate: 'ABC123',
    brand: 'Honda',
    model: 'CB 190',
    year: 2022,
    clientId: client.id
  });

  // Crear orden
  const order = await WorkOrder.create({
    status: 'RECIBIDA',
    notes: 'Revisión general',
    bikeId: bike.id
  });

  console.log('Seed completado');
}

seed();
```

**Propósito**: Poblar la base de datos con datos de prueba.

**Ejecutar**: `npm run seed`

---

## Frontend - Explicación Detallada

### Estructura de Carpetas

```
frontend/
├── src/
│   ├── components/      # Componentes reutilizables
│   ├── context/         # Context API (estado global)
│   ├── hooks/           # Custom hooks
│   ├── pages/           # Páginas/vistas principales
│   ├── services/        # Llamadas a la API
│   ├── utils/           # Utilidades y constantes
│   ├── App.jsx          # Componente raíz con rutas
│   ├── main.jsx         # Punto de entrada
│   └── index.css        # Estilos globales
├── .env                 # Variables de entorno
├── index.html           # HTML base
├── package.json         # Dependencias
└── vite.config.js       # Configuración de Vite
```

---

### 📄 `frontend/.env`

```env
VITE_API_URL=http://localhost:3001/api
```

**Propósito**: URL base de la API.

**Nota sobre Vite**: Las variables deben empezar con `VITE_` para ser accesibles en el código.

---

### 📄 `frontend/vite.config.js`

```javascript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000
  }
});
```

**Propósito**: Configura Vite (el bundler/servidor de desarrollo).

---

### 📄 `frontend/src/main.jsx`

```javascript
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { NotificationProvider } from './context/NotificationContext.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <NotificationProvider>
        <App />
      </NotificationProvider>
    </BrowserRouter>
  </React.StrictMode>
);
```

**Propósito**: Punto de entrada. Monta React en el DOM.

**Estructura de proveedores**:
1. `BrowserRouter`: Habilita el enrutamiento SPA
2. `NotificationProvider`: Provee sistema de notificaciones global
3. `App`: Componente raíz

---

### 📄 `frontend/src/App.jsx`

```javascript
import { Routes, Route } from 'react-router-dom';
import { Navbar } from './components';
import {
  HomePage,
  WorkOrderListPage,
  WorkOrderDetailPage,
  CreateWorkOrderPage,
  ClientsPage,
  BikesPage
} from './pages';

function App() {
  return (
    <div className="app">
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/work-orders" element={<WorkOrderListPage />} />
          <Route path="/work-orders/new" element={<CreateWorkOrderPage />} />
          <Route path="/work-orders/:id" element={<WorkOrderDetailPage />} />
          <Route path="/clients" element={<ClientsPage />} />
          <Route path="/bikes" element={<BikesPage />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
```

**Propósito**: Define la estructura general y las rutas de la aplicación.

**React Router 6**:
- `<Routes>`: Contenedor de rutas
- `<Route path="..." element={...}>`: Define qué componente mostrar en cada URL
- `:id`: Parámetro dinámico (captura cualquier valor)

---

### 📁 `frontend/src/services/`

#### 📄 `services/api.js`

```javascript
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

// Crear instancia de Axios con configuración base
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Servicios de Clientes
export const clientService = {
  getAll: () => api.get('/clients'),
  getById: (id) => api.get(`/clients/${id}`),
  create: (data) => api.post('/clients', data),
  update: (id, data) => api.put(`/clients/${id}`, data),
  delete: (id) => api.delete(`/clients/${id}`)
};

// Servicios de Motos
export const bikeService = {
  getAll: () => api.get('/bikes'),
  getById: (id) => api.get(`/bikes/${id}`),
  getByPlate: (plate) => api.get(`/bikes/plate/${plate}`),
  create: (data) => api.post('/bikes', data),
  update: (id, data) => api.put(`/bikes/${id}`, data),
  delete: (id) => api.delete(`/bikes/${id}`)
};

// Servicios de Órdenes de Trabajo
export const workOrderService = {
  getAll: (params) => api.get('/work-orders', { params }),
  getById: (id) => api.get(`/work-orders/${id}`),
  create: (data) => api.post('/work-orders', data),
  updateStatus: (id, status) => api.patch(`/work-orders/${id}/status`, { status }),
  addItem: (id, item) => api.post(`/work-orders/${id}/items`, item),
  removeItem: (id, itemId) => api.delete(`/work-orders/${id}/items/${itemId}`)
};

export default api;
```

**Propósito**: Centraliza todas las llamadas a la API.

**Axios**:
- `axios.create()`: Crea instancia con configuración base
- `api.get(url)`: Petición GET
- `api.post(url, data)`: Petición POST con body
- `api.put(url, data)`: Petición PUT
- `api.patch(url, data)`: Petición PATCH
- `api.delete(url)`: Petición DELETE
- `{ params }`: Query strings automáticos

**Uso de variables Vite**: `import.meta.env.VITE_API_URL`

---

### 📁 `frontend/src/hooks/`

#### 📄 `hooks/useApi.js`

```javascript
import { useState, useCallback } from 'react';

export const useApi = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const execute = useCallback(async (apiCall) => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiCall();
      return response.data;
    } catch (err) {
      const message = err.response?.data?.error || 'Error de conexión';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return { loading, error, execute };
};
```

**Propósito**: Custom hook que encapsula lógica común de llamadas API.

**Qué hace**:
1. Maneja estado de `loading`
2. Maneja estado de `error`
3. Provee función `execute` para hacer llamadas

**Uso en componentes**:
```javascript
const { loading, error, execute } = useApi();

const loadData = async () => {
  const data = await execute(() => clientService.getAll());
  setClients(data);
};
```

**useCallback**: Memoriza la función para evitar recrearla en cada render.

---

### 📁 `frontend/src/context/`

#### 📄 `context/NotificationContext.jsx`

```javascript
import { createContext, useContext, useState } from 'react';

const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
  const [notification, setNotification] = useState(null);

  const showNotification = (message, type = 'info') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);  // Auto-ocultar
  };

  const showSuccess = (message) => showNotification(message, 'success');
  const showError = (message) => showNotification(message, 'error');

  return (
    <NotificationContext.Provider value={{ notification, showSuccess, showError }}>
      {notification && (
        <div className={`notification notification-${notification.type}`}>
          {notification.message}
        </div>
      )}
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotification = () => useContext(NotificationContext);
```

**Propósito**: Sistema de notificaciones accesible desde cualquier componente.

**Context API**:
1. `createContext()`: Crea el contexto
2. `Provider`: Componente que provee el valor
3. `useContext()`: Hook para consumir el contexto

**Uso en componentes**:
```javascript
const { showSuccess, showError } = useNotification();

// Después de guardar:
showSuccess('Cliente creado correctamente');
```

---

### 📁 `frontend/src/components/`

#### 📄 `components/Navbar.jsx`

```javascript
import { NavLink } from 'react-router-dom';

export const Navbar = () => {
  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <NavLink to="/">🔧 Taller de Motos</NavLink>
      </div>
      <ul className="navbar-nav">
        <li>
          <NavLink 
            to="/" 
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            end
          >
            Inicio
          </NavLink>
        </li>
        {/* Más links... */}
      </ul>
    </nav>
  );
};
```

**NavLink**: Componente de React Router que:
- Navega sin recargar la página
- Detecta si la ruta está activa (`isActive`)
- `end`: Solo activo en coincidencia exacta

---

#### 📄 `components/Loading.jsx`

```javascript
export const Loading = () => (
  <div className="loading">
    <div className="spinner"></div>
    <p>Cargando...</p>
  </div>
);
```

**Propósito**: Indicador de carga reutilizable.

---

#### 📄 `components/StatusBadge.jsx`

```javascript
import { WORK_ORDER_STATUS_LABELS, WORK_ORDER_STATUS_COLORS } from '../utils/constants';

export const StatusBadge = ({ status }) => {
  const label = WORK_ORDER_STATUS_LABELS[status] || status;
  const color = WORK_ORDER_STATUS_COLORS[status] || 'gray';

  return (
    <span className={`badge badge-${color}`}>
      {label}
    </span>
  );
};
```

**Propósito**: Muestra el estado de una orden con colores.

---

#### 📄 `components/Pagination.jsx`

```javascript
export const Pagination = ({ pagination, onPageChange }) => {
  const { page, totalPages } = pagination;

  if (totalPages <= 1) return null;

  return (
    <div className="pagination">
      <button 
        onClick={() => onPageChange(page - 1)}
        disabled={page === 1}
      >
        Anterior
      </button>
      <span>Página {page} de {totalPages}</span>
      <button 
        onClick={() => onPageChange(page + 1)}
        disabled={page === totalPages}
      >
        Siguiente
      </button>
    </div>
  );
};
```

**Propósito**: Controles de paginación reutilizables.

---

#### 📄 `components/Modal.jsx`

```javascript
export const Modal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{title}</h3>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <div className="modal-body">
          {children}
        </div>
      </div>
    </div>
  );
};
```

**Propósito**: Modal reutilizable para formularios y confirmaciones.

**`e.stopPropagation()`**: Evita que el clic en el contenido cierre el modal.

---

### 📁 `frontend/src/pages/`

#### 📄 `pages/HomePage.jsx`

```javascript
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { workOrderService } from '../services/api';
import { useApi } from '../hooks/useApi';
import { Loading, StatusBadge } from '../components';

export const HomePage = () => {
  const [stats, setStats] = useState({ recent: [], counts: {} });
  const { loading, execute } = useApi();

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    const response = await execute(() => 
      workOrderService.getAll({ pageSize: 5 })
    );
    setStats({
      recent: response.data || [],
      counts: response.pagination || {}
    });
  };

  if (loading) return <Loading />;

  return (
    <div className="home-page">
      <h1>Panel de Control</h1>
      {/* Estadísticas y órdenes recientes */}
    </div>
  );
};
```

**useEffect**: Se ejecuta después del render. El array vacío `[]` significa que solo se ejecuta una vez (al montar).

---

#### 📄 `pages/WorkOrderListPage.jsx`

```javascript
export const WorkOrderListPage = () => {
  const [orders, setOrders] = useState([]);
  const [filters, setFilters] = useState({ status: '', plate: '' });
  const [pagination, setPagination] = useState({ page: 1, pageSize: 10 });
  const { loading, execute } = useApi();
  const navigate = useNavigate();

  useEffect(() => {
    loadOrders();
  }, [filters.status, pagination.page]);  // Re-ejecutar cuando cambien estos valores

  const loadOrders = async () => {
    const params = { page: pagination.page, pageSize: pagination.pageSize };
    
    // Solo agregar filtros con valor
    if (filters.status?.trim()) params.status = filters.status;
    if (filters.plate?.trim()) params.plate = filters.plate;

    const response = await execute(() => workOrderService.getAll(params));
    setOrders(response.data || []);
    setPagination(prev => ({ ...prev, ...response.pagination }));
  };

  return (
    <div className="work-order-list">
      {/* Filtros */}
      <div className="filters">
        <select 
          value={filters.status} 
          onChange={e => setFilters({ ...filters, status: e.target.value })}
        >
          <option value="">Todos los estados</option>
          <option value="RECIBIDA">Recibida</option>
          {/* Más opciones */}
        </select>
      </div>

      {/* Tabla de órdenes */}
      <table>
        <thead>...</thead>
        <tbody>
          {orders.map(order => (
            <tr key={order.id} onClick={() => navigate(`/work-orders/${order.id}`)}>
              <td>#{order.id}</td>
              <td>{order.bike?.plate}</td>
              <td><StatusBadge status={order.status} /></td>
              {/* Más columnas */}
            </tr>
          ))}
        </tbody>
      </table>

      <Pagination pagination={pagination} onPageChange={p => setPagination({...pagination, page: p})} />
    </div>
  );
};
```

**Conceptos clave**:
- **Estado local**: `useState` para órdenes, filtros y paginación
- **Efecto con dependencias**: `useEffect` se re-ejecuta cuando cambian `filters.status` o `pagination.page`
- **Navegación programática**: `useNavigate()` permite navegar desde código

---

#### 📄 `pages/CreateWorkOrderPage.jsx`

```javascript
export const CreateWorkOrderPage = () => {
  const [bikeSearch, setBikeSearch] = useState('');
  const [selectedBike, setSelectedBike] = useState(null);
  const [notes, setNotes] = useState('');
  const { showSuccess, showError } = useNotification();
  const navigate = useNavigate();

  const handleSearchBike = async () => {
    try {
      const bike = await execute(() => bikeService.getByPlate(bikeSearch));
      setSelectedBike(bike);
    } catch {
      showError('Moto no encontrada');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();  // Previene recarga de página
    
    if (!selectedBike) {
      showError('Debe seleccionar una moto');
      return;
    }

    try {
      const order = await execute(() => workOrderService.create({
        bikeId: selectedBike.id,
        notes
      }));
      showSuccess('Orden creada correctamente');
      navigate(`/work-orders/${order.id}`);  // Ir al detalle
    } catch {
      showError('Error al crear la orden');
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Búsqueda de moto */}
      <input 
        value={bikeSearch} 
        onChange={e => setBikeSearch(e.target.value)}
        placeholder="Buscar por placa"
      />
      <button type="button" onClick={handleSearchBike}>Buscar</button>

      {/* Info de moto seleccionada */}
      {selectedBike && (
        <div className="selected-bike">
          <p>{selectedBike.brand} {selectedBike.model}</p>
          <p>Cliente: {selectedBike.client?.name}</p>
        </div>
      )}

      {/* Notas */}
      <textarea value={notes} onChange={e => setNotes(e.target.value)} />

      <button type="submit">Crear Orden</button>
    </form>
  );
};
```

**Formularios en React**:
- `e.preventDefault()`: Evita el comportamiento por defecto del form
- **Controlled inputs**: El valor viene del estado (`value={notes}`)
- `onChange`: Actualiza el estado cuando el usuario escribe

---

#### 📄 `pages/WorkOrderDetailPage.jsx`

```javascript
export const WorkOrderDetailPage = () => {
  const { id } = useParams();  // Obtiene :id de la URL
  const [order, setOrder] = useState(null);
  const [showItemModal, setShowItemModal] = useState(false);

  useEffect(() => {
    loadOrder();
  }, [id]);

  const loadOrder = async () => {
    const data = await execute(() => workOrderService.getById(id));
    setOrder(data);
  };

  const handleStatusChange = async (newStatus) => {
    try {
      await execute(() => workOrderService.updateStatus(id, newStatus));
      showSuccess('Estado actualizado');
      loadOrder();  // Recargar datos
    } catch (err) {
      showError(err.response?.data?.error || 'Error al cambiar estado');
    }
  };

  const handleAddItem = async (itemData) => {
    await execute(() => workOrderService.addItem(id, itemData));
    showSuccess('Ítem agregado');
    setShowItemModal(false);
    loadOrder();
  };

  return (
    <div className="order-detail">
      <h1>Orden #{order?.id}</h1>
      
      {/* Info de la moto y cliente */}
      <section>
        <h3>Moto</h3>
        <p>{order?.bike?.plate} - {order?.bike?.brand} {order?.bike?.model}</p>
        <p>Cliente: {order?.bike?.client?.name}</p>
      </section>

      {/* Estado y acciones */}
      <section>
        <StatusBadge status={order?.status} />
        <div className="status-actions">
          {getNextStatuses(order?.status).map(status => (
            <button key={status} onClick={() => handleStatusChange(status)}>
              Cambiar a {status}
            </button>
          ))}
        </div>
      </section>

      {/* Lista de ítems */}
      <section>
        <h3>Ítems</h3>
        <table>
          {order?.items?.map(item => (
            <tr key={item.id}>
              <td>{item.description}</td>
              <td>{item.quantity}</td>
              <td>${item.unitPrice}</td>
            </tr>
          ))}
        </table>
        <button onClick={() => setShowItemModal(true)}>Agregar Ítem</button>
      </section>

      {/* Modal para nuevo ítem */}
      <Modal isOpen={showItemModal} onClose={() => setShowItemModal(false)}>
        <ItemForm onSubmit={handleAddItem} />
      </Modal>
    </div>
  );
};
```

**`useParams()`**: Hook de React Router que extrae parámetros de la URL.

---

#### 📄 `pages/ClientsPage.jsx` y `pages/BikesPage.jsx`

Siguen el mismo patrón:
1. Lista con tabla
2. Modal para crear/editar
3. Confirmación para eliminar
4. Formulario controlado

---

### 📁 `frontend/src/utils/`

#### 📄 `utils/constants.js`

```javascript
export const WORK_ORDER_STATUS = {
  RECIBIDA: 'RECIBIDA',
  DIAGNOSTICO: 'DIAGNOSTICO',
  EN_PROCESO: 'EN_PROCESO',
  LISTA: 'LISTA',
  ENTREGADA: 'ENTREGADA',
  CANCELADA: 'CANCELADA'
};

export const WORK_ORDER_STATUS_LABELS = {
  RECIBIDA: 'Recibida',
  DIAGNOSTICO: 'En diagnóstico',
  EN_PROCESO: 'En proceso',
  LISTA: 'Lista para entrega',
  ENTREGADA: 'Entregada',
  CANCELADA: 'Cancelada'
};

export const WORK_ORDER_STATUS_COLORS = {
  RECIBIDA: 'blue',
  DIAGNOSTICO: 'yellow',
  EN_PROCESO: 'orange',
  LISTA: 'green',
  ENTREGADA: 'gray',
  CANCELADA: 'red'
};

export const ALLOWED_TRANSITIONS = {
  RECIBIDA: ['DIAGNOSTICO', 'CANCELADA'],
  DIAGNOSTICO: ['EN_PROCESO', 'CANCELADA'],
  EN_PROCESO: ['LISTA', 'CANCELADA'],
  LISTA: ['ENTREGADA', 'CANCELADA'],
  ENTREGADA: [],
  CANCELADA: []
};

export const getNextStatuses = (currentStatus) => {
  return ALLOWED_TRANSITIONS[currentStatus] || [];
};
```

**Propósito**: Constantes y helpers para el frontend.

---

## Flujo de Datos

### Ejemplo: Crear una Orden de Trabajo

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ 1. FRONTEND: Usuario llena formulario y hace clic en "Crear"                 │
│    CreateWorkOrderPage.jsx → handleSubmit()                                  │
│    Llama: workOrderService.create({ bikeId, notes })                         │
└──────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼ POST /api/work-orders
┌──────────────────────────────────────────────────────────────────────────────┐
│ 2. BACKEND ROUTES: Recibe la petición                                        │
│    workOrderRoutes.js → router.post('/', validation, controller.create)      │
└──────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼ Ejecuta validación
┌──────────────────────────────────────────────────────────────────────────────┐
│ 3. MIDDLEWARE: Valida datos de entrada                                       │
│    validators.js → workOrderValidation                                       │
│    Si hay errores → responde 400 Bad Request                                 │
└──────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼ Si válido, continúa
┌──────────────────────────────────────────────────────────────────────────────┐
│ 4. CONTROLLER: Procesa la petición                                           │
│    workOrderController.js → create(req, res, next)                           │
│    Extrae datos de req.body y llama al servicio                              │
└──────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│ 5. SERVICE: Ejecuta lógica de negocio                                        │
│    workOrderService.js → create(data)                                        │
│    - Verifica que la moto existe                                             │
│    - Crea la orden con estado inicial RECIBIDA                               │
│    - Retorna la orden creada                                                 │
└──────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│ 6. MODEL: Interactúa con la base de datos                                    │
│    WorkOrder.create(data) → INSERT INTO work_orders...                       │
└──────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼ Respuesta JSON
┌──────────────────────────────────────────────────────────────────────────────┐
│ 7. FRONTEND: Recibe respuesta                                                │
│    - Muestra notificación de éxito                                           │
│    - Navega al detalle de la orden                                           │
└──────────────────────────────────────────────────────────────────────────────┘
```

---

## Reglas de Negocio

### Flujo de Estados de Órdenes

```
                    ┌─────────────┐
                    │  RECIBIDA   │ (Estado inicial)
                    └──────┬──────┘
                           │
                           ▼
                    ┌─────────────┐
              ┌─────│ DIAGNOSTICO │
              │     └──────┬──────┘
              │            │
              │            ▼
              │     ┌─────────────┐
              │     │ EN_PROCESO  │
              │     └──────┬──────┘
              │            │
              │            ▼
              │     ┌─────────────┐
              │     │    LISTA    │
              │     └──────┬──────┘
              │            │
              │            ▼
              │     ┌─────────────┐
              │     │  ENTREGADA  │ (Estado final)
              │     └─────────────┘
              │
              │     ┌─────────────┐
              └────▶│  CANCELADA  │ (Desde cualquier estado excepto ENTREGADA)
                    └─────────────┘
```

### Reglas:
1. Toda orden inicia en `RECIBIDA`
2. Solo puede avanzar al siguiente estado en secuencia
3. Puede cancelarse desde cualquier estado excepto `ENTREGADA`
4. `ENTREGADA` y `CANCELADA` son estados finales (no permiten cambios)

---

## Resumen de Archivos

| Archivo | Propósito |
|---------|-----------|
| **Backend** | |
| `index.js` | Punto de entrada, configura Express |
| `config/` | Configuración de BD y variables |
| `models/` | Definición de tablas y relaciones |
| `services/` | Lógica de negocio y CRUD |
| `controllers/` | Manejo de peticiones HTTP |
| `routes/` | Definición de endpoints |
| `middlewares/` | Validación y manejo de errores |
| `utils/` | Constantes y errores personalizados |
| **Frontend** | |
| `main.jsx` | Punto de entrada React |
| `App.jsx` | Rutas y layout principal |
| `services/api.js` | Llamadas HTTP a la API |
| `hooks/useApi.js` | Hook para manejo de peticiones |
| `context/` | Estado global (notificaciones) |
| `components/` | UI reutilizable |
| `pages/` | Vistas/pantallas principales |
| `utils/constants.js` | Constantes del frontend |

---

## Comandos Útiles

```bash
# Backend
cd backend
npm install          # Instalar dependencias
npm run dev          # Iniciar en modo desarrollo
npm run seed         # Poblar BD con datos de prueba

# Frontend
cd frontend
npm install          # Instalar dependencias
npm run dev          # Iniciar en modo desarrollo
npm run build        # Compilar para producción
```

---

**Autor**: Documentación generada para explicar el Sistema de Gestión de Taller de Motos.
