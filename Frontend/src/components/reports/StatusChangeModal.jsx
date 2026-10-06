import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Badge } from '../common/Badge';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { CheckCircle2, Loader2 } from 'lucide-react';

const STATUS_OPTIONS = [
  { value: 'Diajukan', desc: 'Laporan baru masuk dan menunggu peninjauan.' },
  { value: 'Diverifikasi', desc: 'Laporan telah diverifikasi oleh petugas sarana.' },
  { value: 'Diproses', desc: 'Perbaikan / teknisi sedang melakukan pengerjaan.' },
  { value: 'Selesai', desc: 'Kerusakan telah selesai ditangani dan fasilitas normal.' },
];

export function StatusChangeModal({ isOpen, onClose, report, onStatusUpdated }) {
  const [selectedStatus, setSelectedStatus] = useState(report?.status || 'Diajukan');
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();

  if (!report) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await api.updateReportStatus(report.id, selectedStatus);
      showToast(res.message || 'Status laporan berhasil diperbarui.', 'success');
      onStatusUpdated(res.data || { ...report, status: selectedStatus });
      onClose();
    } catch (err) {
      showToast(err.message || 'Gagal memperbarui status laporan.', 'error');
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
            onClick={handleSubmit}
            disabled={loading || selectedStatus === report.status}
          >
            {loading ? (
              <>
                <Loader2 size={16} className="animate-spin" /> Menyimpan...
              </>
            ) : (
              'Simpan Status'
            )}
          </button>
        </>
      }
    >
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '16px' }}>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
            Fasilitas: <strong style={{ color: 'var(--text-main)' }}>{report.category}</strong> di{' '}
            <strong style={{ color: 'var(--text-main)' }}>
              {report.gedung} - {report.ruangan}
            </strong>
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {STATUS_OPTIONS.map((opt) => {
            const isSelected = selectedStatus === opt.value;
            return (
              <label
                key={opt.value}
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
                  value={opt.value}
                  checked={isSelected}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  style={{ marginTop: '3px' }}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '2px' }}>
                    <Badge status={opt.value} size="sm" />
                  </div>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{opt.desc}</p>
                </div>
              </label>
            );
          })}
        </div>
      </form>
    </Modal>
  );
}
