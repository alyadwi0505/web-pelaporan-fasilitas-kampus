import React, { useId, useState } from 'react';
import { Modal } from '../common/Modal';
import { UrgencyField } from './ReportUrgency';
import { api } from '../../services/api';
import { COMPLAINT_CATEGORIES, DEFAULT_URGENCY } from '../../services/reportLabels';
import { useToast } from '../../context/ToastContext';

export function ManageComplaintModal({ report, action, onClose, onSaved, onUnavailable }) {
  const canceling = action === 'cancel';
  const formId = useId();
  const { showToast } = useToast();
  const [category, setCategory] = useState(report.category);
  const [description, setDescription] = useState(report.description);
  const [urgency, setUrgency] = useState(report.urgency ?? DEFAULT_URGENCY);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const categories = [...new Set([report.category, ...COMPLAINT_CATEGORIES])];

  async function handleSubmit(event) {
    event.preventDefault();
    if (loading) return;

    if (!canceling && description.trim().length < 10) {
      setError('Deskripsi minimal 10 karakter.');
      return;
    }

    setError('');
    setLoading(true);
    try {
      const response = canceling ? await api.cancelComplaint(report.id) : await api.updateComplaint(report.id, {
        category,
        description: description.trim(),
        urgency,
      });
      showToast(response.message, 'success');
      onSaved(report.id, canceling ? null : response.data);
    } catch (err) {
      if ([403, 404, 422].includes(err.status) && !err.data?.errors) {
        showToast(err.message, 'error');
        onUnavailable();
      } else {
        setError(err.message || 'Perubahan keluhan gagal disimpan.');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal isOpen onClose={() => { if (!loading) onClose(); }}
      title={`${canceling ? 'Batalkan' : 'Edit'} Keluhan #${report.id}`} maxWidth="520px"
      footer={(
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={loading}>Kembali</button>
          <button className={`btn ${canceling ? 'btn-danger' : 'btn-primary'}`} type="submit" form={formId} disabled={loading}>
            {loading ? 'Menyimpan…' : canceling ? 'Ya, batalkan keluhan' : 'Simpan Perubahan'}
          </button>
        </>
      )}>
      <form id={formId} onSubmit={handleSubmit}>
        {canceling ? (
          <p>Keluhan kategori <strong>{report.category}</strong> akan dihapus dari riwayat. Tindakan ini tidak dapat dibatalkan.</p>
        ) : (
          <>
            <div className="form-group">
              <label className="form-label" htmlFor={`${formId}-category`}>Kategori laporan</label>
              <select className="form-control" id={`${formId}-category`} value={category}
                onChange={(event) => setCategory(event.target.value)} disabled={loading}>
                {categories.map((option) => <option key={option}>{option}</option>)}
              </select>
            </div>
            <UrgencyField value={urgency} onChange={setUrgency} disabled={loading} />
            <div className="form-group">
              <label className="form-label" htmlFor={`${formId}-description`}>Deskripsi keluhan</label>
              <textarea className="form-control" id={`${formId}-description`} rows={5} value={description}
                onChange={(event) => setDescription(event.target.value)} disabled={loading} maxLength={1000} />
            </div>
          </>
        )}
        {error && <p role="alert" className="form-error-msg">{error}</p>}
      </form>
    </Modal>
  );
}
