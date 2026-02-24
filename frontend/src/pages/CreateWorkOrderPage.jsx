import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { bikeService, workOrderService } from '../services/api';
import { Loading, Modal } from '../components';
import { formatPlate } from '../utils/formatters';
import { useNotification } from '../context/NotificationContext';
import useApi from '../hooks/useApi';

const CreateWorkOrderPage = () => {
  const navigate = useNavigate();
  const { showSuccess, showError } = useNotification();
  const { loading, execute } = useApi();

  // Estado de la moto encontrada/nueva
  const [bikeData, setBikeData] = useState(null);
  const [bikeSearch, setBikeSearch] = useState('');
  const [searchPerformed, setSearchPerformed] = useState(false);
  
  // Modal para crear moto/cliente nuevo
  const [showNewBikeModal, setShowNewBikeModal] = useState(false);
  const [newBikeForm, setNewBikeForm] = useState({
    plate: '',
    brand: '',
    model: '',
    cylinder: ''
  });
  const [newClientForm, setNewClientForm] = useState({
    name: '',
    phone: '',
    email: ''
  });

  // Datos de la orden
  const [orderForm, setOrderForm] = useState({
    faultDescription: '',
    entryDate: new Date().toISOString().split('T')[0]
  });

  // Buscar moto por placa
  const handleSearchBike = async () => {
    if (!bikeSearch.trim()) {
      showError('Ingrese una placa para buscar');
      return;
    }

    try {
      const response = await execute(() => bikeService.getByPlate(bikeSearch));
      setSearchPerformed(true);
      
      if (response.data) {
        setBikeData(response.data);
      } else {
        setBikeData(null);
        // Abrir modal para registrar nueva moto
        setNewBikeForm(prev => ({ ...prev, plate: formatPlate(bikeSearch) }));
        setShowNewBikeModal(true);
      }
    } catch (error) {
      setSearchPerformed(true);
      setBikeData(null);
    }
  };

  // Registrar nueva moto con cliente
  const handleCreateBikeWithClient = async (e) => {
    e.preventDefault();

    // Validaciones
    if (!newBikeForm.plate || !newBikeForm.brand || !newBikeForm.model) {
      showError('Complete los campos obligatorios de la moto');
      return;
    }
    if (!newClientForm.name || !newClientForm.phone) {
      showError('Complete los campos obligatorios del cliente');
      return;
    }

    try {
      const response = await execute(() => 
        bikeService.findOrCreate(newBikeForm, newClientForm)
      );

      setBikeData(response.data);
      setShowNewBikeModal(false);
      showSuccess('Moto y cliente registrados exitosamente');
    } catch (error) {
      console.error('Error creating bike:', error);
    }
  };

  // Crear orden de trabajo
  const handleCreateOrder = async (e) => {
    e.preventDefault();

    if (!bikeData) {
      showError('Debe seleccionar una moto');
      return;
    }

    if (!orderForm.faultDescription || orderForm.faultDescription.length < 10) {
      showError('La descripción de la falla debe tener al menos 10 caracteres');
      return;
    }

    try {
      const response = await execute(() => 
        workOrderService.create({
          motoId: bikeData.id,
          faultDescription: orderForm.faultDescription,
          entryDate: orderForm.entryDate
        })
      );

      showSuccess('Orden de trabajo creada exitosamente');
      navigate(`/work-orders/${response.data.id}`);
    } catch (error) {
      console.error('Error creating order:', error);
    }
  };

  const handleClearBike = () => {
    setBikeData(null);
    setBikeSearch('');
    setSearchPerformed(false);
  };

  return (
    <div>
      <h1 className="mb-3">Nueva Orden de Trabajo</h1>

      {/* Paso 1: Buscar/Seleccionar Moto */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">1. Seleccionar Moto</h2>
        </div>

        {!bikeData ? (
          <div>
            <div className="form-group">
              <label className="form-label required">Buscar por Placa</label>
              <div className="flex gap-1">
                <input
                  type="text"
                  className="form-control"
                  value={bikeSearch}
                  onChange={(e) => setBikeSearch(formatPlate(e.target.value))}
                  placeholder="Ej: ABC123"
                  style={{ textTransform: 'uppercase', maxWidth: '200px' }}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearchBike()}
                />
                <button 
                  className="btn btn-primary"
                  onClick={handleSearchBike}
                  disabled={loading}
                >
                  {loading ? 'Buscando...' : 'Buscar'}
                </button>
              </div>
              <p className="form-help">
                Si la moto no existe, podrá registrarla junto con el cliente
              </p>
            </div>

            {searchPerformed && !bikeData && (
              <div className="mt-2" style={{ 
                padding: '16px', 
                background: '#fff3e0', 
                borderRadius: '8px' 
              }}>
                <p>No se encontró ninguna moto con la placa <strong>{bikeSearch}</strong></p>
                <button 
                  className="btn btn-warning btn-sm mt-1"
                  onClick={() => {
                    setNewBikeForm(prev => ({ ...prev, plate: formatPlate(bikeSearch) }));
                    setShowNewBikeModal(true);
                  }}
                >
                  ➕ Registrar Nueva Moto
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="detail-section">
            <div className="flex-between mb-2">
              <h3 style={{ margin: 0 }}>Moto Seleccionada</h3>
              <button className="btn btn-secondary btn-sm" onClick={handleClearBike}>
                Cambiar
              </button>
            </div>
            <div className="detail-grid">
              <div>
                <div className="detail-row">
                  <span className="detail-label">Placa:</span>
                  <span className="detail-value"><strong>{bikeData.plate}</strong></span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Marca/Modelo:</span>
                  <span className="detail-value">{bikeData.brand} {bikeData.model}</span>
                </div>
                {bikeData.cylinder && (
                  <div className="detail-row">
                    <span className="detail-label">Cilindraje:</span>
                    <span className="detail-value">{bikeData.cylinder}</span>
                  </div>
                )}
              </div>
              <div>
                <div className="detail-row">
                  <span className="detail-label">Cliente:</span>
                  <span className="detail-value">{bikeData.client?.name}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Teléfono:</span>
                  <span className="detail-value">{bikeData.client?.phone}</span>
                </div>
                {bikeData.client?.email && (
                  <div className="detail-row">
                    <span className="detail-label">Email:</span>
                    <span className="detail-value">{bikeData.client?.email}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Paso 2: Datos de la Orden */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">2. Datos de la Orden</h2>
        </div>

        <form onSubmit={handleCreateOrder}>
          <div className="form-group">
            <label className="form-label required">Fecha de Entrada</label>
            <input
              type="date"
              className="form-control"
              value={orderForm.entryDate}
              onChange={(e) => setOrderForm({ ...orderForm, entryDate: e.target.value })}
              style={{ maxWidth: '200px' }}
            />
          </div>

          <div className="form-group">
            <label className="form-label required">Descripción de la Falla</label>
            <textarea
              className="form-control"
              value={orderForm.faultDescription}
              onChange={(e) => setOrderForm({ ...orderForm, faultDescription: e.target.value })}
              placeholder="Describa la falla o el motivo de ingreso de la moto (mínimo 10 caracteres)"
              rows={4}
            />
            <p className="form-help">
              {orderForm.faultDescription.length}/10 caracteres mínimo
            </p>
          </div>

          <div className="flex gap-1">
            <button 
              type="submit" 
              className="btn btn-success btn-lg"
              disabled={!bikeData || loading}
            >
              {loading ? 'Creando...' : '✓ Crear Orden de Trabajo'}
            </button>
            <button 
              type="button" 
              className="btn btn-secondary"
              onClick={() => navigate('/work-orders')}
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>

      {/* Modal para registrar nueva moto */}
      <Modal
        isOpen={showNewBikeModal}
        onClose={() => setShowNewBikeModal(false)}
        title="Registrar Nueva Moto y Cliente"
        size="lg"
      >
        <form onSubmit={handleCreateBikeWithClient}>
          <h3 className="mb-2">Datos de la Moto</h3>
          <div className="detail-grid">
            <div className="form-group">
              <label className="form-label required">Placa</label>
              <input
                type="text"
                className="form-control"
                value={newBikeForm.plate}
                onChange={(e) => setNewBikeForm({ 
                  ...newBikeForm, 
                  plate: formatPlate(e.target.value) 
                })}
                style={{ textTransform: 'uppercase' }}
                maxLength={10}
              />
            </div>
            <div className="form-group">
              <label className="form-label required">Marca</label>
              <input
                type="text"
                className="form-control"
                value={newBikeForm.brand}
                onChange={(e) => setNewBikeForm({ ...newBikeForm, brand: e.target.value })}
                placeholder="Ej: Honda, Yamaha"
              />
            </div>
            <div className="form-group">
              <label className="form-label required">Modelo</label>
              <input
                type="text"
                className="form-control"
                value={newBikeForm.model}
                onChange={(e) => setNewBikeForm({ ...newBikeForm, model: e.target.value })}
                placeholder="Ej: CBR 250, FZ 150"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Cilindraje</label>
              <input
                type="text"
                className="form-control"
                value={newBikeForm.cylinder}
                onChange={(e) => setNewBikeForm({ ...newBikeForm, cylinder: e.target.value })}
                placeholder="Ej: 150cc, 250cc"
              />
            </div>
          </div>

          <h3 className="mb-2 mt-3">Datos del Cliente</h3>
          <div className="detail-grid">
            <div className="form-group">
              <label className="form-label required">Nombre</label>
              <input
                type="text"
                className="form-control"
                value={newClientForm.name}
                onChange={(e) => setNewClientForm({ ...newClientForm, name: e.target.value })}
                placeholder="Nombre completo"
              />
            </div>
            <div className="form-group">
              <label className="form-label required">Teléfono</label>
              <input
                type="tel"
                className="form-control"
                value={newClientForm.phone}
                onChange={(e) => setNewClientForm({ ...newClientForm, phone: e.target.value })}
                placeholder="Ej: 3001234567"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input
                type="email"
                className="form-control"
                value={newClientForm.email}
                onChange={(e) => setNewClientForm({ ...newClientForm, email: e.target.value })}
                placeholder="correo@ejemplo.com"
              />
            </div>
          </div>

          <div className="flex gap-1 mt-3">
            <button type="submit" className="btn btn-success" disabled={loading}>
              {loading ? 'Guardando...' : '✓ Registrar'}
            </button>
            <button 
              type="button" 
              className="btn btn-secondary"
              onClick={() => setShowNewBikeModal(false)}
            >
              Cancelar
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default CreateWorkOrderPage;
