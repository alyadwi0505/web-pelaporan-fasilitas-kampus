import React from 'react';
import { Modal } from '../common/Modal';
import { Badge } from '../common/Badge';
import { ReportTimeline } from './ReportTimeline';
import { UrgencyBadge } from './ReportUrgency';
import { REPORT_STATUSES, REPORT_TYPES, reportLocation } from '../../services/reportLabels';
import { MapPin, Calendar, User, FileText, Image as ImageIcon } from 'lucide-react';

export function ReportDetailModal({ isOpen, onClose, report }) {
  if (!report) return null;
  const location = reportLocation(report);

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Detail Laporan #${report.id}`}
      maxWidth="700px"
      footer={
        <button className="btn btn-secondary" onClick={onClose}>
          Tutup
        </button>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {/* Status Tracker */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>Progres Laporan</span>
            <Badge status={report.status} />
          </div>
          <ReportTimeline currentStatus={report.status} />
          <p className="report-form-help">{REPORT_STATUSES[report.status]?.description}</p>
          {report.type === 'complaint' && <div className="report-urgency"><UrgencyBadge urgency={report.urgency} /></div>}
        </div>

        {report.admin_note && (
          <section style={{ padding: '14px 16px', borderRadius: 'var(--radius-md)', background: 'var(--primary-50)', border: '1px solid var(--primary-100)' }}>
            <h3 style={{ fontSize: '0.9rem', color: 'var(--primary-700)', marginBottom: '6px' }}>Keterangan admin</h3>
            <p style={{ fontSize: '0.92rem', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{report.admin_note}</p>
          </section>
        )}

        {/* Location Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '12px',
            background: 'var(--bg-subtle)',
            padding: '16px',
            borderRadius: 'var(--radius-md)',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)', fontSize: '0.78rem', fontWeight: 600 }}>
              <FileText size={15} aria-hidden="true" /> {REPORT_TYPES[report.type || 'facility']}
            </div>
            <div style={{ fontWeight: 600, color: 'var(--primary-700)', marginTop: '2px' }}>{report.category}</div>
          </div>
          {location && (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)', fontSize: '0.78rem', fontWeight: 600 }}>
                <MapPin size={15} aria-hidden="true" /> Lokasi
              </div>
              <div style={{ fontWeight: 600, color: 'var(--text-main)', marginTop: '2px' }}>{location}</div>
            </div>
          )}
        </div>

        {/* Reporter info if present */}
        {report.user && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 16px', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'var(--primary-100)', color: 'var(--primary-700)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <User size={18} />
            </div>
            <div>
              <div style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-main)' }}>{report.user.name}</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{report.user.email} (Pelapor)</div>
            </div>
          </div>
        )}

        {/* Description */}
        <div>
          <h4 style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '6px' }}>
            Deskripsi Laporan
          </h4>
          <div
            style={{
              padding: '14px',
              borderRadius: 'var(--radius-md)',
              background: '#ffffff',
              border: '1px solid var(--border-light)',
              fontSize: '0.92rem',
              color: 'var(--text-main)',
              lineHeight: 1.6,
              whiteSpace: 'pre-wrap',
              overflowWrap: 'anywhere',
            }}
          >
            {report.description}
          </div>
        </div>

        {/* Photo Evidence */}
        {report.photo_url && (
          <div>
            <h4 style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <ImageIcon size={16} /> Foto Laporan
            </h4>
            <div
              style={{
                borderRadius: 'var(--radius-lg)',
                overflow: 'hidden',
                border: '1px solid var(--border-light)',
                maxHeight: '320px',
                background: '#0f172a',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <img
                src={report.photo_url}
                alt="Foto yang dilampirkan pada laporan"
                style={{ width: '100%', height: '100%', objectFit: 'contain', maxHeight: '320px' }}
              />
            </div>
          </div>
        )}

        {/* Timestamps */}
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
          <Calendar size={14} aria-hidden="true" />
          <span>Dikirim {formatDate(report.created_at)}</span>
          {report.updated_at && <span>· Terakhir diperbarui {formatDate(report.updated_at)}</span>}
        </div>
      </div>
    </Modal>
  );
}
