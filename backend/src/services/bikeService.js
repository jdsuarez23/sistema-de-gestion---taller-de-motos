import { Op } from 'sequelize';
import { Bike, Client, WorkOrder } from '../models/index.js';
import { NotFoundError, ValidationError, ConflictError } from '../utils/errors.js';

class BikeService {
  /**
   * Crear una nueva moto
   */
  async create(data) {
    const { plate, brand, model, cylinder, clientId } = data;

    // Verificar que el cliente existe
    const client = await Client.findByPk(clientId);
    if (!client) {
      throw new NotFoundError('Cliente');
    }

    // Verificar que la placa no exista
    const existingBike = await Bike.findOne({
      where: { plate: plate.toUpperCase().trim() }
    });

    if (existingBike) {
      throw new ConflictError(`Ya existe una moto registrada con la placa ${plate.toUpperCase()}`);
    }

    const bike = await Bike.create({
      plate: plate.trim(),
      brand: brand.trim(),
      model: model.trim(),
      cylinder: cylinder?.trim() || null,
      clientId
    });

    // Retornar con el cliente incluido
    return this.findById(bike.id);
  }

  /**
   * Obtener todas las motos con filtro por placa
   */
  async findAll(plate = '') {
    const whereClause = {};

    if (plate) {
      whereClause.plate = { [Op.like]: `%${plate.toUpperCase()}%` };
    }

    const bikes = await Bike.findAll({
      where: whereClause,
      include: [{
        model: Client,
        as: 'client',
        attributes: ['id', 'name', 'phone', 'email']
      }],
      order: [['plate', 'ASC']]
    });

    return bikes;
  }

  /**
   * Buscar moto por placa exacta
   */
  async findByPlate(plate) {
    const bike = await Bike.findOne({
      where: { plate: plate.toUpperCase().trim() },
      include: [{
        model: Client,
        as: 'client',
        attributes: ['id', 'name', 'phone', 'email']
      }]
    });

    return bike;
  }

  /**
   * Obtener una moto por ID  . el async sirve para manejar operaciones asíncronas como consultas a la base de datos
   */
  async findById(id) {
    const bike = await Bike.findByPk(id, {
      include: [{
        model: Client,
        as: 'client',
        attributes: ['id', 'name', 'phone', 'email']
      }]
    });

    if (!bike) {
      throw new NotFoundError('Moto');
    }

    return bike;
  }

  /**
   * Actualizar una moto
   */
  async update(id, data) {
    const bike = await this.findById(id);

    const { plate, brand, model, cylinder, clientId } = data;

    // Si se está cambiando la placa, verificar que no exista
    if (plate && plate.toUpperCase().trim() !== bike.plate) {
      const existingBike = await Bike.findOne({
        where: { 
          plate: plate.toUpperCase().trim(),
          id: { [Op.ne]: id }
        }
      });

      if (existingBike) {
        throw new ConflictError(`Ya existe una moto registrada con la placa ${plate.toUpperCase()}`);
      }
    }

    // Si se está cambiando el cliente, verificar que exista
    if (clientId && clientId !== bike.clientId) {
      const client = await Client.findByPk(clientId);
      if (!client) {
        throw new NotFoundError('Cliente');
      }
    }

    await bike.update({
      ...(plate && { plate: plate.trim() }),
      ...(brand && { brand: brand.trim() }),
      ...(model && { model: model.trim() }),
      ...(cylinder !== undefined && { cylinder: cylinder?.trim() || null }),
      ...(clientId && { clientId })
    });

    return this.findById(id);
  }

  /**
   * Eliminar una moto (solo si no tiene órdenes de trabajo)
   */
  async delete(id) {
    const bike = await this.findById(id);

    const ordersCount = await WorkOrder.count({ where: { motoId: id } });

    if (ordersCount > 0) {
      throw new ValidationError(
        `No se puede eliminar la moto porque tiene ${ordersCount} orden(es) de trabajo asociada(s)`
      );
    }

    await bike.destroy();
    return { message: 'Moto eliminada exitosamente' };
  }

  /**
   * Obtener o crear moto con cliente
   * Útil para el registro rápido desde el frontend
   */
  async findOrCreateWithClient(bikeData, clientData) {
    // Buscar si la moto ya existe
    let bike = await this.findByPlate(bikeData.plate);
    
    if (bike) {
      return { bike, created: false };
    }

    // Si no existe la moto, necesitamos un cliente
    let client;
    
    if (clientData.id) {
      // Usar cliente existente
      client = await Client.findByPk(clientData.id);
      if (!client) {
        throw new NotFoundError('Cliente');
      }
    } else {
      // Crear nuevo cliente
      client = await Client.create({
        name: clientData.name.trim(),
        phone: clientData.phone.trim(),
        email: clientData.email?.trim() || null
      });
    }

    // Crear la moto
    bike = await Bike.create({
      plate: bikeData.plate.trim(),
      brand: bikeData.brand.trim(),
      model: bikeData.model.trim(),
      cylinder: bikeData.cylinder?.trim() || null,
      clientId: client.id
    });

    return { 
      bike: await this.findById(bike.id), 
      created: true 
    };
  }
}

export default new BikeService();
