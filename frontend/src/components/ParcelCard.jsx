// src/components/ParcelCard.jsx
// Task 1: Presentational component rendering parcel details, status colour-map pill, EXPRESS tag, and Cancel button

import React from 'react';

const STATUS_COLORS = {
  booked: { background: '#dbeafe', color: '#1e40af' },
  'in-transit': { background: '#ffedd5', color: '#9a3412' },
  'out-for-delivery': { background: '#ede9fe', color: '#5b21b6' },
  delivered: { background: '#dcfce7', color: '#166534' },
  cancelled: { background: '#f3f4f6', color: '#4b5563' },
};

function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const badgeStyle = STATUS_COLORS[status] || {
    background: '#f3f4f6',
    color: '#374151',
  };

  return (
    <div className="card">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '0.75rem',
          flexWrap: 'wrap',
          marginBottom: '0.75rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          <strong style={{ fontFamily: 'monospace', fontSize: '0.95rem' }}>{trackingId}</strong>
          {serviceType === 'express' && (
            <span
              style={{
                background: '#fef3c7',
                color: '#92400e',
                padding: '0.15rem 0.5rem',
                borderRadius: '4px',
                fontSize: '0.72rem',
                fontWeight: 700,
              }}
            >
              EXPRESS
            </span>
          )}
        </div>

        <span
          style={{
            ...badgeStyle,
            padding: '0.2rem 0.7rem',
            borderRadius: '999px',
            fontSize: '0.78rem',
            fontWeight: 600,
            whiteSpace: 'nowrap',
          }}
        >
          {status}
        </span>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
          gap: '0.75rem',
          fontSize: '0.875rem',
        }}
      >
        <div>
          <span style={{ color: '#6b7280', display: 'block', fontSize: '0.75rem' }}>
            Destination
          </span>
          <strong>{destinationCity}</strong>
        </div>
        <div>
          <span style={{ color: '#6b7280', display: 'block', fontSize: '0.75rem' }}>
            Weight
          </span>
          <strong>{weightKg} kg</strong>
        </div>
        <div>
          <span style={{ color: '#6b7280', display: 'block', fontSize: '0.75rem' }}>
            Service Type
          </span>
          <strong style={{ textTransform: 'capitalize' }}>{serviceType}</strong>
        </div>
        <div>
          <span style={{ color: '#6b7280', display: 'block', fontSize: '0.75rem' }}>
            Charge
          </span>
          <strong>₹{charge}</strong>
        </div>
      </div>

      {status === 'booked' && onCancel && (
        <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'flex-end' }}>
          <button
            type="button"
            className="btn btn-danger"
            style={{ padding: '0.35rem 0.9rem', fontSize: '0.82rem' }}
            onClick={() => onCancel(trackingId)}
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}

export default ParcelCard;
