import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import './Navbar.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  function handleLogout() {
    logout();
    navigate('/');
    setOpen(false);
  }

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="navbar-logo">
          <span className="navbar-logo-icon">⚙</span>
          <span className="navbar-logo-text">MOTO<span>REDE</span></span>
        </Link>

        <button className="navbar-burger" onClick={() => setOpen(!open)} aria-label="Menu">
          <span /><span /><span />
        </button>

        <nav className={`navbar-nav ${open ? 'open' : ''}`}>
          <NavLink to="/eventos" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'} onClick={() => setOpen(false)}>Eventos</NavLink>
          <NavLink to="/bandas" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'} onClick={() => setOpen(false)}>Bandas</NavLink>

          {user ? (
            <>
              <NavLink to="/novo-evento" className="btn btn-outline btn-sm" onClick={() => setOpen(false)}>+ Evento</NavLink>
              <NavLink to="/meus-eventos" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'} onClick={() => setOpen(false)}>Meus Eventos</NavLink>
              {user.role === 'admin' && (
                <NavLink to="/admin" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'} onClick={() => setOpen(false)}>Admin</NavLink>
              )}
              <NavLink to="/perfil" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'} onClick={() => setOpen(false)}>
                {user.avatar_url
                  ? <img src={user.avatar_url} alt={user.name} className="navbar-avatar" />
                  : <span className="navbar-avatar-placeholder">{user.name[0].toUpperCase()}</span>
                }
                {user.name.split(' ')[0]}
              </NavLink>
              <button className="btn btn-ghost btn-sm" onClick={handleLogout}>Sair</button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'} onClick={() => setOpen(false)}>Entrar</NavLink>
              <NavLink to="/cadastro" className="btn btn-primary btn-sm" onClick={() => setOpen(false)}>Cadastrar</NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
