import sequelize from '../config/database.js';
import Client from './Client.js';
import Bike from './Bike.js';
import WorkOrder from './WorkOrder.js';
import OrderItem from './OrderItem.js';

// ============================================
// DEFINICIÓN DE RELACIONES
// ============================================

// Cliente tiene muchas Motos
Client.hasMany(Bike, {
  foreignKey: 'clientId',
  as: 'bikes',
  onDelete: 'RESTRICT',
  onUpdate: 'CASCADE'
});

Bike.belongsTo(Client, {
  foreignKey: 'clientId',
  as: 'client'
});

// Moto tiene muchas Órdenes de Trabajo
Bike.hasMany(WorkOrder, {
  foreignKey: 'motoId',
  as: 'workOrders',
  onDelete: 'RESTRICT',
  onUpdate: 'CASCADE'
});

WorkOrder.belongsTo(Bike, {
  foreignKey: 'motoId',
  as: 'bike'
});

// Orden de Trabajo tiene muchos Ítems
WorkOrder.hasMany(OrderItem, {
  foreignKey: 'workOrderId',
  as: 'items',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE'
});

OrderItem.belongsTo(WorkOrder, {
  foreignKey: 'workOrderId',
  as: 'workOrder'
});

// ============================================
// SINCRONIZACIÓN DE BASE DE DATOS
// ============================================

const syncDatabase = async (options = {}) => {
  try {
    await sequelize.sync(options);
    console.log('✅ Database synchronized successfully');
    return true;
  } catch (error) {
    console.error('❌ Error synchronizing database:', error.message);
    throw error;
  }
};

export {
  sequelize,
  Client,
  Bike,
  WorkOrder,
  OrderItem,
  syncDatabase
};
