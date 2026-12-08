// src/components/StatusBadge.jsx
// Task 1: Reusable component used in Dashboard (parcel list) and TrackParcel (single parcel)
// Renders a colour-coded badge based on parcel status

import React from 'react';

// Map each status to a colour
const statusColors = {
  booked: { background: '#dbeafe', color: '#1e40af' },
  'in-transit': { background: '#fef3c7', color: '#92400e' },
  'out-for-delivery': { background: '#ede9fe', color: '#5b21b6' },
  delivered: { background: '#dcfce7', color: '#166534' },
  cancelled: { background: '#fee2e2', color: '#991b1b' },
};

function StatusBadge({ status }) {
  const style = statusColors[status] || { background: '#f3f4f6', color: '#374151' };

  return (
    <span
      style={{
        ...style,
        padding: '0.2rem 0.65rem',
        borderRadius: '999px',
        fontSize: '0.78rem',
        fontWeight: 600,
        whiteSpace: 'nowrap',
      }}
    >
      {status}
    </span>
  );
}

export default StatusBadge;
