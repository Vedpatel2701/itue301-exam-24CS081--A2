// src/pages/LoginPage.jsx
// Task 1: Public route (/) — controlled Login and Customer Registration form

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

function LoginPage() {
  const navigate = useNavigate();
  const { login, token, role } = useAuth();

  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (token) {
      navigate(role === 'agent' ? '/agent' : '/my-parcels', { replace: true });
    }
  }, [token, role, navigate]);

  const toggleMode = () => {
    setIsRegisterMode((prev) => !prev);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (isRegisterMode && !name.trim()) {
      setError('Name is required');
      return;
    }

    if (!email.trim() || !password) {
      setError('Email and password are required');
      return;
    }

    if (isRegisterMode && password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      const endpoint = isRegisterMode ? `${API}/auth/register` : `${API}/auth/login`;
      const payload = isRegisterMode
        ? {
            name: name.trim(),
            email: email.trim(),
            password,
            phone: phone.trim() || undefined,
          }
        : {
            email: email.trim(),
            password,
          };

      const { data } = await axios.post(endpoint, payload);
      login(data.token, data.customer);
      navigate(data.customer?.role === 'agent' ? '/agent' : '/my-parcels', {
        replace: true,
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          (isRegisterMode ? 'Registration failed. Please try again.' : 'Login failed. Please try again.')
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: '420px', marginTop: '3rem' }}>
      <div className="card">
        <h1 style={{ fontSize: '1.4rem', marginBottom: '0.25rem' }}>
          {isRegisterMode ? 'Customer Registration' : 'Login'}
        </h1>
        <p style={{ color: '#6b7280', fontSize: '0.875rem', marginBottom: '1.25rem' }}>
          {isRegisterMode
            ? 'Create a customer account to book and track parcels'
            : 'Sign in to SwiftParcel'}
        </p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} noValidate>
          {isRegisterMode && (
            <>
              <div className="form-group">
                <label htmlFor="name">Full Name</label>
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  autoComplete="name"
                />
              </div>

              <div className="form-group">
                <label htmlFor="phone">Phone (optional)</label>
                <input
                  id="phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-digit phone number"
                  autoComplete="tel"
                />
              </div>
            </>
          )}

          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={isRegisterMode ? 'Min. 6 characters' : '••••••'}
              autoComplete={isRegisterMode ? 'new-password' : 'current-password'}
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            style={{ width: '100%' }}
          >
            {loading
              ? isRegisterMode
                ? 'Creating account…'
                : 'Logging in…'
              : isRegisterMode
              ? 'Register as Customer'
              : 'Login'}
          </button>
        </form>

        <p style={{ marginTop: '1rem', fontSize: '0.875rem', textAlign: 'center', color: '#4b5563' }}>
          {isRegisterMode ? 'Already have an account?' : 'New customer?'}{' '}
          <button
            type="button"
            onClick={toggleMode}
            style={{
              background: 'none',
              border: 'none',
              color: '#2563eb',
              fontWeight: 600,
              padding: 0,
              fontSize: 'inherit',
            }}
          >
            {isRegisterMode ? 'Sign in' : 'Create a customer account'}
          </button>
        </p>
      </div>
    </div>
  );
}

export default LoginPage;
