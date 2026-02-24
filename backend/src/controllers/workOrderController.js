import { workOrderService } from '../services/index.js';
import { asyncHandler } from '../middlewares/errorHandler.js';
import { WORK_ORDER_STATUS, STATUS_LABELS, ITEM_TYPES } from '../utils/constants.js';

/**
 * @desc    Crear nueva orden de trabajo
 * @route   POST /api/work-orders
 */
export const createWorkOrder = asyncHandler(async (req, res) => {
  const workOrder = await workOrderService.create(req.body);
  
  res.status(201).json({
    success: true,
    message: 'Orden de trabajo creada exitosamente',
    data: workOrder
  });
});

/**
 * @desc    Obtener todas las órdenes de trabajo con filtros y paginación
 * @route   GET /api/work-orders?status=&plate=&page=&pageSize=
 */
export const getWorkOrders = asyncHandler(async (req, res) => {
  const { status, plate, page, pageSize } = req.query;
  const result = await workOrderService.findAll({ status, plate, page, pageSize });
  
  res.json({
    success: true,
    ...result
  });
});

/**
 * @desc    Obtener orden de trabajo por ID con detalles completos
 * @route   GET /api/work-orders/:id
 */
export const getWorkOrderById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const workOrder = await workOrderService.findById(id);
  
  // Incluir transiciones válidas para el frontend
  const validTransitions = workOrderService.getValidTransitions(workOrder.status);
  
  res.json({
    success: true,
    data: workOrder,
    validTransitions,
    statusLabels: STATUS_LABELS
  });
});

/**
 * @desc    Cambiar estado de la orden de trabajo
 * @route   PATCH /api/work-orders/:id/status
 */
export const updateWorkOrderStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  
  const workOrder = await workOrderService.updateStatus(id, status);
  const validTransitions = workOrderService.getValidTransitions(workOrder.status);
  
  res.json({
    success: true,
    message: `Estado actualizado a: ${STATUS_LABELS[status] || status}`,
    data: workOrder,
    validTransitions
  });
});

/**
 * @desc    Agregar ítem a la orden de trabajo
 * @route   POST /api/work-orders/:id/items
 */
export const addWorkOrderItem = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const workOrder = await workOrderService.addItem(id, req.body);
  
  res.status(201).json({
    success: true,
    message: 'Ítem agregado exitosamente',
    data: workOrder
  });
});

/**
 * @desc    Eliminar ítem de la orden de trabajo
 * @route   DELETE /api/work-orders/items/:itemId
 */
export const removeWorkOrderItem = asyncHandler(async (req, res) => {
  const { itemId } = req.params;
  const workOrder = await workOrderService.removeItem(itemId);
  
  res.json({
    success: true,
    message: 'Ítem eliminado exitosamente',
    data: workOrder
  });
});

/**
 * @desc    Actualizar ítem de la orden de trabajo
 * @route   PUT /api/work-orders/items/:itemId
 */
export const updateWorkOrderItem = asyncHandler(async (req, res) => {
  const { itemId } = req.params;
  const workOrder = await workOrderService.updateItem(itemId, req.body);
  
  res.json({
    success: true,
    message: 'Ítem actualizado exitosamente',
    data: workOrder
  });
});

/**
 * @desc    Obtener estadísticas de órdenes
 * @route   GET /api/work-orders/stats
 */
export const getWorkOrderStats = asyncHandler(async (req, res) => {
  const stats = await workOrderService.getStats();
  
  res.json({
    success: true,
    data: stats
  });
});

/**
 * @desc    Obtener catálogos (estados, tipos de ítem)
 * @route   GET /api/work-orders/catalogs
 */
export const getCatalogs = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: {
      statuses: Object.entries(STATUS_LABELS).map(([value, label]) => ({
        value,
        label
      })),
      itemTypes: Object.values(ITEM_TYPES).map(type => ({
        value: type,
        label: type === 'MANO_OBRA' ? 'Mano de Obra' : 'Repuesto'
      }))
    }
  });
});
