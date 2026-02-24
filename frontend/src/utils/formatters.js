/**
 * Formatear número como moneda colombiana
 */
export const formatCurrency = (value) => {
  const number = parseFloat(value) || 0;
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(number);
};

/**
 * Formatear fecha
 */
export const formatDate = (date, options = {}) => {
  if (!date) return '-';
  
  const defaultOptions = {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    ...options
  };

  return new Date(date).toLocaleDateString('es-CO', defaultOptions);
};

/**
 * Formatear fecha con hora
 */
export const formatDateTime = (date) => {
  if (!date) return '-';
  
  return new Date(date).toLocaleDateString('es-CO', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

/**
 * Formatear placa (siempre mayúsculas)
 */
export const formatPlate = (plate) => {
  return plate ? plate.toUpperCase().trim() : '';
};

/**
 * Formatear teléfono
 */
export const formatPhone = (phone) => {
  if (!phone) return '-';
  // Formato simple: XXX XXX XXXX
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length === 10) {
    return `${cleaned.slice(0, 3)} ${cleaned.slice(3, 6)} ${cleaned.slice(6)}`;
  }
  return phone;
};

/**
 * Truncar texto
 */
export const truncateText = (text, maxLength = 50) => {
  if (!text || text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

/**
 * Calcular subtotal de un ítem
 */
export const calculateSubtotal = (count, unitValue) => {
  return (parseInt(count) || 0) * (parseFloat(unitValue) || 0);
};

/**
 * Calcular total de una lista de ítems
 */
export const calculateTotal = (items) => {
  if (!items || !Array.isArray(items)) return 0;
  return items.reduce((sum, item) => {
    return sum + calculateSubtotal(item.count, item.unitValue);
  }, 0);
};
