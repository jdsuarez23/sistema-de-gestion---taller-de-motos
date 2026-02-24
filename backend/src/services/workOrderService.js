import { Op } from 'sequelize';
import { sequelize, WorkOrder, Bike, Client, OrderItem } from '../models/index.js';
import { 
  NotFoundError, 
  ValidationError, 
  InvalidStatusTransitionError,
  BusinessRuleError 
} from '../utils/errors.js';
import { 
  WORK_ORDER_STATUS, 
  isValidStatusTransition,
  VALID_STATUS_TRANSITIONS 
} from '../utils/constants.js';

class WorkOrderService {
  /**
   * Crear una nueva orden de trabajo
   */
  async create(data) {
    const { motoId, faultDescription, entryDate } = data;

    // Verificar que la moto existe
    const bike = await Bike.findByPk(motoId);
    if (!bike) {
      throw new NotFoundError('Moto');
    }

    const workOrder = await WorkOrder.create({
      motoId,
      faultDescription: faultDescription.trim(),
      entryDate: entryDate || new Date(),
      status: WORK_ORDER_STATUS.RECIBIDA,
      total: 0
    });

    return this.findById(workOrder.id);
  }

  /**
   * Obtener órdenes de trabajo con filtros y paginación
   */
  async findAll(filters = {}) {
    const { status, plate, page = 1, pageSize = 10 } = filters;
    
    const whereClause = {};
    const bikeWhereClause = {};

    // Filtro por estado
    if (status) {
      if (!Object.values(WORK_ORDER_STATUS).includes(status)) {
        throw new ValidationError(`Estado inválido: ${status}`);
      }
      whereClause.status = status;
    }

    // Filtro por placa
    if (plate) {
      bikeWhereClause.plate = { [Op.like]: `%${plate.toUpperCase()}%` };
    }

    // Calcular offset
    const offset = (page - 1) * pageSize;

    // Obtener total y resultados
    const { count, rows } = await WorkOrder.findAndCountAll({
      where: whereClause,
      include: [{
        model: Bike,
        as: 'bike',
        where: Object.keys(bikeWhereClause).length > 0 ? bikeWhereClause : undefined,
        required: true,
        include: [{
          model: Client,
          as: 'client',
          attributes: ['id', 'name', 'phone', 'email']
        }]
      }],
      order: [['entryDate', 'DESC']],
      limit: parseInt(pageSize),
      offset: parseInt(offset),
      distinct: true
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
  }

  /**
   * Obtener una orden de trabajo por ID con todos los detalles
   */
  async findById(id) {
    const workOrder = await WorkOrder.findByPk(id, {
      include: [
        {
          model: Bike,
          as: 'bike',
          include: [{
            model: Client,
            as: 'client',
            attributes: ['id', 'name', 'phone', 'email']
          }]
        },
        {
          model: OrderItem,
          as: 'items',
          order: [['createdAt', 'ASC']]
        }
      ]
    });

    if (!workOrder) {
      throw new NotFoundError('Orden de trabajo');
    }

    return workOrder;
  }

  /**
   * Cambiar estado de la orden de trabajo
   * Implementa la lógica de flujo de estados
   */
  async updateStatus(id, newStatus) {
    const workOrder = await this.findById(id);
    const currentStatus = workOrder.status;

    // Validar que el nuevo estado es válido
    if (!Object.values(WORK_ORDER_STATUS).includes(newStatus)) {
      throw new ValidationError(`Estado inválido: ${newStatus}`);
    }

    // Validar transición de estado
    if (!isValidStatusTransition(currentStatus, newStatus)) {
      throw new InvalidStatusTransitionError(currentStatus, newStatus);
    }

    // Actualizar el estado
    await workOrder.update({ status: newStatus });

    return this.findById(id);
  }

  /**
   * Obtener transiciones válidas para un estado dado
   */
  getValidTransitions(currentStatus) {
    return VALID_STATUS_TRANSITIONS[currentStatus] || [];
  }

  /**
   * Agregar ítem a la orden de trabajo
   * Recalcula el total con transacción
   */
  async addItem(workOrderId, itemData) {
    const { type, description, count, unitValue } = itemData;

    // Verificar que la orden existe y no está entregada
    const workOrder = await this.findById(workOrderId);
    
    if (workOrder.status === WORK_ORDER_STATUS.ENTREGADA) {
      throw new BusinessRuleError('No se pueden agregar ítems a una orden entregada');
    }

    if (workOrder.status === WORK_ORDER_STATUS.CANCELADA) {
      throw new BusinessRuleError('No se pueden agregar ítems a una orden cancelada');
    }

    // Usar transacción para asegurar consistencia
    const result = await sequelize.transaction(async (t) => {
      // Crear el ítem
      const item = await OrderItem.create({
        workOrderId,
        type,
        description: description.trim(),
        count: parseInt(count),
        unitValue: parseFloat(unitValue)
      }, { transaction: t });

      // Recalcular total
      const newTotal = await this.calculateTotal(workOrderId, t);
      
      // Actualizar el total de la orden
      await workOrder.update({ total: newTotal }, { transaction: t });

      return item;
    });

    return this.findById(workOrderId);
  }

  /**
   * Eliminar ítem de la orden de trabajo
   * Recalcula el total con transacción
   */
  async removeItem(itemId) {
    const item = await OrderItem.findByPk(itemId);
    
    if (!item) {
      throw new NotFoundError('Ítem');
    }

    const workOrder = await this.findById(item.workOrderId);

    if (workOrder.status === WORK_ORDER_STATUS.ENTREGADA) {
      throw new BusinessRuleError('No se pueden eliminar ítems de una orden entregada');
    }

    if (workOrder.status === WORK_ORDER_STATUS.CANCELADA) {
      throw new BusinessRuleError('No se pueden eliminar ítems de una orden cancelada');
    }

    // Usar transacción
    await sequelize.transaction(async (t) => {
      // Eliminar el ítem
      await item.destroy({ transaction: t });

      // Recalcular total
      const newTotal = await this.calculateTotal(workOrder.id, t);
      
      // Actualizar el total de la orden
      await workOrder.update({ total: newTotal }, { transaction: t });
    });

    return this.findById(workOrder.id);
  }

  /**
   * Calcular el total de una orden basado en sus ítems
   */
  async calculateTotal(workOrderId, transaction = null) {
    const items = await OrderItem.findAll({
      where: { workOrderId },
      transaction
    });

    const total = items.reduce((sum, item) => {
      return sum + (item.count * parseFloat(item.unitValue));
    }, 0);

    return Math.round(total * 100) / 100; // Redondear a 2 decimales
  }

  /**
   * Actualizar un ítem existente
   */
  async updateItem(itemId, itemData) {
    const item = await OrderItem.findByPk(itemId);
    
    if (!item) {
      throw new NotFoundError('Ítem');
    }

    const workOrder = await this.findById(item.workOrderId);

    if (workOrder.status === WORK_ORDER_STATUS.ENTREGADA) {
      throw new BusinessRuleError('No se pueden modificar ítems de una orden entregada');
    }

    if (workOrder.status === WORK_ORDER_STATUS.CANCELADA) {
      throw new BusinessRuleError('No se pueden modificar ítems de una orden cancelada');
    }

    const { type, description, count, unitValue } = itemData;

    // Usar transacción
    await sequelize.transaction(async (t) => {
      // Actualizar el ítem
      await item.update({
        ...(type && { type }),
        ...(description && { description: description.trim() }),
        ...(count !== undefined && { count: parseInt(count) }),
        ...(unitValue !== undefined && { unitValue: parseFloat(unitValue) })
      }, { transaction: t });

      // Recalcular total
      const newTotal = await this.calculateTotal(workOrder.id, t);
      
      // Actualizar el total de la orden
      await workOrder.update({ total: newTotal }, { transaction: t });
    });

    return this.findById(workOrder.id);
  }

  /**
   * Obtener estadísticas de órdenes
   */
  async getStats() {
    const stats = await WorkOrder.findAll({
      attributes: [
        'status',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
        [sequelize.fn('SUM', sequelize.col('total')), 'totalAmount']
      ],
      group: ['status']
    });

    return stats;
  }
}

export default new WorkOrderService();
