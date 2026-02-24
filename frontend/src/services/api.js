import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 30000
});

// Interceptor para manejar respuestas
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const errorMessage = error.response?.data?.message || 
                        error.message || 
                        'Error de conexión';
    
    // Crear un error con más información
    const enhancedError = new Error(errorMessage);
    enhancedError.response = error.response;
    enhancedError.code = error.response?.data?.code;
    enhancedError.errors = error.response?.data?.errors;
    
    return Promise.reject(enhancedError);
  }
);

// ============================================
// SERVICIOS DE CLIENTES
// ============================================

export const clientService = {
  getAll: (search = '') => 
    api.get('/clients', { params: { search } }),

  getById: (id) => 
    api.get(`/clients/${id}`),

  create: (data) => 
    api.post('/clients', data),

  update: (id, data) => 
    api.put(`/clients/${id}`, data),

  delete: (id) => 
    api.delete(`/clients/${id}`)
};

// ============================================
// SERVICIOS DE MOTOS
// ============================================

export const bikeService = {
  getAll: (plate = '') => 
    api.get('/bikes', { params: { plate } }),

  getById: (id) => 
    api.get(`/bikes/${id}`),

  getByPlate: (plate) => 
    api.get(`/bikes/plate/${plate}`),

  create: (data) => 
    api.post('/bikes', data),

  update: (id, data) => 
    api.put(`/bikes/${id}`, data),

  delete: (id) => 
    api.delete(`/bikes/${id}`),

  findOrCreate: (bikeData, clientData) =>
    api.post('/bikes/find-or-create', { bike: bikeData, client: clientData })
};

// ============================================
// SERVICIOS DE ÓRDENES DE TRABAJO
// ============================================

export const workOrderService = {
  getAll: (filters = {}) => 
    api.get('/work-orders', { params: filters }),

  getById: (id) => 
    api.get(`/work-orders/${id}`),

  create: (data) => 
    api.post('/work-orders', data),

  updateStatus: (id, status) => 
    api.patch(`/work-orders/${id}/status`, { status }),

  addItem: (workOrderId, itemData) => 
    api.post(`/work-orders/${workOrderId}/items`, itemData),

  removeItem: (itemId) => 
    api.delete(`/work-orders/items/${itemId}`),

  updateItem: (itemId, itemData) =>
    api.put(`/work-orders/items/${itemId}`, itemData),

  getCatalogs: () => 
    api.get('/work-orders/catalogs'),

  getStats: () => 
    api.get('/work-orders/stats')
};

export default api;
