// src/pages/Dashboard.jsx
// Task 1: Protected route — lists user's parcels with useEffect + axios
// Task 2: Lazy-loaded, measures render time, shows cache source

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

function Dashboard() {
  // Task 2: measure component mount time
  const renderStart = performance.now();

  const { token, user } = useAuth();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [renderTime, setRenderTime] = useState(null);
  const [dataSource, setDataSource] = useState('');

  // Cancel parcel state
  const [cancelling, setCancelling] = useState(null); // parcel id being cancelled

  // Task 1 + 2: fetch parcels on mount with useEffect
  useEffect(() => {
    const fetchParcels = async () => {
      try {
        const { data } = await axios.get(`${API}/parcels`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setParcels(data.parcels);
        setDataSource(data.source); // 'cache' or 'db' — Task 5 evidence
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load parcels');
      } finally {
        setLoading(false);
      }
    };

    fetchParcels();
  }, [token]);

  // Task 2: record render time after data is loaded
  useEffect(() => {
    if (!loading) {
      setRenderTime((performance.now() - renderStart).toFixed(2));
    }
  }, [loading]); // eslint-disable-line react-hooks/exhaustive-deps

  // Cancel parcel (customer only, status must be 'booked')
  const handleCancel = async (parcelId) => {
    if (!window.confirm('Are you sure you want to cancel this parcel?')) return;
    setCancelling(parcelId);
    try {
      await axios.patch(
        `${API}/parcels/${parcelId}/status`,
        { status: 'cancelled' },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      // Update local state to avoid a full re-fetch
      setParcels((prev) =>
        prev.map((p) => (p._id === parcelId ? { ...p, status: 'cancelled' } : p))
      );
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel parcel');
    } finally {
      setCancelling(null);
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ marginTop: '2rem', textAlign: 'center' }}>
        <span className="spinner"></span>
        <p style={{ marginTop: '0.5rem', color: '#6b7280' }}>Loading parcels…</p>
      </div>
    );
  }

  return (
    <div className="container" style={{ marginTop: '1.5rem' }}>
      <div className="page-header">
        <h1>My Parcels</h1>
        <Link to="/book" className="btn btn-primary">+ Book Parcel</Link>
      </div>

      {/* Task 2: performance evidence + Task 5: cache source evidence */}
      {renderTime && (
        <div className="perf-banner">
          ⚡ Dashboard rendered in {renderTime} ms &nbsp;|&nbsp;
          Data source: <strong>{dataSource}</strong>
        </div>
      )}

      {error && <div className="alert alert-error">{error}</div>}

      {parcels.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', color: '#6b7280' }}>
          <p>No parcels yet. <Link to="/book">Book your first parcel</Link>.</p>
        </div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>Tracking ID</th>
                <th>Receiver</th>
                <th>Weight</th>
                <th>Est. Cost</th>
                <th>Status</th>
                <th>Booked</th>
                {user?.role === 'customer' && <th>Action</th>}
              </tr>
            </thead>
            <tbody>
              {parcels.map((parcel) => (
                <tr key={parcel._id}>
                  <td>
                    <Link to={`/track?id=${parcel.trackingId}`} style={{ fontFamily: 'monospace' }}>
                      {parcel.trackingId}
                    </Link>
                  </td>
                  <td>{parcel.receiver?.name}</td>
                  <td>{parcel.weight} kg</td>
                  {/* Task 4: estimatedCost virtual field */}
                  <td>₹{parcel.estimatedCost}</td>
                  {/* Task 1: StatusBadge reusable component */}
                  <td><StatusBadge status={parcel.status} /></td>
                  <td>{new Date(parcel.createdAt).toLocaleDateString()}</td>
                  {user?.role === 'customer' && (
                    <td>
                      {parcel.status === 'booked' ? (
                        <button
                          className="btn btn-danger"
                          style={{ padding: '0.2rem 0.6rem', fontSize: '0.8rem' }}
                          disabled={cancelling === parcel._id}
                          onClick={() => handleCancel(parcel._id)}
                        >
                          {cancelling === parcel._id ? '…' : 'Cancel'}
                        </button>
                      ) : (
                        <span style={{ color: '#9ca3af', fontSize: '0.8rem' }}>—</span>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
