// src/pages/BookParcelPage.jsx
// Task 1 & 2: Protected route (/book) — controlled inputs, derived charge estimate, POST /api/v1/parcels

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

function BookParcelPage() {
  const { token, role, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);

  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [serviceType, setServiceType] = useState('standard');

  const [error, setError] = useState('');
  const [bookedTrackingId, setBookedTrackingId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchHubs = async () => {
      try {
        const { data } = await axios.get(`${API}/hubs`);
        const list = data.hubs || [];
        setHubs(list);
        const firstOperational = list.find((h) => h.isOperational);
        if (firstOperational) {
          setOriginHubId(firstOperational._id);
        } else if (list.length > 0) {
          setOriginHubId(list[0]._id);
        }
      } catch {
        setError('Unable to load origin hubs.');
      } finally {
        setHubsLoading(false);
      }
    };

    fetchHubs();
  }, []);

  // Derived during render from weightKg and serviceType (not stored in separate state)
  const parsedWeight = Number(weightKg);
  const estimatedCharge =
    weightKg !== '' && !Number.isNaN(parsedWeight) && parsedWeight > 0
      ? Math.round((50 + 20 * parsedWeight) * (serviceType === 'express' ? 1.5 : 1))
      : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedTrackingId('');

    if (role !== 'customer') {
      setError('Only customer accounts can book parcels. Please register or sign in as a customer.');
      return;
    }

    if (!originHubId) {
      setError('Please select an origin hub');
      return;
    }
    if (!destinationCity.trim()) {
      setError('Destination city is required');
      return;
    }
    if (weightKg === '' || Number.isNaN(parsedWeight) || parsedWeight < 0.1 || parsedWeight > 30) {
      setError('Weight must be between 0.1 kg and 30 kg');
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await axios.post(
        `${API}/parcels`,
        {
          originHubId,
          destinationCity: destinationCity.trim(),
          weightKg: parsedWeight,
          serviceType,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setBookedTrackingId(data.parcel?.trackingId || '');
      setDestinationCity('');
      setWeightKg('');
      setServiceType('standard');
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setError(err.response?.data?.message || 'Booking failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container" style={{ marginTop: '1.5rem', maxWidth: '560px' }}>
      <div className="page-header">
        <h1>Book a Parcel</h1>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {bookedTrackingId && (
        <div className="alert alert-success">
          Parcel booked successfully! Tracking ID: <strong>{bookedTrackingId}</strong>
        </div>
      )}

      <div className="card">
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="originHubId">Origin Hub</label>
            <select
              id="originHubId"
              value={originHubId}
              onChange={(e) => setOriginHubId(e.target.value)}
              disabled={hubsLoading}
            >
              {hubs.length === 0 ? (
                <option value="">{hubsLoading ? 'Loading hubs…' : 'No hubs available'}</option>
              ) : (
                hubs.map((hub) => (
                  <option key={hub._id} value={hub._id}>
                    {hub.name} — {hub.city} ({hub.pincode})
                    {hub.isOperational ? '' : ' [Not Operational]'}
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="destinationCity">Destination City</label>
            <input
              id="destinationCity"
              type="text"
              value={destinationCity}
              onChange={(e) => setDestinationCity(e.target.value)}
              placeholder="e.g. Mumbai"
            />
          </div>

          <div className="form-group">
            <label htmlFor="weightKg">Weight (kg)</label>
            <input
              id="weightKg"
              type="number"
              step="0.1"
              min="0.1"
              max="30"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              placeholder="0.1 – 30 kg"
            />
          </div>

          <div className="form-group">
            <label htmlFor="serviceType">Service Type</label>
            <select
              id="serviceType"
              value={serviceType}
              onChange={(e) => setServiceType(e.target.value)}
            >
              <option value="standard">Standard</option>
              <option value="express">Express (1.5x)</option>
            </select>
          </div>

          <div className="alert alert-info">
            Estimated charge: ₹{estimatedCharge !== null ? estimatedCharge : '—'}
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting || hubsLoading}
            style={{ width: '100%' }}
          >
            {submitting ? 'Booking…' : 'Book Parcel'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default BookParcelPage;
