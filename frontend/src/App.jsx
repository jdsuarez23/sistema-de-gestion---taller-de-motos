import { Routes, Route } from 'react-router-dom';
import { Navbar } from './components';
import {
  HomePage,
  WorkOrderListPage,
  CreateWorkOrderPage,
  WorkOrderDetailPage,
  ClientsPage,
  BikesPage
} from './pages';

function App() {
  return (
    <div className="app-container">
      <Navbar />
      
      <main className="main-content">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/work-orders" element={<WorkOrderListPage />} />
          <Route path="/work-orders/new" element={<CreateWorkOrderPage />} />
          <Route path="/work-orders/:id" element={<WorkOrderDetailPage />} />
          <Route path="/clients" element={<ClientsPage />} />
          <Route path="/bikes" element={<BikesPage />} />
          
          {/* 404 */}
          <Route path="*" element={
            <div className="empty-state">
              <div className="empty-state-icon">🔍</div>
              <h3>Página no encontrada</h3>
              <p>La página que busca no existe</p>
            </div>
          } />
        </Routes>
      </main>

      <footer style={{ 
        textAlign: 'center', 
        padding: '20px', 
        color: '#666',
        borderTop: '1px solid #e0e0e0',
        marginTop: 'auto'
      }}>
        <p>Sistema de Gestión de Taller de Motos © 2026</p>
      </footer>
    </div>
  );
}

export default App;
