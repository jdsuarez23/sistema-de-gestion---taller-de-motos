import express from 'express';
import cors from 'cors';
import config from './config/index.js';
import { testConnection } from './config/database.js';
import { syncDatabase } from './models/index.js';
import routes from './routes/index.js';
import { errorHandler, notFoundHandler } from './middlewares/errorHandler.js';

const app = express();

// ============================================
// MIDDLEWARES GLOBALES
// ============================================

// CORS  . se usa para permitir solicitudes desde el frontend (React) que corre en otro puerto
app.use(cors({
  origin: config.cors.origin,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Request logging (solo en desarrollo)
if (config.nodeEnv === 'development') {
  app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.originalUrl}`);
    next();
  });
}

// ============================================
// RUTAS
// ============================================

app.use('/api', routes);

// Ruta raíz
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'API Taller de Motos v1.0',
    documentation: '/api/health',
    endpoints: {
      clients: '/api/clients',
      bikes: '/api/bikes',
      workOrders: '/api/work-orders'
    }
  });
});

// ============================================
// MANEJO DE ERRORES
// ============================================

app.use(notFoundHandler);
app.use(errorHandler);

// ============================================
// INICIAR SERVIDOR
// ============================================

const startServer = async () => {
  try {
    // Probar conexión a la base de datos
    const isConnected = await testConnection();
    
    if (!isConnected) {
      console.error('❌ No se pudo conectar a la base de datos. Verifique la configuración.');
      process.exit(1);
    }

    // Sincronizar modelos (alter: true modifica tablas existentes sin perder datos)
    await syncDatabase({ alter: true });

    // Iniciar servidor HTTP
    app.listen(config.port, () => {
      console.log(`
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║   🏍️  API Taller de Motos iniciada correctamente         ║
║                                                           ║
║   🌐 URL: http://localhost:${config.port}                       ║
║   📚 Health: http://localhost:${config.port}/api/health          ║
║   🔧 Entorno: ${config.nodeEnv}                            ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
      `);
    });

  } catch (error) {
    console.error('❌ Error al iniciar el servidor:', error);
    process.exit(1);
  }
};

// Manejo de errores no capturados
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  process.exit(1);
});

startServer();
