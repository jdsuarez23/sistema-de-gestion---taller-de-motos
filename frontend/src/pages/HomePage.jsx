import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { workOrderService } from '../services/api';
import { Loading, StatusBadge } from '../components';
import { formatCurrency, formatDate } from '../utils/formatters';
import { STATUS_LABELS } from '../utils/constants';
import useApi from '../hooks/useApi';

const HomePage = () => {
  const [stats, setStats] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);
  const { loading, execute } = useApi();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [statsRes, ordersRes] = await Promise.all([
        execute(() => workOrderService.getStats()),
        execute(() => workOrderService.getAll({ pageSize: 5 }))
      ]);
      
      setStats(statsRes.data || []);
      setRecentOrders(ordersRes.data || []);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const getStatByStatus = (status) => {
    const stat = stats.find(s => s.status === status);
    return {
      count: stat?.count || 0,
      total: stat?.totalAmount || 0
    };
  };

  if (loading && !recentOrders.length) {
    return <Loading message="Cargando dashboard..." />;
  }

  return (
    <div>
      <h1 className="mb-3">Dashboard</h1>
      
      {/* Resumen de estados */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Resumen de Órdenes</h2>
        </div>
        
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', 
          gap: '16px' 
        }}>
          {Object.entries(STATUS_LABELS).map(([status, label]) => {
            const stat = getStatByStatus(status);
            return (
              <div 
                key={status} 
                style={{ 
                  padding: '20px', 
                  background: '#f9f9f9', 
                  borderRadius: '8px', 
                  textAlign: 'center' 
                }}
              >
                <StatusBadge status={status} />
                <div style={{ 
                  fontSize: '2rem', 
                  fontWeight: 'bold', 
                  margin: '10px 0 5px' 
                }}>
                  {stat.count}
                </div>
                <div style={{ fontSize: '0.85rem', color: '#666' }}>
                  {formatCurrency(stat.total)}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Órdenes recientes */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Órdenes Recientes</h2>
          <Link to="/work-orders" className="btn btn-primary btn-sm">
            Ver todas
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📋</div>
            <h3>No hay órdenes</h3>
            <p>Crea tu primera orden de trabajo</p>
            <Link to="/work-orders/new" className="btn btn-primary mt-2">
              Crear Orden
            </Link>
          </div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Placa</th>
                  <th>Cliente</th>
                  <th>Estado</th>
                  <th>Fecha</th>
                  <th>Total</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map(order => (
                  <tr key={order.id}>
                    <td>{order.id}</td>
                    <td><strong>{order.bike?.plate}</strong></td>
                    <td>{order.bike?.client?.name}</td>
                    <td><StatusBadge status={order.status} /></td>
                    <td>{formatDate(order.entryDate)}</td>
                    <td className="currency">{formatCurrency(order.total)}</td>
                    <td>
                      <Link 
                        to={`/work-orders/${order.id}`} 
                        className="btn btn-secondary btn-sm"
                      >
                        Ver
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Acciones rápidas */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Acciones Rápidas</h2>
        </div>
        
        <div className="flex gap-2">
          <Link to="/work-orders/new" className="btn btn-primary">
            ➕ Nueva Orden
          </Link>
          <Link to="/clients" className="btn btn-secondary">
            👤 Ver Clientes
          </Link>
          <Link to="/bikes" className="btn btn-secondary">
            🏍️ Ver Motos
          </Link>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
