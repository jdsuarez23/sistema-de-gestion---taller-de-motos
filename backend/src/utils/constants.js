// Estados de la orden de trabajo
export const WORK_ORDER_STATUS = {
  RECIBIDA: 'RECIBIDA',
  DIAGNOSTICO: 'DIAGNOSTICO',
  EN_PROCESO: 'EN_PROCESO',
  LISTA: 'LISTA',
  ENTREGADA: 'ENTREGADA',
  CANCELADA: 'CANCELADA'
};

// Tipos de ítems de orden
export const ITEM_TYPES = {
  MANO_OBRA: 'MANO_OBRA',
  REPUESTO: 'REPUESTO'
};

// Flujo de estados válidos (direccionado)
// RECIBIDA → DIAGNOSTICO → EN_PROCESO → LISTA → ENTREGADA
export const VALID_STATUS_TRANSITIONS = {
  [WORK_ORDER_STATUS.RECIBIDA]: [
    WORK_ORDER_STATUS.DIAGNOSTICO,
    WORK_ORDER_STATUS.CANCELADA
  ],
  [WORK_ORDER_STATUS.DIAGNOSTICO]: [
    WORK_ORDER_STATUS.EN_PROCESO,
    WORK_ORDER_STATUS.CANCELADA
  ],
  [WORK_ORDER_STATUS.EN_PROCESO]: [
    WORK_ORDER_STATUS.LISTA,
    WORK_ORDER_STATUS.CANCELADA
  ],
  [WORK_ORDER_STATUS.LISTA]: [
    WORK_ORDER_STATUS.ENTREGADA,
    WORK_ORDER_STATUS.CANCELADA
  ],
  [WORK_ORDER_STATUS.ENTREGADA]: [],
  [WORK_ORDER_STATUS.CANCELADA]: []
};

// Nombres legibles de estados
export const STATUS_LABELS = {
  [WORK_ORDER_STATUS.RECIBIDA]: 'Recibida',
  [WORK_ORDER_STATUS.DIAGNOSTICO]: 'En Diagnóstico',
  [WORK_ORDER_STATUS.EN_PROCESO]: 'En Proceso',
  [WORK_ORDER_STATUS.LISTA]: 'Lista para Entrega',
  [WORK_ORDER_STATUS.ENTREGADA]: 'Entregada',
  [WORK_ORDER_STATUS.CANCELADA]: 'Cancelada'
};

// Función para validar transición de estado
export const isValidStatusTransition = (currentStatus, newStatus) => {
  const validTransitions = VALID_STATUS_TRANSITIONS[currentStatus];
  return validTransitions && validTransitions.includes(newStatus);
};

// Obtener siguiente estado válido (flujo principal)
export const getNextValidStatus = (currentStatus) => {
  const transitions = VALID_STATUS_TRANSITIONS[currentStatus];
  if (!transitions || transitions.length === 0) return null;
  // El primer elemento (no CANCELADA) es el siguiente en el flujo principal
  return transitions.find(s => s !== WORK_ORDER_STATUS.CANCELADA) || null;
};
