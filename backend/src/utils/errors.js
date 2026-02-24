// Clase base para errores de aplicación
export class AppError extends Error {
  constructor(message, statusCode = 500, code = 'INTERNAL_ERROR') {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

// Error de validación (400)
export class ValidationError extends AppError {
  constructor(message, errors = []) {
    super(message, 400, 'VALIDATION_ERROR');
    this.errors = errors;
  }
}

// Error de no encontrado (404)
export class NotFoundError extends AppError {
  constructor(resource = 'Resource') {
    super(`${resource} no encontrado`, 404, 'NOT_FOUND');
    this.resource = resource;
  }
}

// Error de conflicto (409)
export class ConflictError extends AppError {
  constructor(message) {
    super(message, 409, 'CONFLICT');
  }
}

// Error de transición de estado inválida (400)
export class InvalidStatusTransitionError extends AppError {
  constructor(currentStatus, newStatus) {
    const message = `Transición de estado inválida: No se puede cambiar de '${currentStatus}' a '${newStatus}'. ` +
      `Revise el flujo de estados permitido: RECIBIDA → DIAGNOSTICO → EN_PROCESO → LISTA → ENTREGADA`;
    super(message, 400, 'INVALID_STATUS_TRANSITION');
    this.currentStatus = currentStatus;
    this.newStatus = newStatus;
  }
}

// Error de regla de negocio (400)
export class BusinessRuleError extends AppError {
  constructor(message) {
    super(message, 400, 'BUSINESS_RULE_VIOLATION');
  }
}
