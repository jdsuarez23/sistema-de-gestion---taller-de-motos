// Constantes de estados (deben coincidir con backend)
export const WORK_ORDER_STATUS = {
  RECIBIDA: 'RECIBIDA',
  DIAGNOSTICO: 'DIAGNOSTICO',
  EN_PROCESO: 'EN_PROCESO',
  LISTA: 'LISTA',
  ENTREGADA: 'ENTREGADA',
  CANCELADA: 'CANCELADA'
};

export const STATUS_LABELS = {
  [WORK_ORDER_STATUS.RECIBIDA]: 'Recibida',
  [WORK_ORDER_STATUS.DIAGNOSTICO]: 'En Diagnóstico',
  [WORK_ORDER_STATUS.EN_PROCESO]: 'En Proceso',
  [WORK_ORDER_STATUS.LISTA]: 'Lista para Entrega',
  [WORK_ORDER_STATUS.ENTREGADA]: 'Entregada',
  [WORK_ORDER_STATUS.CANCELADA]: 'Cancelada'
};

export const ITEM_TYPES = {
  MANO_OBRA: 'MANO_OBRA',
  REPUESTO: 'REPUESTO'
};

export const ITEM_TYPE_LABELS = {
  [ITEM_TYPES.MANO_OBRA]: 'Mano de Obra',
  [ITEM_TYPES.REPUESTO]: 'Repuesto'
};
