import { useState, useEffect } from 'react';
import { bikeService, clientService } from '../services/api';
import { Loading, Modal } from '../components';
import { formatPlate } from '../utils/formatters';
import { useNotification } from '../context/NotificationContext';
import useApi from '../hooks/useApi';

const BikesPage = () => {
  const [bikes, setBikes] = useState([]);
  const [clients, setClients] = useState([]);
  const [plateSearch, setPlateSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingBike, setEditingBike] = useState(null);
  const [form, setForm] = useState({
    plate: '',
    brand: '',
    model: '',
    cylinder: '',
    clientId: ''
  });
  const { showSuccess, showError } = useNotification();
  const { loading, execute } = useApi();

  useEffect(() => {
    loadBikes();
    loadClients();
  }, []);

  useEffect(() => {
    loadBikes();
  }, [plateSearch]);

  const loadBikes = async () => {
    try {
      const response = await execute(() => bikeService.getAll(plateSearch));
      setBikes(response.data || []);
    } catch (error) {
      console.error('Error loading bikes:', error);
    }
  };

  const loadClients = async () => {
    try {
      const response = await execute(() => clientService.getAll(), { showErrorNotification: false });
      setClients(response.data || []);
    } catch (error) {
      console.error('Error loading clients:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.plate || !form.brand || !form.model || !form.clientId) {
      showError('Complete todos los campos requeridos');
      return;
    }

    try {
      if (editingBike) {
        await execute(() => bikeService.update(editingBike.id, form));
        showSuccess('Moto actualizada exitosamente');
      } else {
        await execute(() => bikeService.create(form));
        showSuccess('Moto registrada exitosamente');
      }
      
      setShowModal(false);
      resetForm();
      loadBikes();
    } catch (error) {
      console.error('Error saving bike:', error);
    }
  };

  const handleEdit = (bike) => {
    setEditingBike(bike);
    setForm({
      plate: bike.plate,
      brand: bike.brand,
      model: bike.model,
      cylinder: bike.cylinder || '',
      clientId: bike.clientId || bike.client?.id
    });
    setShowModal(true);
  };

  const handleDelete = async (bike) => {
    if (!window.confirm(`¿Eliminar la moto ${bike.plate}?`)) return;

    try {
      await execute(() => bikeService.delete(bike.id));
      showSuccess('Moto eliminada');
      loadBikes();
    } catch (error) {
      console.error('Error deleting bike:', error);
    }
  };

  const resetForm = () => {
    setForm({
      plate: '',
      brand: '',
      model: '',
      cylinder: '',
      clientId: ''
    });
    setEditingBike(null);
  };

  const openNewModal = () => {
    resetForm();
    setShowModal(true);
  };

  return (
    <div>
      <div className="flex-between mb-3">
        <h1>Motos</h1>
        <button className="btn btn-primary" onClick={openNewModal}>
          ➕ Nueva Moto
        </button>
      </div>

      {/* Búsqueda */}
      <div className="card">
        <div className="form-group" style={{ marginBottom: 0 }}>
          <input
            type="text"
            className="form-control"
            placeholder="Buscar por placa..."
            value={plateSearch}
            onChange={(e) => setPlateSearch(formatPlate(e.target.value))}
            style={{ textTransform: 'uppercase', maxWidth: '300px' }}
          />
        </div>
      </div>

      {/* Lista */}
      <div className="card">
        {loading ? (
          <Loading message="Cargando motos..." />
        ) : bikes.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🏍️</div>
            <h3>No hay motos</h3>
            <p>{plateSearch ? 'No se encontraron resultados' : 'Registre su primera moto'}</p>
          </div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Placa</th>
                  <th>Marca</th>
                  <th>Modelo</th>
                  <th>Cilindraje</th>
                  <th>Propietario</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {bikes.map(bike => (
                  <tr key={bike.id}>
                    <td><strong>{bike.plate}</strong></td>
                    <td>{bike.brand}</td>
                    <td>{bike.model}</td>
                    <td>{bike.cylinder || '-'}</td>
                    <td>{bike.client?.name || '-'}</td>
                    <td>
                      <div className="table-actions">
                        <button 
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleEdit(bike)}
                        >
                          ✏️ Editar
                        </button>
                        <button 
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(bike)}
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          resetForm();
        }}
        title={editingBike ? 'Editar Moto' : 'Nueva Moto'}
      >
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label required">Placa</label>
            <input
              type="text"
              className="form-control"
              value={form.plate}
              onChange={(e) => setForm({ ...form, plate: formatPlate(e.target.value) })}
              placeholder="Ej: ABC123"
              style={{ textTransform: 'uppercase' }}
              maxLength={10}
            />
          </div>

          <div className="detail-grid">
            <div className="form-group">
              <label className="form-label required">Marca</label>
              <input
                type="text"
                className="form-control"
                value={form.brand}
                onChange={(e) => setForm({ ...form, brand: e.target.value })}
                placeholder="Ej: Honda, Yamaha"
              />
            </div>

            <div className="form-group">
              <label className="form-label required">Modelo</label>
              <input
                type="text"
                className="form-control"
                value={form.model}
                onChange={(e) => setForm({ ...form, model: e.target.value })}
                placeholder="Ej: CBR 250, FZ 150"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Cilindraje</label>
            <input
              type="text"
              className="form-control"
              value={form.cylinder}
              onChange={(e) => setForm({ ...form, cylinder: e.target.value })}
              placeholder="Ej: 150cc, 250cc"
            />
          </div>

          <div className="form-group">
            <label className="form-label required">Propietario</label>
            <select
              className="form-control"
              value={form.clientId}
              onChange={(e) => setForm({ ...form, clientId: e.target.value })}
            >
              <option value="">Seleccione un cliente</option>
              {clients.map(client => (
                <option key={client.id} value={client.id}>
                  {client.name} - {client.phone}
                </option>
              ))}
            </select>
            {clients.length === 0 && (
              <p className="form-help">
                No hay clientes registrados. Primero registre un cliente.
              </p>
            )}
          </div>

          <div className="flex gap-1 mt-3">
            <button type="submit" className="btn btn-success" disabled={loading}>
              {loading ? 'Guardando...' : '✓ Guardar'}
            </button>
            <button 
              type="button" 
              className="btn btn-secondary"
              onClick={() => {
                setShowModal(false);
                resetForm();
              }}
            >
              Cancelar
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default BikesPage;
