import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { workOrderService } from '../services/api';
import { Loading, StatusBadge, Pagination } from '../components';
import { formatCurrency, formatDate, truncateText } from '../utils/formatters';
import { STATUS_LABELS, WORK_ORDER_STATUS } from '../utils/constants';
import useApi from '../hooks/useApi';

const WorkOrderListPage = () => {
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 10,
    total: 0,
    totalPages: 0
  });
  const [filters, setFilters] = useState({
    status: '',
    plate: ''
  });
  const { loading, execute } = useApi();

  useEffect(() => {
    loadOrders();
  }, [pagination.page, filters]);

  const loadOrders = async () => {
    try {
      // Construir parámetros solo con valores no vacíos
      const params = {
        page: pagination.page,
        pageSize: pagination.pageSize
      };
      
      // Solo agregar filtros si tienen valor
      if (filters.status && filters.status.trim() !== '') {
        params.status = filters.status;
      }
      if (filters.plate && filters.plate.trim() !== '') {
        params.plate = filters.plate;
      }

      const response = await execute(() => 
        workOrderService.getAll(params)
      );
      
      setOrders(response.data || []);
      setPagination(prev => ({
        ...prev,
        ...response.pagination
      }));
    } catch (error) {
      console.error('Error loading orders:', error);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const handlePageChange = (page) => {
    setPagination(prev => ({ ...prev, page }));
  };

  const clearFilters = () => {
    setFilters({ status: '', plate: '' });
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  return (
    <div>
      <div className="flex-between mb-3">
        <h1>Órdenes de Trabajo</h1>
        <Link to="/work-orders/new" className="btn btn-primary">
          ➕ Nueva Orden
        </Link>
      </div>

      {/* Filtros */}
      <div className="card">
        <div className="filters">
          <div className="form-group">
            <label className="form-label">Estado</label>
            <select
              className="form-control"
              name="status"
              value={filters.status}
              onChange={handleFilterChange}
            >
              <option value="">Todos los estados</option>
              {Object.entries(STATUS_LABELS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Placa</label>
            <input
              type="text"
              className="form-control"
              name="plate"
              value={filters.plate}
              onChange={handleFilterChange}
              placeholder="Buscar por placa..."
              style={{ textTransform: 'uppercase' }}
            />
          </div>

          <div className="form-group" style={{ alignSelf: 'flex-end' }}>
            <button 
              className="btn btn-secondary"
              onClick={clearFilters}
            >
              Limpiar filtros
            </button>
          </div>
        </div>
      </div>

      {/* Lista de órdenes */}
      <div className="card">
        {loading ? (
          <Loading message="Cargando órdenes..." />
        ) : orders.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📋</div>
            <h3>No se encontraron órdenes</h3>
            <p>
              {filters.status || filters.plate
                ? 'No hay resultados para los filtros aplicados'
                : 'Crea tu primera orden de trabajo'}
            </p>
            {!filters.status && !filters.plate && (
              <Link to="/work-orders/new" className="btn btn-primary mt-2">
                Crear Orden
              </Link>
            )}
          </div>
        ) : (
          <>
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Placa</th>
                    <th>Moto</th>
                    <th>Cliente</th>
                    <th>Estado</th>
                    <th>Fecha Entrada</th>
                    <th>Descripción</th>
                    <th>Total</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map(order => (
                    <tr key={order.id}>
                      <td>{order.id}</td>
                      <td><strong>{order.bike?.plate}</strong></td>
                      <td>{order.bike?.brand} {order.bike?.model}</td>
                      <td>{order.bike?.client?.name}</td>
                      <td><StatusBadge status={order.status} /></td>
                      <td>{formatDate(order.entryDate)}</td>
                      <td title={order.faultDescription}>
                        {truncateText(order.faultDescription, 40)}
                      </td>
                      <td className="currency">{formatCurrency(order.total)}</td>
                      <td>
                        <div className="table-actions">
                          <Link 
                            to={`/work-orders/${order.id}`}
                            className="btn btn-primary btn-sm"
                          >
                            Ver Detalle
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <Pagination
              currentPage={pagination.page}
              totalPages={pagination.totalPages}
              totalItems={pagination.total}
              pageSize={pagination.pageSize}
              onPageChange={handlePageChange}
            />
          </>
        )}
      </div>
    </div>
  );
};

export default WorkOrderListPage;
