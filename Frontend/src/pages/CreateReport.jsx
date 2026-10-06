import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import {
  UploadCloud,
  X,
  FileText,
  Building2,
  Layers,
  MapPin,
  Tag,
  ArrowLeft,
  Send,
  Loader2,
  AlertCircle,
} from 'lucide-react';

const CATEGORIES = [
  'AC & Ventilasi',
  'Fasilitas Kelas (Proyektor/Papan Tulis)',
  'Kelistrikan & Stop Kontak',
  'Furnitur & Meubelair (Meja/Kursi)',
  'Toilet & Sanitasi',
  'Komputer & Jaringan Internet',
  'Pintu, Jendela & Kunci',
  'Bangunan & Sarana Lainnya',
];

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

const FLOORS = ['Lantai 1', 'Lantai 2', 'Lantai 3', 'Lantai 4', 'Lantai 5', 'Lantai Rooftop / Luar'];

export function CreateReport() {
  const [formData, setFormData] = useState({
    category: '',
    gedung: '',
    lantai: '',
    ruangan: '',
    description: '',
    photo: null,
  });

  const [preview, setPreview] = useState(null);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleFile = (file) => {
    if (!file) return;

    // Check file type
    if (!['image/jpeg', 'image/png', 'image/jpg'].includes(file.type)) {
      setErrors((prev) => ({ ...prev, photo: 'File harus berformat JPG, JPEG, atau PNG.' }));
      return;
    }

    // Check size (2MB max)
    if (file.size > 2 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, photo: 'Ukuran foto maksimal 2MB.' }));
      return;
    }

    setFormData((prev) => ({ ...prev, photo: file }));
    setPreview(URL.createObjectURL(file));
    setErrors((prev) => ({ ...prev, photo: '' }));
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const removePhoto = () => {
    setFormData((prev) => ({ ...prev, photo: null }));
    if (preview) URL.revokeObjectURL(preview);
    setPreview(null);
  };

  const validate = () => {
    const errs = {};
    if (!formData.category) errs.category = 'Kategori fasilitas wajib dipilih.';
    if (!formData.gedung) errs.gedung = 'Gedung lokasi wajib dipilih.';
    if (!formData.lantai) errs.lantai = 'Lantai lokasi wajib dipilih.';
    if (!formData.ruangan.trim()) errs.ruangan = 'Nama/nomor ruangan wajib diisi.';
    if (!formData.description.trim()) {
      errs.description = 'Deskripsi kerusakan fasilitas wajib diisi.';
    } else if (formData.description.trim().length < 10) {
      errs.description = 'Deskripsi minimal 10 karakter.';
    }
    if (!formData.photo) errs.photo = 'Foto bukti kerusakan wajib dilampirkan.';

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      showToast('Harap lengkapi semua field yang berbintang merah.', 'warning');
      return;
    }

    setLoading(true);
    try {
      const data = new FormData();
      data.append('category', formData.category);
      data.append('gedung', formData.gedung);
      data.append('lantai', formData.lantai);
      data.append('ruangan', formData.ruangan.trim());
      data.append('description', formData.description.trim());
      data.append('photo', formData.photo);

      const res = await api.createReport(data);
      showToast(res.message || 'Laporan berhasil dibuat dan dikirim ke tim sarana.', 'success');
      navigate('/dashboard');
    } catch (err) {
      showToast(err.message || 'Gagal mengirim laporan. Periksa kembali isian form.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container" style={{ maxWidth: '860px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
        <div>
          <button
            onClick={() => navigate('/dashboard')}
            className="btn btn-ghost btn-sm"
            style={{ paddingLeft: 0, marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <ArrowLeft size={16} /> Kembali ke Dashboard
          </button>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-main)', letterSpacing: '-0.02em' }}>
            Buat Laporan Kerusakan Fasilitas
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Isi formulir berikut dengan teliti agar teknisi kampus dapat segera menindaklanjuti.
          </p>
        </div>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit} className="card-body">
          {/* Category */}
          <div className="form-group">
            <label className="form-label">
              <Tag size={15} style={{ display: 'inline', marginRight: '6px', verticalAlign: 'middle' }} />
              Kategori Fasilitas <span className="required">*</span>
            </label>
            <select
              className={`form-control ${errors.category ? 'error' : ''}`}
              value={formData.category}
              onChange={(e) => {
                setFormData({ ...formData, category: e.target.value });
                if (errors.category) setErrors({ ...errors, category: '' });
              }}
              disabled={loading}
            >
              <option value="">-- Pilih Kategori Kerusakan --</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            {errors.category && <div className="form-error-msg">{errors.category}</div>}
          </div>

          {/* Location 3-columns */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '16px',
            }}
          >
            <div className="form-group">
              <label className="form-label">
                <Building2 size={15} style={{ display: 'inline', marginRight: '6px', verticalAlign: 'middle' }} />
                Gedung <span className="required">*</span>
              </label>
              <select
                className={`form-control ${errors.gedung ? 'error' : ''}`}
                value={formData.gedung}
                onChange={(e) => {
                  setFormData({ ...formData, gedung: e.target.value });
                  if (errors.gedung) setErrors({ ...errors, gedung: '' });
                }}
                disabled={loading}
              >
                <option value="">-- Pilih Gedung --</option>
                {BUILDINGS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
              {errors.gedung && <div className="form-error-msg">{errors.gedung}</div>}
            </div>

            <div className="form-group">
              <label className="form-label">
                <Layers size={15} style={{ display: 'inline', marginRight: '6px', verticalAlign: 'middle' }} />
                Lantai <span className="required">*</span>
              </label>
              <select
                className={`form-control ${errors.lantai ? 'error' : ''}`}
                value={formData.lantai}
                onChange={(e) => {
                  setFormData({ ...formData, lantai: e.target.value });
                  if (errors.lantai) setErrors({ ...errors, lantai: '' });
                }}
                disabled={loading}
              >
                <option value="">-- Pilih Lantai --</option>
                {FLOORS.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
              {errors.lantai && <div className="form-error-msg">{errors.lantai}</div>}
            </div>

            <div className="form-group">
              <label className="form-label">
                <MapPin size={15} style={{ display: 'inline', marginRight: '6px', verticalAlign: 'middle' }} />
                Ruangan / Lokasi Spesifik <span className="required">*</span>
              </label>
              <input
                type="text"
                className={`form-control ${errors.ruangan ? 'error' : ''}`}
                placeholder="Contoh: Lab Komputer 301"
                value={formData.ruangan}
                onChange={(e) => {
                  setFormData({ ...formData, ruangan: e.target.value });
                  if (errors.ruangan) setErrors({ ...errors, ruangan: '' });
                }}
                disabled={loading}
              />
              {errors.ruangan && <div className="form-error-msg">{errors.ruangan}</div>}
            </div>
          </div>

          {/* Description */}
          <div className="form-group">
            <label className="form-label">
              <FileText size={15} style={{ display: 'inline', marginRight: '6px', verticalAlign: 'middle' }} />
              Deskripsi Kerusakan <span className="required">*</span>
            </label>
            <textarea
              className={`form-control ${errors.description ? 'error' : ''}`}
              rows={4}
              placeholder="Jelaskan secara rinci kondisi kerusakan, gejala yang terlihat, dan letak persisnya..."
              value={formData.description}
              onChange={(e) => {
                setFormData({ ...formData, description: e.target.value });
                if (errors.description) setErrors({ ...errors, description: '' });
              }}
              maxLength={1000}
              disabled={loading}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              {errors.description ? (
                <div className="form-error-msg">{errors.description}</div>
              ) : <span />}
              <div className="char-counter">{formData.description.length} / 1000 karakter</div>
            </div>
          </div>

          {/* Photo Upload with Drag & Drop & Preview */}
          <div className="form-group">
            <label className="form-label">
              Unggah Foto Bukti Kerusakan <span className="required">*</span> (Maks. 2MB, JPG/PNG)
            </label>

            {!preview ? (
              <div
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                style={{
                  border: dragActive ? '2px dashed var(--primary-600)' : '2px dashed var(--border-strong)',
                  background: dragActive ? 'var(--primary-50)' : 'var(--bg-subtle)',
                  borderRadius: 'var(--radius-lg)',
                  padding: '36px 20px',
                  textAlign: 'center',
                  cursor: 'pointer',
                  transition: 'all var(--transition-fast)',
                }}
                onClick={() => document.getElementById('photo-upload-input').click()}
              >
                <input
                  id="photo-upload-input"
                  type="file"
                  accept="image/jpeg,image/png,image/jpg"
                  style={{ display: 'none' }}
                  onChange={(e) => handleFile(e.target.files[0])}
                  disabled={loading}
                />
                <div
                  style={{
                    width: '52px',
                    height: '52px',
                    borderRadius: '50%',
                    background: 'var(--primary-100)',
                    color: 'var(--primary-600)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 12px',
                  }}
                >
                  <UploadCloud size={26} />
                </div>
                <p style={{ fontWeight: 600, color: 'var(--text-main)', fontSize: '0.95rem' }}>
                  Tarik dan lepaskan file foto di sini, atau <span style={{ color: 'var(--primary-600)' }}>klik untuk memilih</span>
                </p>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                  Format yang didukung: JPG, JPEG, PNG (Maksimal 2MB)
                </p>
              </div>
            ) : (
              <div
                style={{
                  position: 'relative',
                  display: 'inline-block',
                  borderRadius: 'var(--radius-lg)',
                  overflow: 'hidden',
                  border: '1px solid var(--border-light)',
                  boxShadow: 'var(--shadow-md)',
                }}
              >
                <img
                  src={preview}
                  alt="Preview Foto Kerusakan"
                  style={{ width: '100%', maxWidth: '380px', maxHeight: '260px', objectFit: 'cover' }}
                />
                <button
                  type="button"
                  onClick={removePhoto}
                  aria-label="Hapus foto"
                  style={{
                    position: 'absolute',
                    top: '10px',
                    right: '10px',
                    background: 'rgba(15, 23, 42, 0.75)',
                    color: 'white',
                    borderRadius: '50%',
                    width: '32px',
                    height: '32px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backdropFilter: 'blur(4px)',
                  }}
                >
                  <X size={18} />
                </button>
              </div>
            )}
            {errors.photo && <div className="form-error-msg">{errors.photo}</div>}
          </div>

          {/* Submit Actions */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '32px' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate('/dashboard')}
              disabled={loading}
            >
              Batal
            </button>
            <button
              type="submit"
              className="btn btn-primary btn-lg"
              disabled={loading}
              style={{ minWidth: '180px' }}
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" /> Mengirim Laporan...
                </>
              ) : (
                <>
                  <Send size={18} /> Kirim Laporan
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
