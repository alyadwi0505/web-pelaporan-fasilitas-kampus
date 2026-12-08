import React, { useId, useState } from 'react';
import { Modal } from '../common/Modal';
import { Badge } from '../common/Badge';
import { api } from '../../services/api';
import { analytics } from '../../services/analytics';
import { REPORT_STATUSES, REPORT_TYPES, reportLocation } from '../../services/reportLabels';
import { useToast } from '../../context/ToastContext';
import { Loader2 } from 'lucide-react';

const NOTE_MAX_LENGTH = 2000;

export function StatusChangeModal({ isOpen, onClose, report, onStatusUpdated }) {
  const [selectedStatus, setSelectedStatus] = useState(report?.status || 'Diajukan');
  const [note, setNote] = useState(report?.admin_note || '');
  const [noteError, setNoteError] = useState('');
  const [loading, setLoading] = useState(false);
  const formId = useId();
  const { showToast } = useToast();

  if (!report) return null;
  const location = reportLocation(report);
  const noteChanged = note.trim() !== (report.admin_note || '');
  const statusChanged = selectedStatus !== report.status;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading || (!noteChanged && !statusChanged)) return;
    setLoading(true);
    setNoteError('');

    try {
      const res = await api.updateReportStatus(report.id, {
        ...(statusChanged ? { status: selectedStatus } : {}),
        ...(noteChanged ? { admin_note: note.trim() || null } : {}),
      });
      if (statusChanged) {
        analytics.capture('report_status_updated', {
          from_status: report.status,
          to_status: selectedStatus,
          category: report.category,
          actor_role: 'admin',
        });
      }
      showToast(res.message || 'Perubahan laporan berhasil disimpan.', 'success');
      onStatusUpdated(res.data);
      onClose();
    } catch (err) {
      setNoteError(err.data?.errors?.admin_note?.[0] || '');
      showToast(err.message || 'Gagal menyimpan perubahan laporan.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Ubah Status Laporan #${report.id}`}
      maxWidth="520px"
      footer={
        <>
          <button className="btn btn-secondary" onClick={onClose} disabled={loading}>
            Batal
          </button>
          <button
            className="btn btn-primary"
            type="submit"
            form={formId}
            disabled={loading || (!noteChanged && !statusChanged)}
          >
            {loading ? (
              <>
                <Loader2 size={16} className="animate-spin" /> Menyimpan...
              </>
            ) : (
              'Simpan Perubahan'
            )}
          </button>
        </>
      }
    >
      <form id={formId} onSubmit={handleSubmit}>
        <div style={{ marginBottom: '16px' }}>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
            {REPORT_TYPES[report.type || 'facility']} · <strong style={{ color: 'var(--text-main)' }}>{report.category}</strong>
            {location && <span> · {location}</span>}
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {Object.entries(REPORT_STATUSES).map(([status, { description }]) => {
            const isSelected = selectedStatus === status;
            return (
              <label
                key={status}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '12px',
                  padding: '12px 14px',
                  borderRadius: 'var(--radius-md)',
                  border: isSelected ? '2px solid var(--primary-600)' : '1px solid var(--border-light)',
                  background: isSelected ? 'var(--primary-50)' : 'var(--bg-surface)',
                  cursor: 'pointer',
                  transition: 'all var(--transition-fast)',
                }}
              >
                <input
                  type="radio"
                  name="status"
                  value={status}
                  checked={isSelected}
                  disabled={loading}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  style={{ marginTop: '3px' }}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '2px' }}>
                    <Badge status={status} size="sm" />
                  </div>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{description}</p>
                </div>
              </label>
            );
          })}
        </div>

        <div className="form-group" style={{ marginTop: '20px', marginBottom: 0 }}>
          <label className="form-label" htmlFor={`${formId}-note`}>Keterangan admin (opsional)</label>
          <p id={`${formId}-note-help`} className="report-form-help">
            Mahasiswa pelapor dapat membaca keterangan ini di detail laporannya.
          </p>
          <textarea
            id={`${formId}-note`}
            className={`form-control ${noteError ? 'error' : ''}`}
            rows={4}
            maxLength={NOTE_MAX_LENGTH}
            value={note}
            onChange={(event) => {
              setNote(event.target.value);
              setNoteError('');
            }}
            placeholder="Contoh: Dosen berhalangan hadir karena agenda kampus. Kelas dilanjutkan lewat Zoom pukul 10.00."
            aria-describedby={`${formId}-note-help${noteError ? ` ${formId}-note-error` : ''}`}
            aria-invalid={Boolean(noteError)}
            disabled={loading}
          />
          {noteError && <p id={`${formId}-note-error`} className="form-error-msg">{noteError}</p>}
        </div>
      </form>
    </Modal>
  );
}
