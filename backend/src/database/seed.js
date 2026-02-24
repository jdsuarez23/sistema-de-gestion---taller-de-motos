import { Client, Bike, WorkOrder, OrderItem, sequelize } from '../models/index.js';
import { testConnection } from '../config/database.js';
import { WORK_ORDER_STATUS, ITEM_TYPES } from '../utils/constants.js';

const seedData = async () => {
  try {
    console.log('🌱 Iniciando seed de datos...\n');

    // Verificar conexión
    const isConnected = await testConnection();
    if (!isConnected) {
      console.error('❌ No se pudo conectar a la base de datos');
      process.exit(1);
    }

    // Sincronizar modelos
    await sequelize.sync({ force: true }); // ⚠️ Esto elimina datos existentes
    console.log('✅ Tablas sincronizadas\n');

    // Crear clientes
    console.log('👤 Creando clientes...');
    const clients = await Client.bulkCreate([
      { name: 'Juan Pérez', phone: '3001234567', email: 'juan.perez@email.com' },
      { name: 'María García', phone: '3009876543', email: 'maria.garcia@email.com' },
      { name: 'Carlos Rodríguez', phone: '3105551234', email: null },
      { name: 'Ana Martínez', phone: '3201112233', email: 'ana.martinez@email.com' },
      { name: 'Pedro Sánchez', phone: '3157778899', email: null }
    ]);
    console.log(`   ✅ ${clients.length} clientes creados\n`);

    // Crear motos
    console.log('🏍️  Creando motos...');
    const bikes = await Bike.bulkCreate([
      { plate: 'ABC123', brand: 'Honda', model: 'CBR 250', cylinder: '250cc', clientId: clients[0].id },
      { plate: 'XYZ789', brand: 'Yamaha', model: 'FZ 150', cylinder: '150cc', clientId: clients[0].id },
      { plate: 'DEF456', brand: 'Suzuki', model: 'Gixxer 155', cylinder: '155cc', clientId: clients[1].id },
      { plate: 'GHI321', brand: 'Kawasaki', model: 'Ninja 400', cylinder: '400cc', clientId: clients[2].id },
      { plate: 'JKL654', brand: 'BMW', model: 'G310R', cylinder: '310cc', clientId: clients[3].id },
      { plate: 'MNO987', brand: 'KTM', model: 'Duke 390', cylinder: '390cc', clientId: clients[4].id }
    ]);
    console.log(`   ✅ ${bikes.length} motos creadas\n`);

    // Crear órdenes de trabajo
    console.log('📋 Creando órdenes de trabajo...');
    const workOrders = await WorkOrder.bulkCreate([
      {
        motoId: bikes[0].id,
        entryDate: new Date('2026-02-20'),
        faultDescription: 'Revisión general de la moto, cambio de aceite y filtros. Cliente reporta ruido extraño en el motor.',
        status: WORK_ORDER_STATUS.EN_PROCESO,
        total: 0
      },
      {
        motoId: bikes[1].id,
        entryDate: new Date('2026-02-22'),
        faultDescription: 'Frenos traseros desgastados, se requiere cambio de pastillas y revisión de disco.',
        status: WORK_ORDER_STATUS.RECIBIDA,
        total: 0
      },
      {
        motoId: bikes[2].id,
        entryDate: new Date('2026-02-18'),
        faultDescription: 'Moto no enciende. Posible problema con la batería o el sistema eléctrico.',
        status: WORK_ORDER_STATUS.LISTA,
        total: 0
      },
      {
        motoId: bikes[3].id,
        entryDate: new Date('2026-02-15'),
        faultDescription: 'Servicio de mantenimiento de los 10.000 km. Incluye cambio de aceite, filtros y revisión general.',
        status: WORK_ORDER_STATUS.ENTREGADA,
        total: 0
      },
      {
        motoId: bikes[4].id,
        entryDate: new Date('2026-02-21'),
        faultDescription: 'Fuga de aceite detectada en el cárter. Requiere diagnóstico completo.',
        status: WORK_ORDER_STATUS.DIAGNOSTICO,
        total: 0
      }
    ]);
    console.log(`   ✅ ${workOrders.length} órdenes creadas\n`);

    // Crear ítems para las órdenes
    console.log('🔧 Creando ítems de órdenes...');
    const items = [
      // Ítems para orden 1 (EN_PROCESO)
      { workOrderId: workOrders[0].id, type: ITEM_TYPES.REPUESTO, description: 'Aceite Motor 10W40 (4L)', count: 1, unitValue: 85000 },
      { workOrderId: workOrders[0].id, type: ITEM_TYPES.REPUESTO, description: 'Filtro de aceite', count: 1, unitValue: 25000 },
      { workOrderId: workOrders[0].id, type: ITEM_TYPES.REPUESTO, description: 'Filtro de aire', count: 1, unitValue: 35000 },
      { workOrderId: workOrders[0].id, type: ITEM_TYPES.MANO_OBRA, description: 'Mano de obra cambio de aceite', count: 1, unitValue: 30000 },
      { workOrderId: workOrders[0].id, type: ITEM_TYPES.MANO_OBRA, description: 'Diagnóstico de ruido en motor', count: 1, unitValue: 50000 },

      // Ítems para orden 2 (RECIBIDA)
      { workOrderId: workOrders[1].id, type: ITEM_TYPES.REPUESTO, description: 'Pastillas de freno trasero', count: 1, unitValue: 45000 },
      { workOrderId: workOrders[1].id, type: ITEM_TYPES.MANO_OBRA, description: 'Instalación pastillas de freno', count: 1, unitValue: 25000 },

      // Ítems para orden 3 (LISTA)
      { workOrderId: workOrders[2].id, type: ITEM_TYPES.REPUESTO, description: 'Batería 12V', count: 1, unitValue: 180000 },
      { workOrderId: workOrders[2].id, type: ITEM_TYPES.MANO_OBRA, description: 'Diagnóstico sistema eléctrico', count: 1, unitValue: 60000 },
      { workOrderId: workOrders[2].id, type: ITEM_TYPES.MANO_OBRA, description: 'Instalación batería', count: 1, unitValue: 20000 },

      // Ítems para orden 4 (ENTREGADA)
      { workOrderId: workOrders[3].id, type: ITEM_TYPES.REPUESTO, description: 'Aceite Motor 10W40 (4L)', count: 1, unitValue: 85000 },
      { workOrderId: workOrders[3].id, type: ITEM_TYPES.REPUESTO, description: 'Filtro de aceite', count: 1, unitValue: 25000 },
      { workOrderId: workOrders[3].id, type: ITEM_TYPES.REPUESTO, description: 'Filtro de aire', count: 1, unitValue: 35000 },
      { workOrderId: workOrders[3].id, type: ITEM_TYPES.REPUESTO, description: 'Bujía NGK', count: 1, unitValue: 18000 },
      { workOrderId: workOrders[3].id, type: ITEM_TYPES.MANO_OBRA, description: 'Mantenimiento 10.000km completo', count: 1, unitValue: 120000 },

      // Ítems para orden 5 (DIAGNOSTICO)
      { workOrderId: workOrders[4].id, type: ITEM_TYPES.MANO_OBRA, description: 'Diagnóstico fuga de aceite', count: 1, unitValue: 80000 }
    ];

    await OrderItem.bulkCreate(items);
    console.log(`   ✅ ${items.length} ítems creados\n`);

    // Actualizar totales de cada orden
    console.log('💰 Actualizando totales...');
    for (const order of workOrders) {
      const orderItems = await OrderItem.findAll({ where: { workOrderId: order.id } });
      const total = orderItems.reduce((sum, item) => sum + (item.count * parseFloat(item.unitValue)), 0);
      await order.update({ total });
    }
    console.log('   ✅ Totales actualizados\n');

    console.log('═'.repeat(50));
    console.log('✅ SEED COMPLETADO EXITOSAMENTE');
    console.log('═'.repeat(50));
    console.log(`
    📊 Resumen:
    - ${clients.length} clientes
    - ${bikes.length} motos
    - ${workOrders.length} órdenes de trabajo
    - ${items.length} ítems de orden
    `);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error en el seed:', error);
    process.exit(1);
  }
};

seedData();
