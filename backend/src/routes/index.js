import { Router } from 'express';
import clientRoutes from './clientRoutes.js';
import bikeRoutes from './bikeRoutes.js';
import workOrderRoutes from './workOrderRoutes.js';

const router = Router();

// Health check
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'API Taller de Motos funcionando correctamente',
    timestamp: new Date().toISOString()
  });
});

// Rutas de la API
router.use('/clients', clientRoutes);
router.use('/bikes', bikeRoutes);
router.use('/work-orders', workOrderRoutes);

export default router;
