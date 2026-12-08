// src/pages/Login.jsx
// Task 1: Public route — controlled form with client-side validation
// Task 2: Measured render time with performance.now()

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

function Login() {
  // Task 2: measure component render time
  const renderStart = performance.now();

  const navigate = useNavigate();
  const { login, token } = useAuth();

  // Task 1: controlled form state
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);
  const [renderTime, setRenderTime] = useState(null);

  // If already logged in, redirect to dashboard
  useEffect(() => {
    if (token) navigate('/dashboard', { replace: true });
  }, [token, navigate]);

  // Task 2: record render time after first paint
  useEffect(() => {
    setRenderTime((performance.now() - renderStart).toFixed(2));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Task 1: controlled input handler
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' }); // clear field error on change
  };

  // Task 1: client-side validation
  const validate = () => {
    const newErrors = {};
    if (!form.email) newErrors.email = 'Email is required';
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) newErrors.email = 'Enter a valid email';
    if (!form.password) newErrors.password = 'Password is required';
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);
    try {
      const { data } = await axios.post(`${API}/auth/login`, form);
      login(data.token, data.user);
      navigate('/dashboard');
    } catch (err) {
      setServerError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: '420px', marginTop: '3rem' }}>
      <div className="card">
        <h1 style={{ fontSize: '1.4rem', marginBottom: '0.25rem' }}>Login</h1>
        <p style={{ color: '#6b7280', fontSize: '0.875rem', marginBottom: '1.25rem' }}>
          Welcome back to SwiftParcel
        </p>

        {/* Task 2: performance banner */}
        {renderTime && (
          <div className="perf-banner">⚡ Login page rendered in {renderTime} ms</div>
        )}

        {serverError && <div className="alert alert-error">{serverError}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="you@example.com"
              autoComplete="email"
            />
            {errors.email && (
              <span style={{ color: '#dc2626', fontSize: '0.8rem' }}>{errors.email}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="••••••"
              autoComplete="current-password"
            />
            {errors.password && (
              <span style={{ color: '#dc2626', fontSize: '0.8rem' }}>{errors.password}</span>
            )}
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            style={{ width: '100%' }}
          >
            {loading ? 'Logging in…' : 'Login'}
          </button>
        </form>

        <p style={{ marginTop: '1rem', fontSize: '0.875rem', textAlign: 'center' }}>
          No account? <Link to="/register">Register here</Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
