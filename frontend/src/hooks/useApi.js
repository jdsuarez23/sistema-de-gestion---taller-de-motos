import { useState, useCallback } from 'react';
import { useNotification } from '../context/NotificationContext';

/**
 * Hook para manejar llamadas a la API con estados de carga y error
 */
export const useApi = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { showError } = useNotification();

  const execute = useCallback(async (apiCall, options = {}) => {
    const { 
      showErrorNotification = true,
      errorMessage = null 
    } = options;

    setLoading(true);
    setError(null);

    try {
      const response = await apiCall();
      return response.data;
    } catch (err) {
      const message = errorMessage || err.message || 'Ha ocurrido un error';
      setError(message);
      
      if (showErrorNotification) {
        showError(message);
      }
      
      throw err;
    } finally {
      setLoading(false);
    }
  }, [showError]);

  const reset = useCallback(() => {
    setError(null);
    setLoading(false);
  }, []);

  return { loading, error, execute, reset };
};

export default useApi;
