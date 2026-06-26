import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export const Navbar: React.FC = () => {
  const { user, token, logout, cart } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="navbar">
      <Link to="/" className="nav-brand">
        🍔 Quick<span>Bite</span>
      </Link>

      <ul className="nav-links">
        {token && user ? (
          <>
            <li>
              <Link to="/" className={`nav-item ${isActive('/') ? 'active' : ''}`}>
                Restaurants
              </Link>
            </li>
            <li>
              <Link to="/cart" className={`nav-item ${isActive('/cart') ? 'active' : ''}`}>
                Cart ({cart.reduce((sum, item) => sum + item.quantity, 0)})
              </Link>
            </li>
            <li>
              <Link to="/history" className={`nav-item ${isActive('/history') ? 'active' : ''}`}>
                Order History
              </Link>
            </li>
            <li style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: 500 }}>
              Hi, <span style={{ color: 'var(--secondary)', fontWeight: 700 }}>{user.name}</span> ({user.role})
            </li>
            <li>
              <button onClick={handleLogout} className="nav-btn-outline">
                Logout
              </button>
            </li>
          </>
        ) : (
          <>
            <li>
              <Link to="/login" className={`nav-item ${isActive('/login') ? 'active' : ''}`}>
                Login
              </Link>
            </li>
            <li>
              <Link to="/register" className="nav-btn">
                Sign Up
              </Link>
            </li>
          </>
        )}
      </ul>
    </nav>
  );
};
