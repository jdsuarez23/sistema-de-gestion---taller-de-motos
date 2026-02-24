import { AppError } from '../utils/errors.js';
import config from '../config/index.js';

/**
 * Middleware global de manejo de errores
 */
export const errorHandler = (err, req, res, next) => {
  // Log del error
  console.error('Error:', {
    message: err.message,
    code: err.code,
    stack: config.nodeEnv === 'development' ? err.stack : undefined
  });

  // Errores de Sequelize - Validación
  if (err.name === 'SequelizeValidationError') {
    const errors = err.errors.map(e => ({
      field: e.path,
      message: e.message
    }));
    
    return res.status(400).json({
      success: false,
      code: 'VALIDATION_ERROR',
      message: 'Error de validación',
      errors
    });
  }

  // Errores de Sequelize - Unique constraint
  if (err.name === 'SequelizeUniqueConstraintError') {
    const field = err.errors[0]?.path || 'campo';
    return res.status(409).json({
      success: false,
      code: 'DUPLICATE_ERROR',
      message: `Ya existe un registro con este ${field}`,
      field
    });
  }

  // Errores de Sequelize - Foreign key
  if (err.name === 'SequelizeForeignKeyConstraintError') {
    return res.status(400).json({
      success: false,
      code: 'FOREIGN_KEY_ERROR',
      message: 'Referencia a un registro que no existe o no se puede eliminar por dependencias'
    });
  }

  // Errores de aplicación conocidos
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      code: err.code,
      message: err.message,
      ...(err.errors && { errors: err.errors }),
      ...(err.currentStatus && { currentStatus: err.currentStatus }),
      ...(err.newStatus && { newStatus: err.newStatus })
    });
  }

  // Error de JSON mal formado
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      code: 'INVALID_JSON',
      message: 'El cuerpo de la petición no es un JSON válido'
    });
  }

  // Error desconocido
  const statusCode = err.statusCode || 500;
  const message = config.nodeEnv === 'production' 
    ? 'Ha ocurrido un error interno' 
    : err.message;

  res.status(statusCode).json({
    success: false,
    code: 'INTERNAL_ERROR',
    message,
    ...(config.nodeEnv === 'development' && { stack: err.stack })
  });
};

/**
 * Middleware para rutas no encontradas
 */
export const notFoundHandler = (req, res) => {
  res.status(404).json({
    success: false,
    code: 'NOT_FOUND',
    message: `Ruta no encontrada: ${req.method} ${req.originalUrl}`
  });
};

/**
 * Wrapper para manejar errores async en controladores
 */
export const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
