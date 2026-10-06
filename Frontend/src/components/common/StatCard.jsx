import React from 'react';

export function StatCard({ label, value, icon: Icon, accentColor = '#4f46e5', iconBg = '#eef2ff' }) {
  return (
    <div className="stat-card" style={{ '--card-accent': accentColor, '--icon-bg': iconBg, '--icon-color': accentColor }}>
      <div className="stat-info">
        <div className="stat-label">{label}</div>
        <div className="stat-value">{value}</div>
      </div>
      <div className="stat-icon-wrapper">
        {Icon && <Icon size={24} />}
      </div>
    </div>
  );
}
