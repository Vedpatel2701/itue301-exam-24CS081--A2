// src/pages/BookParcel.jsx
// Task 1: Protected route — controlled form with validation
// Task 2: Lazy-loaded, measures render time

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Initial empty form state
const emptyForm = {
  senderName: '',
  senderAddress: '',
  senderPhone: '',
  receiverName: '',
  receiverAddress: '',
  receiverPhone: '',
  weight: '',
  description: '',
};

function BookParcel() {
  const renderStart = performance.now();

  const navigate = useNavigate();
  const { token } = useAuth();

  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [renderTime, setRenderTime] = useState(null);

  useEffect(() => {
    setRenderTime((performance.now() - renderStart).toFixed(2));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
  };

  // Task 1: client-side validation
  const validate = () => {
    const e = {};
    if (!form.senderName.trim()) e.senderName = 'Sender name is required';
    if (!form.senderAddress.trim()) e.senderAddress = 'Sender address is required';
    if (!/^\d{10}$/.test(form.senderPhone)) e.senderPhone = 'Enter valid 10-digit phone';

    if (!form.receiverName.trim()) e.receiverName = 'Receiver name is required';
    if (!form.receiverAddress.trim()) e.receiverAddress = 'Receiver address is required';
    if (!/^\d{10}$/.test(form.receiverPhone)) e.receiverPhone = 'Enter valid 10-digit phone';

    const w = Number(form.weight);
    if (!form.weight) e.weight = 'Weight is required';
    else if (isNaN(w) || w < 0.1 || w > 100) e.weight = 'Weight must be between 0.1 and 100 kg';

    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    setSuccess('');

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);
    try {
      const payload = {
        sender: {
          name: form.senderName,
          address: form.senderAddress,
          phone: form.senderPhone,
        },
        receiver: {
          name: form.receiverName,
          address: form.receiverAddress,
          phone: form.receiverPhone,
        },
        weight: Number(form.weight),
        description: form.description,
      };

      const { data } = await axios.post(`${API}/parcels`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setSuccess(`Parcel booked! Tracking ID: ${data.parcel.trackingId}`);
      setForm(emptyForm); // reset form

      // Navigate to dashboard after short delay
      setTimeout(() => navigate('/dashboard'), 2000);
    } catch (err) {
      setServerError(err.response?.data?.message || 'Booking failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Helper: render a form field
  const Field = ({ name, label, type = 'text', placeholder }) => (
    <div className="form-group">
      <label htmlFor={name}>{label}</label>
      <input
        id={name}
        type={type}
        name={name}
        value={form[name]}
        onChange={handleChange}
        placeholder={placeholder}
      />
      {errors[name] && (
        <span style={{ color: '#dc2626', fontSize: '0.8rem' }}>{errors[name]}</span>
      )}
    </div>
  );

  return (
    <div className="container" style={{ marginTop: '1.5rem', maxWidth: '640px' }}>
      <div className="page-header">
        <h1>Book a Parcel</h1>
      </div>

      {renderTime && (
        <div className="perf-banner">⚡ BookParcel page rendered in {renderTime} ms</div>
      )}

      {serverError && <div className="alert alert-error">{serverError}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <form onSubmit={handleSubmit} noValidate>
        {/* Sender Section */}
        <div className="card">
          <h2 style={{ fontSize: '1rem', marginBottom: '1rem', color: '#374151' }}>
            Sender Details
          </h2>
          <Field name="senderName" label="Sender Name" placeholder="John Doe" />
          <Field name="senderAddress" label="Sender Address" placeholder="123 Main St, City" />
          <Field name="senderPhone" label="Sender Phone" placeholder="10-digit number" />
        </div>

        {/* Receiver Section */}
        <div className="card">
          <h2 style={{ fontSize: '1rem', marginBottom: '1rem', color: '#374151' }}>
            Receiver Details
          </h2>
          <Field name="receiverName" label="Receiver Name" placeholder="Jane Smith" />
          <Field name="receiverAddress" label="Receiver Address" placeholder="456 Elm St, City" />
          <Field name="receiverPhone" label="Receiver Phone" placeholder="10-digit number" />
        </div>

        {/* Parcel Info */}
        <div className="card">
          <h2 style={{ fontSize: '1rem', marginBottom: '1rem', color: '#374151' }}>
            Parcel Information
          </h2>
          <Field name="weight" label="Weight (kg)" type="number" placeholder="e.g. 2.5" />
          <div className="form-group">
            <label htmlFor="description">Description (optional)</label>
            <textarea
              id="description"
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Brief description of contents"
              rows={3}
              style={{
                width: '100%',
                padding: '0.5rem 0.75rem',
                border: '1px solid #d1d5db',
                borderRadius: '6px',
                resize: 'vertical',
              }}
            />
          </div>

          {/* Live cost estimate */}
          {form.weight && !isNaN(Number(form.weight)) && Number(form.weight) > 0 && (
            <div className="alert alert-info">
              💰 Estimated cost: ₹{(50 + Number(form.weight) * 30).toFixed(2)}
            </div>
          )}
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={loading}
          style={{ width: '100%' }}
        >
          {loading ? 'Booking…' : 'Confirm Booking'}
        </button>
      </form>
    </div>
  );
}

export default BookParcel;
