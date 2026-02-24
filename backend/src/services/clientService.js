import { Op } from 'sequelize';
import { Client, Bike } from '../models/index.js';
import { NotFoundError, ValidationError } from '../utils/errors.js';

class ClientService {
  /**
   * Crear un nuevo cliente
   */
  async create(data) {
    const { name, phone, email } = data;

    const client = await Client.create({
      name: name.trim(),
      phone: phone.trim(),
      email: email?.trim() || null
    });

    return client;
  }

  /**
   * Obtener todos los clientes con búsqueda opcional
   */
  async findAll(search = '') {
    const whereClause = {};

    if (search) {
      whereClause[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { phone: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } }
      ];
    }

    const clients = await Client.findAll({
      where: whereClause,
      include: [{
        model: Bike,
        as: 'bikes',
        attributes: ['id', 'plate', 'brand', 'model']
      }],
      order: [['name', 'ASC']]
    });

    return clients;
  }

  /**
   * Obtener un cliente por ID
   */
  async findById(id) {
    const client = await Client.findByPk(id, {
      include: [{
        model: Bike,
        as: 'bikes',
        attributes: ['id', 'plate', 'brand', 'model', 'cylinder']
      }]
    });

    if (!client) {
      throw new NotFoundError('Cliente');
    }

    return client;
  }

  /**
   * Actualizar un cliente
   */
  async update(id, data) {
    const client = await this.findById(id);

    const { name, phone, email } = data;

    await client.update({
      ...(name && { name: name.trim() }),
      ...(phone && { phone: phone.trim() }),
      ...(email !== undefined && { email: email?.trim() || null })
    });

    return client;
  }

  /**
   * Eliminar un cliente (solo si no tiene motos asociadas)
   */
  async delete(id) {
    const client = await this.findById(id);

    const bikesCount = await Bike.count({ where: { clientId: id } });

    if (bikesCount > 0) {
      throw new ValidationError(
        `No se puede eliminar el cliente porque tiene ${bikesCount} moto(s) registrada(s)`
      );
    }

    await client.destroy();
    return { message: 'Cliente eliminado exitosamente' };
  }
}

export default new ClientService();
