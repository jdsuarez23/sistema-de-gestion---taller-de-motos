import { clientService } from '../services/index.js';
import { asyncHandler } from '../middlewares/errorHandler.js';

/**
 * @desc    Crear nuevo cliente
 * @route   POST /api/clients
 */
export const createClient = asyncHandler(async (req, res) => {
  const client = await clientService.create(req.body);
  
  res.status(201).json({
    success: true,
    message: 'Cliente creado exitosamente',
    data: client
  });
});

/**
 * @desc    Obtener todos los clientes (con búsqueda opcional)
 * @route   GET /api/clients?search=
 */
export const getClients = asyncHandler(async (req, res) => {
  const { search } = req.query;
  const clients = await clientService.findAll(search);
  
  res.json({
    success: true,
    data: clients,
    count: clients.length
  });
});

/**
 * @desc    Obtener cliente por ID
 * @route   GET /api/clients/:id
 */
export const getClientById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const client = await clientService.findById(id);
  
  res.json({
    success: true,
    data: client
  });
});

/**
 * @desc    Actualizar cliente
 * @route   PUT /api/clients/:id
 */
export const updateClient = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const client = await clientService.update(id, req.body);
  
  res.json({
    success: true,
    message: 'Cliente actualizado exitosamente',
    data: client
  });
});

/**
 * @desc    Eliminar cliente
 * @route   DELETE /api/clients/:id
 */
export const deleteClient = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const result = await clientService.delete(id);
  
  res.json({
    success: true,
    message: result.message
  });
});
