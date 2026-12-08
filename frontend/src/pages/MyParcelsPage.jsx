// src/pages/MyParcelsPage.jsx
// Task 1 & 2: Protected route (/my-parcels) — fetches GET /api/v1/parcels/my, client-side filter, PATCH cancel

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import ParcelCard from '../components/ParcelCard';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const STATUS_OPTIONS = ['All', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    const fetchParcels = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await axios.get(`${API}/parcels/my`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setParcels(data.parcels || []);
      } catch (err) {
        if (err.response?.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }
        setError('Unable to load your parcels. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchParcels();
    }
  }, [token, logout, navigate]);

  const handleCancel = async (trackingId) => {
    const target = parcels.find((p) => p.trackingId === trackingId);
    if (!target) return;

    try {
      const { data } = await axios.patch(
        `${API}/parcels/${target._id}/cancel`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (data.parcel) {
        setParcels((prev) =>
          prev.map((p) => (p._id === target._id ? { ...p, ...data.parcel } : p))
        );
      }
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setError(err.response?.data?.message || 'Unable to cancel parcel. Please try again.');
    }
  };

  // Derive filtered parcels at render time without an extra API request
  const filteredParcels =
    statusFilter === 'All' ? parcels : parcels.filter((p) => p.status === statusFilter);

  return (
    <div className="container" style={{ marginTop: '1.5rem' }}>
      <div className="page-header">
        <h1>My Parcels</h1>
        <Link to="/book" className="btn btn-primary">
          + Book Parcel
        </Link>
      </div>

      <div
        className="card"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
          flexWrap: 'wrap',
        }}
      >
        <label htmlFor="statusFilter" style={{ fontWeight: 600, fontSize: '0.9rem' }}>
          Filter by Status:
        </label>
        <select
          id="statusFilter"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          style={{
            padding: '0.45rem 0.75rem',
            border: '1px solid #d1d5db',
            borderRadius: '6px',
            minWidth: '200px',
          }}
        >
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      </div>

      {loading && (
        <div style={{ textAlign: 'center', padding: '2rem' }}>
          <span className="spinner"></span>
          <p style={{ marginTop: '0.5rem', color: '#6b7280' }}>Loading parcels…</p>
        </div>
      )}

      {!loading && error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && filteredParcels.length === 0 && (
        <div className="card" style={{ textAlign: 'center', color: '#6b7280' }}>
          <p>
            {parcels.length === 0
              ? 'No parcels booked yet.'
              : `No parcels with status "${statusFilter}".`}
          </p>
        </div>
      )}

      {!loading &&
        filteredParcels.map((parcel) => (
          <ParcelCard
            key={parcel._id}
            trackingId={parcel.trackingId}
            destinationCity={parcel.destinationCity}
            weightKg={parcel.weightKg}
            serviceType={parcel.serviceType}
            status={parcel.status}
            charge={parcel.charge}
            onCancel={handleCancel}
          />
        ))}
    </div>
  );
}

export default MyParcelsPage;
