// src/pages/AgentPanel.jsx
// Task 1 & 2: Lazy-loaded route (/agent), restricted to role 'agent'

import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function AgentPanel() {
  const { role } = useAuth();

  if (role !== 'agent') {
    return <Navigate to="/my-parcels" replace />;
  }

  return (
    <div className="container" style={{ marginTop: '1.5rem' }}>
      <div className="page-header">
        <h1>Agent Panel</h1>
      </div>

      <div className="card">
        <h2 style={{ fontSize: '1.05rem', marginBottom: '0.5rem', color: '#1e293b' }}>
          Parcel Status Updates
        </h2>
        <p style={{ color: '#6b7280', fontSize: '0.9rem' }}>
          Placeholder for delivery agent parcel status transitions (booked → in-transit →
          out-for-delivery → delivered) and hub operational controls.
        </p>
      </div>
    </div>
  );
}

export default AgentPanel;
