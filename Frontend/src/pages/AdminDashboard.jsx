import React, { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import { analytics } from '../services/analytics';
import { REPORT_STATUSES, REPORT_TYPES, reportLocation } from '../services/reportLabels';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { StatCard } from '../components/common/StatCard';
import { Badge } from '../components/common/Badge';
import { UrgencyBadge } from '../components/reports/ReportUrgency';
import { ReportDetailModal } from '../components/reports/ReportDetailModal';
import { StatusChangeModal } from '../components/reports/StatusChangeModal';
import {
  Search,
  Eye,
  Edit,
  Trash2,
  RefreshCw,
} from 'lucide-react';

const BUILDINGS = [
  'Gedung A (Teknik)',
  'Gedung B (MIPA)',
  'Gedung C (Ekonomi & Bisnis)',
  'Gedung D (Ilmu Budaya)',
  'Gedung Lab Terpadu',
  'Gedung Rektorat',
  'Perpustakaan Pusat',
  'Auditorium Utama',
];

export function AdminDashboard({ view = 'overview' }) {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [buildingFilter, setBuildingFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const [detailModalReport, setDetailModalReport] = useState(null);
  const [statusModalReport, setStatusModalReport] = useState(null);

  const { showToast } = useToast();
  const { token } = useAuth();

  const fetchReports = useCallback(async () => {
    try {
      const res = await api.getAllReports();
      setReports(res.data || []);
    } catch (err) {
      showToast(err.message || 'Gagal memuat data laporan admin.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const handleStatusUpdated = (updatedReport) => {
    setReports((prev) => prev.map((r) => (r.id === updatedReport.id ? { ...r, ...updatedReport } : r)));
  };

  const handleDeleteReport = async (report) => {
    const label = report.category || `#${report.id}`;
    if (!window.confirm(`Hapus laporan “${label}” secara permanen? Tindakan ini tidak dapat dibatalkan.`)) return;
    try {
      const response = await api.deleteReport(report.id);
      setReports((previous) => previous.filter((item) => item.id !== report.id));
      if (detailModalReport?.id === report.id) setDetailModalReport(null);
      showToast(response.message || 'Laporan berhasil dihapus.', 'success');
    } catch (error) {
      showToast(error.message || 'Gagal menghapus laporan.', 'error');
    }
  };

  // Stats computation
  const totalCount = reports.length;
  const diajukanCount = reports.filter((r) => r.status === 'Diajukan').length;
  const diverifikasiCount = reports.filter((r) => r.status === 'Diverifikasi').length;
  const diprosesCount = reports.filter((r) => r.status === 'Diproses').length;
  const selesaiCount = reports.filter((r) => r.status === 'Selesai').length;

  const countBy = (key) => reports.reduce((counts, report) => {
    const value = report[key] || 'Tidak dicantumkan';
    counts[value] = (counts[value] || 0) + 1;
    return counts;
  }, {});
  const buildingStats = Object.entries(countBy('gedung'))
    .filter(([name]) => name !== 'Tidak dicantumkan')
    .sort((a, b) => b[1] - a[1]);
  const categoryStats = Object.entries(countBy('category')).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const maxBuildingCount = Math.max(1, ...buildingStats.map(([, count]) => count));
  const maxCategoryCount = Math.max(1, ...categoryStats.map(([, count]) => count));

  // Search filter
  const searchLower = searchQuery.trim().toLowerCase();
  const filteredReports = reports.filter((r) => {
    const type = r.type || 'facility';
    if (typeFilter && typeFilter !== type) return false;
    if (statusFilter && statusFilter !== r.status) return false;
    if (buildingFilter && buildingFilter !== r.gedung) return false;

    const matchCategory = r.category?.toLowerCase().includes(searchLower);
    const matchLocation = reportLocation(r).toLowerCase().includes(searchLower);
    const matchReporter = r.user?.name?.toLowerCase().includes(searchLower) || r.user?.email?.toLowerCase().includes(searchLower);
    const matchDesc = r.description?.toLowerCase().includes(searchLower);
    return matchCategory || matchLocation || matchReporter || matchDesc;
  });

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="page-container">
      <div className="admin-page-heading">
        <div>
          <p className="admin-eyebrow">ADMINISTRASI KAMPUS</p>
          <h1>Ringkasan laporan</h1>
          <p className="admin-heading-description">Pantau laporan mahasiswa dan tindak lanjutnya.</p>
        </div>
        <button
          onClick={() => {
            setLoading(true);
            fetchReports();
          }}
          disabled={loading}
          className="btn btn-secondary"
        >
          <RefreshCw size={16} /> Segarkan
        </button>
      </div>

      {token?.startsWith('mock-token-') && (
        <p className="report-demo-notice">Mode demo. Data hanya tersimpan di browser ini.</p>
      )}

      {view === 'overview' && <>
      <section className="admin-summary" aria-label="Ringkasan laporan">
        <div className="admin-summary-item"><span>Total laporan</span><strong>{totalCount}</strong></div>
        <div className="admin-summary-item"><span>Menunggu verifikasi</span><strong>{diajukanCount}</strong></div>
        <div className="admin-summary-item"><span>Sedang ditangani</span><strong>{diverifikasiCount + diprosesCount}</strong></div>
        <div className="admin-summary-item"><span>Selesai</span><strong>{selesaiCount}</strong></div>
      </section>

      <section className="admin-analytics-grid" aria-label="Analisis laporan">
        <div className="admin-sheet-card">
          <div className="admin-sheet-heading"><div><h2>Laporan per gedung</h2><p>Jumlah laporan fasilitas berdasarkan lokasi</p></div><span>GEDUNG</span></div>
          {buildingStats.length ? <div className="admin-bars">
            {buildingStats.map(([name, count]) => <div className="admin-bar-row" key={name}>
              <span title={name}>{name}</span><div className="admin-bar-track"><i style={{ width: `${(count / maxBuildingCount) * 100}%` }} /></div><strong>{count}</strong>
            </div>)}
          </div> : <p className="admin-chart-empty">Belum ada data lokasi fasilitas.</p>}
        </div>
        <div className="admin-sheet-card">
          <div className="admin-sheet-heading"><div><h2>Kategori terbanyak</h2><p>Jenis masalah yang paling sering dilaporkan</p></div><span>KATEGORI</span></div>
          {categoryStats.length ? <div className="admin-bars">
            {categoryStats.map(([name, count]) => <div className="admin-bar-row" key={name}>
              <span title={name}>{name}</span><div className="admin-bar-track"><i style={{ width: `${(count / maxCategoryCount) * 100}%` }} /></div><strong>{count}</strong>
            </div>)}
          </div> : <p className="admin-chart-empty">Belum ada kategori laporan.</p>}
        </div>
      </section>
      </>}

      {view === 'reports' && <>
      {/* Filter and Search Bar */}
      <div className="card" style={{ marginBottom: '24px' }}>
        <div className="card-body" style={{ padding: '16px 20px' }}>
          <div className="admin-filters-grid">
            {/* Search */}
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <Search
                size={18}
                style={{
                  position: 'absolute',
                  left: '14px',
                  color: 'var(--text-muted)',
                  pointerEvents: 'none',
                }}
              />
              <input
                type="text"
                className="form-control"
                style={{ paddingLeft: '40px' }}
                aria-label="Cari laporan mahasiswa"
                placeholder="Cari pelapor, kategori, atau isi laporan"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <select
              className="form-control"
              aria-label="Filter jenis laporan"
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value);
                if (e.target.value === 'complaint') setBuildingFilter('');
              }}
            >
              <option value="">Semua jenis</option>
              {Object.entries(REPORT_TYPES).map(([type, label]) => (
                <option key={type} value={type}>{label}</option>
              ))}
            </select>

            {/* Filter Status */}
            <div>
              <select
                className="form-control"
                aria-label="Filter status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="">Semua status</option>
                {Object.entries(REPORT_STATUSES).map(([st, { label }]) => (
                  <option key={st} value={st}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            {/* Filter Building */}
            <div>
              <select
                className="form-control"
                aria-label="Filter gedung"
                value={buildingFilter}
                onChange={(e) => setBuildingFilter(e.target.value)}
                disabled={typeFilter === 'complaint'}
              >
                <option value="">Semua gedung</option>
                {BUILDINGS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Reports Table Card */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Daftar Seluruh Laporan Mahasiswa ({filteredReports.length})</h2>
          {(statusFilter || buildingFilter || typeFilter || searchQuery) && (
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setStatusFilter('');
                setBuildingFilter('');
                setTypeFilter('');
                setSearchQuery('');
              }}
            >
              Reset Filter
            </button>
          )}
        </div>

        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Pelapor</th>
                <th>Kategori</th>
                <th>Lokasi</th>
                <th>Status</th>
                <th>Waktu Masuk</th>
                <th style={{ textAlign: 'center' }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '36px', color: 'var(--text-muted)' }}>
                    Memuat data laporan...
                  </td>
                </tr>
              ) : filteredReports.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '48px', color: 'var(--text-muted)' }}>
                    Tidak ada laporan yang sesuai dengan filter.
                  </td>
                </tr>
              ) : (
                filteredReports.map((report) => (
                  <tr key={report.id}>
                    <td style={{ fontWeight: 700, color: 'var(--text-muted)' }}>#{report.id}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div
                          style={{
                            width: '28px',
                            height: '28px',
                            borderRadius: '50%',
                            background: 'var(--primary-100)',
                            color: 'var(--primary-700)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                          }}
                        >
                          {report.user?.name ? report.user.name.charAt(0).toUpperCase() : 'M'}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600 }}>{report.user?.name || 'Mahasiswa'}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            {report.user?.email || '-'}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{report.category}</div>
                      <div className="report-form-help">{REPORT_TYPES[report.type || 'facility']}</div>
                      <div
                        style={{
                          fontSize: '0.78rem',
                          color: 'var(--text-muted)',
                          maxWidth: '220px',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {report.description}
                      </div>
                    </td>
                    <td>
                      {reportLocation(report) || '—'}
                    </td>
                    <td>
                      <Badge status={report.status} />
                      {report.type === 'complaint' && <div className="report-urgency"><UrgencyBadge urgency={report.urgency} /></div>}
                    </td>
                    <td style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      {formatDate(report.created_at)}
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => {
                            analytics.capture('report_detail_viewed', {
                              scope: 'admin',
                              status: report.status,
                              category: report.category,
                            });
                            setDetailModalReport(report);
                          }}
                          title="Lihat detail laporan"
                        >
                          <Eye size={14} /> Detail
                        </button>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => handleDeleteReport(report)}
                          title="Hapus laporan"
                        >
                          <Trash2 size={14} /> Hapus
                        </button>
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => setStatusModalReport(report)}
                          title="Ubah Status Laporan"
                        >
                          <Edit size={14} /> Ubah Status
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      </>}



      {/* Report Detail Modal */}
      <ReportDetailModal
        isOpen={!!detailModalReport}
        onClose={() => setDetailModalReport(null)}
        report={detailModalReport}
      />

      {/* Change Status Modal */}
      <StatusChangeModal
        key={statusModalReport?.id}
        isOpen={!!statusModalReport}
        onClose={() => setStatusModalReport(null)}
        report={statusModalReport}
        onStatusUpdated={handleStatusUpdated}
      />
    </div>
  );
}
