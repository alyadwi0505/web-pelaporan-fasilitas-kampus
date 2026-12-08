import React from 'react';
import { REPORT_STATUSES } from '../../services/reportLabels';

export function Badge({ status, size = 'md' }) {
  const normStatus = (status || 'Diajukan').toLowerCase();

  return (
    <span className={`badge-status ${normStatus} ${size === 'sm' ? 'badge-sm' : ''}`}>
      <span className="badge-status-dot" />
      {REPORT_STATUSES[status || 'Diajukan']?.label || status}
    </span>
  );
}
