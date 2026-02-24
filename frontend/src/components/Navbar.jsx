import { NavLink, Link } from 'react-router-dom';

const Navbar = () => {
  return (
    <nav className="navbar">
      <div className="navbar-content">
        <Link to="/" className="navbar-brand">
          🏍️ Taller de Motos
        </Link>
        
        <ul className="navbar-nav">
          <li>
            <NavLink 
              to="/" 
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              end
            >
              Inicio
            </NavLink>
          </li>
          <li>
            <NavLink 
              to="/work-orders" 
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              Órdenes
            </NavLink>
          </li>
          <li>
            <NavLink 
              to="/work-orders/new" 
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              Nueva Orden
            </NavLink>
          </li>
          <li>
            <NavLink 
              to="/clients" 
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              Clientes
            </NavLink>
          </li>
          <li>
            <NavLink 
              to="/bikes" 
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              Motos
            </NavLink>
          </li>
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;
