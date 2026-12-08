// src/pages/AgentPanel.jsx
// Task 1 & 2: Lazy-loaded route (/agent), restricted to role 'agent' — displays all parcels

import React, { useState, useEffect } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const STATUS_FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

const STATUS_COLORS = {
  booked: { background: '#dbeafe', color: '#1e40af' },
  'in-transit': { background: '#ffedd5', color: '#9a3412' },
  'out-for-delivery': { background: '#ede9fe', color: '#5b21b6' },
  delivered: { background: '#dcfce7', color: '#166534' },
  cancelled: { background: '#f3f4f6', color: '#4b5563' },
};

function AgentPanel() {
  const { token, role, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    if (role !== 'agent' || !token) return;

    const fetchAllParcels = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await axios.get(`${API}/parcels`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setParcels(data.parcels || []);
      } catch (err) {
        if (err.response?.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }
        setError(err.response?.data?.message || 'Unable to load parcels. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchAllParcels();
  }, [token, role, logout, navigate]);

  if (role !== 'agent') {
    return <Navigate to="/my-parcels" replace />;
  }

  const getNextStatus = (currentStatus) => {
    const idx = STATUS_FLOW.indexOf(currentStatus);
    if (idx === -1 || idx >= STATUS_FLOW.length - 1) return null;
    return STATUS_FLOW[idx + 1];
  };

  const handleAdvanceStatus = async (parcelId, nextStatus) => {
    setUpdatingId(parcelId);
    setError('');
    try {
      const { data } = await axios.patch(
        `${API}/parcels/${parcelId}/status`,
        { status: nextStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (data.parcel) {
        setParcels((prev) =>
          prev.map((p) =>
            p._id === parcelId ? { ...p, status: data.parcel.status } : p
          )
        );
      }
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setError(err.response?.data?.message || 'Unable to update parcel status.');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="container" style={{ marginTop: '1.5rem', maxWidth: '1200px' }}>
      <div className="page-header">
        <h1>Agent Panel — All Parcels</h1>
      </div>

      {loading && (
        <div style={{ textAlign: 'center', padding: '2rem' }}>
          <span className="spinner"></span>
          <p style={{ marginTop: '0.5rem', color: '#6b7280' }}>Loading parcels…</p>
        </div>
      )}

      {!loading && error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && parcels.length === 0 && (
        <div className="card" style={{ textAlign: 'center', color: '#6b7280' }}>
          <p>No parcels found.</p>
        </div>
      )}

      {!loading && parcels.length > 0 && (
        <div className="card" style={{ padding: '0.25rem 0', overflowX: 'auto' }}>
          <table style={{ minWidth: '1020px' }}>
            <thead>
              <tr>
                <th style={{ padding: '0.85rem 1rem' }}>Tracking ID</th>
                <th style={{ padding: '0.85rem 1rem' }}>Customer</th>
                <th style={{ padding: '0.85rem 1rem' }}>Origin Hub</th>
                <th style={{ padding: '0.85rem 1rem' }}>Destination</th>
                <th style={{ padding: '0.85rem 1rem' }}>Weight / Type</th>
                <th style={{ padding: '0.85rem 1rem' }}>Charge</th>
                <th style={{ padding: '0.85rem 1.25rem', minWidth: '150px' }}>Status</th>
                <th style={{ padding: '0.85rem 1.25rem', minWidth: '200px' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {parcels.map((parcel) => {
                const nextStatus = getNextStatus(parcel.status);
                const badgeStyle = STATUS_COLORS[parcel.status] || {
                  background: '#f3f4f6',
                  color: '#374151',
                };

                return (
                  <tr key={parcel._id}>
                    <td style={{ fontFamily: 'monospace', fontWeight: 600, padding: '0.85rem 1rem', whiteSpace: 'nowrap' }}>
                      {parcel.trackingId}
                    </td>
                    <td style={{ padding: '0.85rem 1rem' }}>
                      <div>{parcel.customerId?.name || 'Customer'}</div>
                      <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                        {parcel.customerId?.email}
                      </div>
                    </td>
                    <td style={{ padding: '0.85rem 1rem' }}>
                      {parcel.originHubId
                        ? `${parcel.originHubId.name} (${parcel.originHubId.city})`
                        : '—'}
                    </td>
                    <td style={{ padding: '0.85rem 1rem' }}>{parcel.destinationCity}</td>
                    <td style={{ padding: '0.85rem 1rem', whiteSpace: 'nowrap' }}>
                      {parcel.weightKg} kg{' '}
                      {parcel.serviceType === 'express' && (
                        <span
                          style={{
                            background: '#fef3c7',
                            color: '#92400e',
                            padding: '0.1rem 0.4rem',
                            borderRadius: '4px',
                            fontSize: '0.7rem',
                            fontWeight: 700,
                            marginLeft: '0.25rem',
                          }}
                        >
                          EXPRESS
                        </span>
                      )}
                    </td>
                    <td style={{ padding: '0.85rem 1rem', whiteSpace: 'nowrap' }}>₹{parcel.charge}</td>
                    <td style={{ padding: '0.85rem 1.25rem' }}>
                      <span
                        style={{
                          ...badgeStyle,
                          padding: '0.3rem 0.75rem',
                          borderRadius: '999px',
                          fontSize: '0.78rem',
                          fontWeight: 600,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {parcel.status}
                      </span>
                    </td>
                    <td style={{ padding: '0.85rem 1.25rem', whiteSpace: 'nowrap' }}>
                      {nextStatus ? (
                        <button
                          type="button"
                          className="btn btn-primary"
                          style={{
                            padding: '0.4rem 0.9rem',
                            fontSize: '0.82rem',
                            whiteSpace: 'nowrap',
                          }}
                          disabled={updatingId === parcel._id}
                          onClick={() => handleAdvanceStatus(parcel._id, nextStatus)}
                        >
                          {updatingId === parcel._id ? 'Updating…' : `Mark ${nextStatus}`}
                        </button>
                      ) : (
                        <span style={{ color: '#9ca3af', fontSize: '0.82rem' }}>
                          {parcel.status === 'delivered' ? 'Completed' : '—'}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default AgentPanel;
