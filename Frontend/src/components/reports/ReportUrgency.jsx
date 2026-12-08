import React, { useId } from 'react';
import { DEFAULT_URGENCY, REPORT_URGENCIES } from '../../services/reportLabels';

const URGENCY_COLORS = { Rendah: 'diverifikasi', Sedang: 'diajukan', Tinggi: 'urgency-high' };

export function UrgencyBadge({ urgency = DEFAULT_URGENCY }) {
  return <span className={`badge-status ${URGENCY_COLORS[urgency]}`}>Urgensi {urgency}</span>;
}

export function UrgencyField({ value, onChange, disabled, error }) {
  const id = useId();

  return (
    <div className="form-group">
      <label className="form-label" htmlFor={id}>Tingkat Urgensi</label>
      <select id={id} className={`form-control ${error ? 'error' : ''}`} value={value}
        onChange={(event) => onChange(event.target.value)} disabled={disabled}
        aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined}>
        {REPORT_URGENCIES.map((urgency) => <option key={urgency}>{urgency}</option>)}
      </select>
      {error && <p id={`${id}-error`} className="form-error-msg">{error}</p>}
    </div>
  );
}
