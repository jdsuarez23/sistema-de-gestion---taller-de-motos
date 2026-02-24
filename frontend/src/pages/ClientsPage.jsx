import { useState, useEffect } from 'react';
import { clientService } from '../services/api';
import { Loading, Modal } from '../components';
import { formatPhone } from '../utils/formatters';
import { useNotification } from '../context/NotificationContext';
import useApi from '../hooks/useApi';

const ClientsPage = () => {
  const [clients, setClients] = useState([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [form, setForm] = useState({ name: '', phone: '', email: '' });
  const { showSuccess, showError } = useNotification();
  const { loading, execute } = useApi();

  useEffect(() => {
    loadClients();
  }, [search]);

  const loadClients = async () => {
    try {
      const response = await execute(() => clientService.getAll(search));
      setClients(response.data || []);
    } catch (error) {
      console.error('Error loading clients:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name || !form.phone) {
      showError('Nombre y teléfono son requeridos');
      return;
    }

    try {
      if (editingClient) {
        await execute(() => clientService.update(editingClient.id, form));
        showSuccess('Cliente actualizado exitosamente');
      } else {
        await execute(() => clientService.create(form));
        showSuccess('Cliente creado exitosamente');
      }
      
      setShowModal(false);
      resetForm();
      loadClients();
    } catch (error) {
      console.error('Error saving client:', error);
    }
  };

  const handleEdit = (client) => {
    setEditingClient(client);
    setForm({
      name: client.name,
      phone: client.phone,
      email: client.email || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (client) => {
    if (!window.confirm(`¿Eliminar al cliente ${client.name}?`)) return;

    try {
      await execute(() => clientService.delete(client.id));
      showSuccess('Cliente eliminado');
      loadClients();
    } catch (error) {
      console.error('Error deleting client:', error);
    }
  };

  const resetForm = () => {
    setForm({ name: '', phone: '', email: '' });
    setEditingClient(null);
  };

  const openNewModal = () => {
    resetForm();
    setShowModal(true);
  };

  return (
    <div>
      <div className="flex-between mb-3">
        <h1>Clientes</h1>
        <button className="btn btn-primary" onClick={openNewModal}>
          ➕ Nuevo Cliente
        </button>
      </div>

      {/* Búsqueda */}
      <div className="card">
        <div className="form-group" style={{ marginBottom: 0 }}>
          <input
            type="text"
            className="form-control"
            placeholder="Buscar por nombre, teléfono o email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Lista */}
      <div className="card">
        {loading ? (
          <Loading message="Cargando clientes..." />
        ) : clients.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">👤</div>
            <h3>No hay clientes</h3>
            <p>{search ? 'No se encontraron resultados' : 'Agregue su primer cliente'}</p>
          </div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nombre</th>
                  <th>Teléfono</th>
                  <th>Email</th>
                  <th>Motos</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {clients.map(client => (
                  <tr key={client.id}>
                    <td>{client.id}</td>
                    <td><strong>{client.name}</strong></td>
                    <td>{formatPhone(client.phone)}</td>
                    <td>{client.email || '-'}</td>
                    <td>{client.bikes?.length || 0} moto(s)</td>
                    <td>
                      <div className="table-actions">
                        <button 
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleEdit(client)}
                        >
                          ✏️ Editar
                        </button>
                        <button 
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(client)}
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
        title={editingClient ? 'Editar Cliente' : 'Nuevo Cliente'}
      >
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label required">Nombre</label>
            <input
              type="text"
              className="form-control"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Nombre completo"
            />
          </div>

          <div className="form-group">
            <label className="form-label required">Teléfono</label>
            <input
              type="tel"
              className="form-control"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="Ej: 3001234567"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              type="email"
              className="form-control"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="correo@ejemplo.com"
            />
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

export default ClientsPage;
