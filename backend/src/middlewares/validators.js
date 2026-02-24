import { body, param, query, validationResult } from 'express-validator';
import { WORK_ORDER_STATUS, ITEM_TYPES } from '../utils/constants.js';

/**
 * Middleware para procesar resultado de validaciones
 */
export const validate = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      code: 'VALIDATION_ERROR',
      message: 'Error de validación',
      errors: errors.array().map(err => ({
        field: err.path,
        message: err.msg
      }))
    });
  }
  
  next();
};

// ==========================================
// VALIDACIONES PARA CLIENTES
// ==========================================

export const createClientValidation = [
  body('name')
    .trim()
    .notEmpty().withMessage('El nombre es requerido')
    .isLength({ min: 2, max: 100 }).withMessage('El nombre debe tener entre 2 y 100 caracteres'),
  body('phone')
    .trim()
    .notEmpty().withMessage('El teléfono es requerido')
    .matches(/^[0-9+\-\s()]+$/).withMessage('El formato del teléfono no es válido'),
  body('email')
    .optional({ nullable: true, checkFalsy: true })
    .trim()
    .isEmail().withMessage('El formato del email no es válido'),
  validate
];

// ==========================================
// VALIDACIONES PARA MOTOS
// ==========================================

export const createBikeValidation = [
  body('plate')
    .trim()
    .notEmpty().withMessage('La placa es requerida')
    .isLength({ min: 4, max: 10 }).withMessage('La placa debe tener entre 4 y 10 caracteres'),
  body('brand')
    .trim()
    .notEmpty().withMessage('La marca es requerida')
    .isLength({ max: 50 }).withMessage('La marca no puede exceder 50 caracteres'),
  body('model')
    .trim()
    .notEmpty().withMessage('El modelo es requerido')
    .isLength({ max: 50 }).withMessage('El modelo no puede exceder 50 caracteres'),
  body('cylinder')
    .optional({ nullable: true, checkFalsy: true })
    .trim()
    .isLength({ max: 10 }).withMessage('El cilindraje no puede exceder 10 caracteres'),
  body('clientId')
    .notEmpty().withMessage('El cliente es requerido')
    .isInt({ min: 1 }).withMessage('El ID del cliente debe ser un número válido'),
  validate
];

// ==========================================
// VALIDACIONES PARA ÓRDENES DE TRABAJO
// ==========================================

export const createWorkOrderValidation = [
  body('motoId')
    .notEmpty().withMessage('La moto es requerida')
    .isInt({ min: 1 }).withMessage('El ID de la moto debe ser un número válido'),
  body('faultDescription')
    .trim()
    .notEmpty().withMessage('La descripción de la falla es requerida')
    .isLength({ min: 10, max: 2000 }).withMessage('La descripción debe tener entre 10 y 2000 caracteres'),
  body('entryDate')
    .optional()
    .isISO8601().withMessage('La fecha de entrada debe ser válida'),
  validate
];

export const updateStatusValidation = [
  param('id')
    .isInt({ min: 1 }).withMessage('ID de orden inválido'),
  body('status')
    .trim()
    .notEmpty().withMessage('El estado es requerido')
    .isIn(Object.values(WORK_ORDER_STATUS))
    .withMessage(`Estado inválido. Estados válidos: ${Object.values(WORK_ORDER_STATUS).join(', ')}`),
  validate
];

export const workOrderQueryValidation = [
  query('status')
    .optional({ checkFalsy: true })
    .isIn(Object.values(WORK_ORDER_STATUS))
    .withMessage(`Estado inválido. Estados válidos: ${Object.values(WORK_ORDER_STATUS).join(', ')}`),
  query('plate')
    .optional({ checkFalsy: true })
    .trim(),
  query('page')
    .optional({ checkFalsy: true })
    .isInt({ min: 1 }).withMessage('La página debe ser un número mayor a 0'),
  query('pageSize')
    .optional({ checkFalsy: true })
    .isInt({ min: 1, max: 100 }).withMessage('El tamaño de página debe estar entre 1 y 100'),
  validate
];

// ==========================================
// VALIDACIONES PARA ÍTEMS
// ==========================================

export const createItemValidation = [
  param('id')
    .isInt({ min: 1 }).withMessage('ID de orden inválido'),
  body('type')
    .trim()
    .notEmpty().withMessage('El tipo de ítem es requerido')
    .isIn(Object.values(ITEM_TYPES))
    .withMessage('El tipo debe ser MANO_OBRA o REPUESTO'),
  body('description')
    .trim()
    .notEmpty().withMessage('La descripción es requerida')
    .isLength({ min: 3, max: 255 }).withMessage('La descripción debe tener entre 3 y 255 caracteres'),
  body('count')
    .notEmpty().withMessage('La cantidad es requerida')
    .isInt({ min: 1 }).withMessage('La cantidad debe ser mayor a 0'),
  body('unitValue')
    .notEmpty().withMessage('El valor unitario es requerido')
    .isFloat({ min: 0 }).withMessage('El valor unitario no puede ser negativo'),
  validate
];

export const deleteItemValidation = [
  param('itemId')
    .isInt({ min: 1 }).withMessage('ID de ítem inválido'),
  validate
];

// ==========================================
// VALIDACIONES COMUNES
// ==========================================

export const idParamValidation = [
  param('id')
    .isInt({ min: 1 }).withMessage('ID inválido'),
  validate
];
