// src/components/NavBar.jsx
// Task 1: Navigation bar using React Router Link (no full-page reload)

import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <Link
        to={token ? (role === 'agent' ? '/agent' : '/my-parcels') : '/'}
        className="navbar-brand"
      >
        SwiftParcel
      </Link>

      <div className="navbar-links">
        {token ? (
          <>
            {role === 'customer' && (
              <>
                <Link to="/book">Book Parcel</Link>
                <Link to="/my-parcels">My Parcels</Link>
              </>
            )}
            {role === 'agent' && <Link to="/agent">Agent Panel</Link>}
            {customer && (
              <span style={{ color: '#93c5fd', fontSize: '0.85rem' }}>
                {customer.name} ({role})
              </span>
            )}
            <button type="button" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <Link to="/">Login</Link>
        )}
      </div>
    </nav>
  );
}

export default NavBar;
