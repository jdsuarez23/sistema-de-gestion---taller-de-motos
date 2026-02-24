import { bikeService } from '../services/index.js';
import { asyncHandler } from '../middlewares/errorHandler.js';

/**
 * @desc    Crear nueva moto
 * @route   POST /api/bikes
 */
export const createBike = asyncHandler(async (req, res) => {
  const bike = await bikeService.create(req.body);
  
  res.status(201).json({
    success: true,
    message: 'Moto registrada exitosamente',
    data: bike
  });
});

/**
 * @desc    Obtener todas las motos (con filtro por placa)
 * @route   GET /api/bikes?plate=
 */
export const getBikes = asyncHandler(async (req, res) => {
  const { plate } = req.query;
  const bikes = await bikeService.findAll(plate);
  
  res.json({
    success: true,
    data: bikes,
    count: bikes.length
  });
});

/**
 * @desc    Obtener moto por ID
 * @route   GET /api/bikes/:id
 */
export const getBikeById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const bike = await bikeService.findById(id);
  
  res.json({
    success: true,
    data: bike
  });
});

/**
 * @desc    Buscar moto por placa exacta
 * @route   GET /api/bikes/plate/:plate
 */
export const getBikeByPlate = asyncHandler(async (req, res) => {
  const { plate } = req.params;
  const bike = await bikeService.findByPlate(plate);
  
  res.json({
    success: true,
    data: bike,
    found: !!bike
  });
});

/**
 * @desc    Actualizar moto
 * @route   PUT /api/bikes/:id
 */
export const updateBike = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const bike = await bikeService.update(id, req.body);
  
  res.json({
    success: true,
    message: 'Moto actualizada exitosamente',
    data: bike
  });
});

/**
 * @desc    Eliminar moto
 * @route   DELETE /api/bikes/:id
 */
export const deleteBike = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const result = await bikeService.delete(id);
  
  res.json({
    success: true,
    message: result.message
  });
});

/**
 * @desc    Buscar o crear moto con cliente (registro rápido)
 * @route   POST /api/bikes/find-or-create
 */
export const findOrCreateBike = asyncHandler(async (req, res) => {
  const { bike: bikeData, client: clientData } = req.body;
  const result = await bikeService.findOrCreateWithClient(bikeData, clientData);
  
  res.status(result.created ? 201 : 200).json({
    success: true,
    message: result.created 
      ? 'Moto y cliente registrados exitosamente' 
      : 'Moto encontrada',
    data: result.bike,
    created: result.created
  });
});
