// src/pages/TrackParcel.jsx
// Task 1: Protected route — debounced search
// Task 2: Lazy-loaded, debounce hook, measures API call time

import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Task 2: custom useDebounce hook
// Returns the debounced value only after `delay` ms of no changes
function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    // Set a timer; if value changes before it fires, clear and restart
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(timer); // cleanup on each re-render
  }, [value, delay]);

  return debouncedValue;
}

function TrackParcel() {
  const renderStart = performance.now();

  const { token } = useAuth();
  const [searchParams] = useSearchParams();

  // Pre-fill from URL query param if navigated from Dashboard
  const [query, setQuery] = useState(searchParams.get('id') || '');
  const [parcel, setParcel] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [renderTime, setRenderTime] = useState(null);
  const [apiTime, setApiTime] = useState(null); // Task 2: measure API latency

  // Task 2: debounce — only search after user stops typing for 500ms
  const debouncedQuery = useDebounce(query, 500);

  useEffect(() => {
    setRenderTime((performance.now() - renderStart).toFixed(2));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Run search whenever debouncedQuery changes
  useEffect(() => {
    if (!debouncedQuery.trim()) {
      setParcel(null);
      setError('');
      return;
    }

    const fetchParcel = async () => {
      setLoading(true);
      setError('');
      setParcel(null);

      const apiStart = performance.now(); // Task 2: start timing API call

      try {
        const { data } = await axios.get(
          `${API}/parcels/track/${debouncedQuery.trim().toUpperCase()}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setParcel(data.parcel);
        setApiTime((performance.now() - apiStart).toFixed(2)); // Task 2: record API latency
      } catch (err) {
        setError(err.response?.data?.message || 'Error fetching parcel');
        setApiTime(null);
      } finally {
        setLoading(false);
      }
    };

    fetchParcel();
  }, [debouncedQuery, token]);

  return (
    <div className="container" style={{ marginTop: '1.5rem', maxWidth: '640px' }}>
      <div className="page-header">
        <h1>Track Parcel</h1>
      </div>

      {/* Task 2: performance banners */}
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
        {renderTime && (
          <div className="perf-banner">⚡ Page rendered in {renderTime} ms</div>
        )}
        {apiTime && (
          <div className="perf-banner">🌐 API response in {apiTime} ms</div>
        )}
      </div>

      {/* Task 2: debounced search input */}
      <div className="card">
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label htmlFor="trackingId">Enter Tracking ID</label>
          <input
            id="trackingId"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. SP-M5X2A1B2-WXYZ"
            autoComplete="off"
          />
          <p style={{ fontSize: '0.78rem', color: '#6b7280', marginTop: '0.3rem' }}>
            Results appear automatically after you stop typing (500ms debounce)
          </p>
        </div>
      </div>

      {/* Loading state */}
      {loading && (
        <div style={{ textAlign: 'center', padding: '1rem' }}>
          <span className="spinner"></span>
          <p style={{ color: '#6b7280', marginTop: '0.5rem', fontSize: '0.875rem' }}>
            Searching…
          </p>
        </div>
      )}

      {/* Error state */}
      {error && <div className="alert alert-error">{error}</div>}

      {/* Result */}
      {parcel && !loading && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
            <div>
              <h2 style={{ fontSize: '1rem', color: '#374151' }}>Parcel Details</h2>
              <code style={{ fontSize: '0.85rem', color: '#6b7280' }}>{parcel.trackingId}</code>
            </div>
            {/* Task 1: StatusBadge reused here */}
            <StatusBadge status={parcel.status} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <p style={{ fontSize: '0.78rem', color: '#6b7280', fontWeight: 600, marginBottom: '0.25rem' }}>
                SENDER
              </p>
              <p style={{ fontSize: '0.875rem' }}>{parcel.sender?.name}</p>
              <p style={{ fontSize: '0.8rem', color: '#6b7280' }}>{parcel.sender?.address}</p>
              <p style={{ fontSize: '0.8rem', color: '#6b7280' }}>{parcel.sender?.phone}</p>
            </div>
            <div>
              <p style={{ fontSize: '0.78rem', color: '#6b7280', fontWeight: 600, marginBottom: '0.25rem' }}>
                RECEIVER
              </p>
              <p style={{ fontSize: '0.875rem' }}>{parcel.receiver?.name}</p>
              <p style={{ fontSize: '0.8rem', color: '#6b7280' }}>{parcel.receiver?.address}</p>
              <p style={{ fontSize: '0.8rem', color: '#6b7280' }}>{parcel.receiver?.phone}</p>
            </div>
          </div>

          <div
            style={{
              marginTop: '1rem',
              paddingTop: '1rem',
              borderTop: '1px solid #e5e7eb',
              display: 'flex',
              gap: '2rem',
            }}
          >
            <div>
              <p style={{ fontSize: '0.78rem', color: '#6b7280' }}>WEIGHT</p>
              <p style={{ fontWeight: 600 }}>{parcel.weight} kg</p>
            </div>
            {/* Task 4: estimatedCost virtual field */}
            <div>
              <p style={{ fontSize: '0.78rem', color: '#6b7280' }}>EST. COST</p>
              <p style={{ fontWeight: 600 }}>₹{parcel.estimatedCost}</p>
            </div>
            <div>
              <p style={{ fontSize: '0.78rem', color: '#6b7280' }}>BOOKED</p>
              <p style={{ fontWeight: 600 }}>{new Date(parcel.createdAt).toLocaleDateString()}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default TrackParcel;
