import React from 'react';

export function Badge({ status, size = 'md' }) {
  const normStatus = (status || 'Diajukan').toLowerCase();

  return (
    <span className={`badge-status ${normStatus} ${size === 'sm' ? 'badge-sm' : ''}`}>
      <span className="badge-status-dot" />
      {status || 'Diajukan'}
    </span>
  );
}
