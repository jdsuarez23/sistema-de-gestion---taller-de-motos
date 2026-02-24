import { Router } from 'express';
import * as workOrderController from '../controllers/workOrderController.js';
import {
  createWorkOrderValidation,
  updateStatusValidation,
  workOrderQueryValidation,
  createItemValidation,
  deleteItemValidation,
  idParamValidation
} from '../middlewares/validators.js';

const router = Router();

// Catálogos y estadísticas (antes de rutas con :id)
router.get('/catalogs', workOrderController.getCatalogs);
router.get('/stats', workOrderController.getWorkOrderStats);

// CRUD Órdenes
router.route('/')
  .post(createWorkOrderValidation, workOrderController.createWorkOrder)
  .get(workOrderQueryValidation, workOrderController.getWorkOrders);

router.route('/:id')
  .get(idParamValidation, workOrderController.getWorkOrderById);

// Cambio de estado
router.patch('/:id/status', updateStatusValidation, workOrderController.updateWorkOrderStatus);

// Ítems de la orden
router.post('/:id/items', createItemValidation, workOrderController.addWorkOrderItem);
router.delete('/items/:itemId', deleteItemValidation, workOrderController.removeWorkOrderItem);
router.put('/items/:itemId', workOrderController.updateWorkOrderItem);

export default router;
