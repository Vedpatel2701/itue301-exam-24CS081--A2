// src/components/ProtectedRoute.jsx
// Task 1: Redirects unauthenticated users to / and restricts role-protected routes

import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function ProtectedRoute({ children, requiredRole }) {
  const { token, role, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="container" style={{ marginTop: '2rem', textAlign: 'center' }}>
        <span className="spinner"></span>
      </div>
    );
  }

  if (!token) {
    return <Navigate to="/" replace />;
  }

  if (requiredRole && role !== requiredRole) {
    return <Navigate to={role === 'agent' ? '/agent' : '/my-parcels'} replace />;
  }

  return children;
}

export default ProtectedRoute;
