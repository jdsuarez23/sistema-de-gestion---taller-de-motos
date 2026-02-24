import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { workOrderService } from '../services/api';
import { Loading, Modal, StatusBadge } from '../components';
import { formatCurrency, formatDate, formatPhone, calculateSubtotal } from '../utils/formatters';
import { ITEM_TYPES, ITEM_TYPE_LABELS, STATUS_LABELS } from '../utils/constants';
import { useNotification } from '../context/NotificationContext';
import useApi from '../hooks/useApi';

const WorkOrderDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showSuccess, showError } = useNotification();
  const { loading, execute } = useApi();

  const [order, setOrder] = useState(null);
  const [validTransitions, setValidTransitions] = useState([]);
  
  // Modal para agregar ítem
  const [showItemModal, setShowItemModal] = useState(false);
  const [itemForm, setItemForm] = useState({
    type: ITEM_TYPES.MANO_OBRA,
    description: '',
    count: 1,
    unitValue: ''
  });

  // Modal para confirmar cambio de estado
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState('');

  useEffect(() => {
    loadOrder();
  }, [id]);

  const loadOrder = async () => {
    try {
      const response = await execute(() => workOrderService.getById(id));
      setOrder(response.data);
      setValidTransitions(response.validTransitions || []);
    } catch (error) {
      console.error('Error loading order:', error);
      if (error.response?.status === 404) {
        showError('Orden de trabajo no encontrada');
        navigate('/work-orders');
      }
    }
  };

  // Cambiar estado
  const handleStatusChange = async () => {
    if (!selectedStatus) return;

    try {
      const response = await execute(() => 
        workOrderService.updateStatus(id, selectedStatus)
      );
      
      setOrder(response.data);
      setValidTransitions(response.validTransitions || []);
      setShowStatusModal(false);
      showSuccess(`Estado actualizado a: ${STATUS_LABELS[selectedStatus]}`);
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const openStatusModal = (status) => {
    setSelectedStatus(status);
    setShowStatusModal(true);
  };

  // Agregar ítem
  const handleAddItem = async (e) => {
    e.preventDefault();

    if (!itemForm.description || !itemForm.unitValue) {
      showError('Complete todos los campos del ítem');
      return;
    }

    try {
      const response = await execute(() => 
        workOrderService.addItem(id, {
          type: itemForm.type,
          description: itemForm.description,
          count: parseInt(itemForm.count),
          unitValue: parseFloat(itemForm.unitValue)
        })
      );

      setOrder(response.data);
      setShowItemModal(false);
      resetItemForm();
      showSuccess('Ítem agregado exitosamente');
    } catch (error) {
      console.error('Error adding item:', error);
    }
  };

  // Eliminar ítem
  const handleRemoveItem = async (itemId) => {
    if (!window.confirm('¿Está seguro de eliminar este ítem?')) return;

    try {
      const response = await execute(() => workOrderService.removeItem(itemId));
      setOrder(response.data);
      showSuccess('Ítem eliminado');
    } catch (error) {
      console.error('Error removing item:', error);
    }
  };

  const resetItemForm = () => {
    setItemForm({
      type: ITEM_TYPES.MANO_OBRA,
      description: '',
      count: 1,
      unitValue: ''
    });
  };

  if (loading && !order) {
    return <Loading message="Cargando orden de trabajo..." />;
  }

  if (!order) {
    return null;
  }

  const isEditable = !['ENTREGADA', 'CANCELADA'].includes(order.status);

  return (
    <div>
      {/* Header */}
      <div className="flex-between mb-3">
        <div>
          <Link to="/work-orders" className="btn btn-secondary btn-sm mb-1">
            ← Volver
          </Link>
          <h1>Orden de Trabajo #{order.id}</h1>
        </div>
        <StatusBadge status={order.status} />
      </div>

      {/* Información principal */}
      <div className="detail-grid">
        {/* Datos del Cliente */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">👤 Cliente</h2>
          </div>
          <div className="detail-section" style={{ background: 'transparent', padding: 0 }}>
            <div className="detail-row">
              <span className="detail-label">Nombre:</span>
              <span className="detail-value">{order.bike?.client?.name}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Teléfono:</span>
              <span className="detail-value">{formatPhone(order.bike?.client?.phone)}</span>
            </div>
            {order.bike?.client?.email && (
              <div className="detail-row">
                <span className="detail-label">Email:</span>
                <span className="detail-value">{order.bike?.client?.email}</span>
              </div>
            )}
          </div>
        </div>

        {/* Datos de la Moto */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">🏍️ Moto</h2>
          </div>
          <div className="detail-section" style={{ background: 'transparent', padding: 0 }}>
            <div className="detail-row">
              <span className="detail-label">Placa:</span>
              <span className="detail-value"><strong>{order.bike?.plate}</strong></span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Marca:</span>
              <span className="detail-value">{order.bike?.brand}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Modelo:</span>
              <span className="detail-value">{order.bike?.model}</span>
            </div>
            {order.bike?.cylinder && (
              <div className="detail-row">
                <span className="detail-label">Cilindraje:</span>
                <span className="detail-value">{order.bike?.cylinder}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Datos de la Orden */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">📋 Datos de la Orden</h2>
        </div>
        
        <div className="detail-grid">
          <div>
            <div className="detail-row">
              <span className="detail-label">Fecha de Entrada:</span>
              <span className="detail-value">{formatDate(order.entryDate)}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Estado:</span>
              <span className="detail-value"><StatusBadge status={order.status} /></span>
            </div>
          </div>
          <div>
            <div className="detail-row">
              <span className="detail-label">Total:</span>
              <span className="detail-value currency" style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>
                {formatCurrency(order.total)}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-2">
          <strong>Descripción de la Falla:</strong>
          <p style={{ 
            marginTop: '8px', 
            padding: '12px', 
            background: '#f5f5f5', 
            borderRadius: '8px',
            whiteSpace: 'pre-wrap'
          }}>
            {order.faultDescription}
          </p>
        </div>
      </div>

      {/* Cambio de Estado */}
      {validTransitions.length > 0 && (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">🔄 Cambiar Estado</h2>
          </div>
          
          <div className="flex gap-1">
            {validTransitions.map(status => (
              <button
                key={status}
                className={`btn ${status === 'CANCELADA' ? 'btn-danger' : 'btn-primary'}`}
                onClick={() => openStatusModal(status)}
                disabled={loading}
              >
                {status === 'CANCELADA' ? '✕ Cancelar Orden' : `→ ${STATUS_LABELS[status]}`}
              </button>
            ))}
          </div>

          <p className="form-help mt-1">
            Flujo de estados: RECIBIDA → DIAGNOSTICO → EN_PROCESO → LISTA → ENTREGADA
          </p>
        </div>
      )}

      {/* Ítems de la Orden */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">🔧 Ítems de la Orden</h2>
          {isEditable && (
            <button 
              className="btn btn-primary btn-sm"
              onClick={() => setShowItemModal(true)}
            >
              ➕ Agregar Ítem
            </button>
          )}
        </div>

        {!order.items || order.items.length === 0 ? (
          <div className="empty-state" style={{ padding: '40px 20px' }}>
            <div className="empty-state-icon">📦</div>
            <h3>Sin ítems</h3>
            <p>Agregue mano de obra o repuestos a esta orden</p>
          </div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Tipo</th>
                  <th>Descripción</th>
                  <th className="text-center">Cantidad</th>
                  <th className="text-right">Valor Unit.</th>
                  <th className="text-right">Subtotal</th>
                  {isEditable && <th></th>}
                </tr>
              </thead>
              <tbody>
                {order.items.map(item => (
                  <tr key={item.id}>
                    <td>
                      <span className={`badge ${item.type === 'MANO_OBRA' ? 'badge-diagnostico' : 'badge-en_proceso'}`}>
                        {ITEM_TYPE_LABELS[item.type]}
                      </span>
                    </td>
                    <td>{item.description}</td>
                    <td className="text-center">{item.count}</td>
                    <td className="text-right currency">{formatCurrency(item.unitValue)}</td>
                    <td className="text-right currency">
                      {formatCurrency(calculateSubtotal(item.count, item.unitValue))}
                    </td>
                    {isEditable && (
                      <td>
                        <button
                          className="btn btn-danger btn-sm btn-icon"
                          onClick={() => handleRemoveItem(item.id)}
                          title="Eliminar"
                        >
                          🗑️
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan={isEditable ? 4 : 3}></td>
                  <td className="text-right">
                    <strong>TOTAL:</strong>
                  </td>
                  <td className="text-right currency" style={{ fontSize: '1.1rem' }}>
                    <strong>{formatCurrency(order.total)}</strong>
                  </td>
                  {isEditable && <td></td>}
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>

      {/* Modal para agregar ítem */}
      <Modal
        isOpen={showItemModal}
        onClose={() => {
          setShowItemModal(false);
          resetItemForm();
        }}
        title="Agregar Ítem"
        size="md"
      >
        <form onSubmit={handleAddItem}>
          <div className="form-group">
            <label className="form-label required">Tipo</label>
            <select
              className="form-control"
              value={itemForm.type}
              onChange={(e) => setItemForm({ ...itemForm, type: e.target.value })}
            >
              <option value={ITEM_TYPES.MANO_OBRA}>Mano de Obra</option>
              <option value={ITEM_TYPES.REPUESTO}>Repuesto</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label required">Descripción</label>
            <input
              type="text"
              className="form-control"
              value={itemForm.description}
              onChange={(e) => setItemForm({ ...itemForm, description: e.target.value })}
              placeholder="Ej: Cambio de aceite, Filtro de aire..."
            />
          </div>

          <div className="detail-grid">
            <div className="form-group">
              <label className="form-label required">Cantidad</label>
              <input
                type="number"
                className="form-control"
                value={itemForm.count}
                onChange={(e) => setItemForm({ ...itemForm, count: e.target.value })}
                min="1"
              />
            </div>

            <div className="form-group">
              <label className="form-label required">Valor Unitario ($)</label>
              <input
                type="number"
                className="form-control"
                value={itemForm.unitValue}
                onChange={(e) => setItemForm({ ...itemForm, unitValue: e.target.value })}
                min="0"
                step="100"
                placeholder="Ej: 50000"
              />
            </div>
          </div>

          {itemForm.count && itemForm.unitValue && (
            <div className="mt-2" style={{ 
              padding: '12px', 
              background: '#e8f5e9', 
              borderRadius: '8px',
              textAlign: 'right'
            }}>
              <strong>Subtotal: {formatCurrency(calculateSubtotal(itemForm.count, itemForm.unitValue))}</strong>
            </div>
          )}

          <div className="flex gap-1 mt-3">
            <button type="submit" className="btn btn-success" disabled={loading}>
              {loading ? 'Guardando...' : '✓ Agregar Ítem'}
            </button>
            <button 
              type="button" 
              className="btn btn-secondary"
              onClick={() => {
                setShowItemModal(false);
                resetItemForm();
              }}
            >
              Cancelar
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal de confirmación de cambio de estado */}
      <Modal
        isOpen={showStatusModal}
        onClose={() => setShowStatusModal(false)}
        title="Confirmar Cambio de Estado"
        size="sm"
      >
        <p className="mb-2">
          ¿Está seguro de cambiar el estado de la orden a <strong>{STATUS_LABELS[selectedStatus]}</strong>?
        </p>
        
        {selectedStatus === 'CANCELADA' && (
          <div style={{ 
            padding: '12px', 
            background: '#ffebee', 
            borderRadius: '8px',
            marginBottom: '16px'
          }}>
            <strong>⚠️ Advertencia:</strong> Esta acción no se puede deshacer.
          </div>
        )}

        {selectedStatus === 'ENTREGADA' && (
          <div style={{ 
            padding: '12px', 
            background: '#e8f5e9', 
            borderRadius: '8px',
            marginBottom: '16px'
          }}>
            <strong>Total a cobrar: {formatCurrency(order.total)}</strong>
          </div>
        )}

        <div className="flex gap-1">
          <button 
            className={`btn ${selectedStatus === 'CANCELADA' ? 'btn-danger' : 'btn-success'}`}
            onClick={handleStatusChange}
            disabled={loading}
          >
            {loading ? 'Procesando...' : 'Confirmar'}
          </button>
          <button 
            className="btn btn-secondary"
            onClick={() => setShowStatusModal(false)}
          >
            Cancelar
          </button>
        </div>
      </Modal>
    </div>
  );
};

export default WorkOrderDetailPage;
