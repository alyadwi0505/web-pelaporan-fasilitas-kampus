import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import { User, Lock, ArrowRight, Loader2, Eye, EyeOff } from 'lucide-react';

export function Register() {
  const [formData, setFormData] = useState({
    name: '',
    nim: '',
    password: '',
    password_confirmation: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirmation, setShowPasswordConfirmation] = useState(false);

  const { showToast } = useToast();
  const navigate = useNavigate();

  const validate = () => {
    const errs = {};
    if (!formData.name.trim()) errs.name = 'Nama lengkap wajib diisi.';
    if (!formData.nim.trim()) {
      errs.nim = 'NIM wajib diisi.';
    } else if (!/^\d{8,15}$/.test(formData.nim.trim())) {
      errs.nim = 'NIM harus berupa 8–15 angka.';
    }

    if (!formData.password) {
      errs.password = 'Password wajib diisi.';
    } else if (formData.password.length < 8) {
      errs.password = 'Password minimal 8 karakter.';
    }

    if (formData.password !== formData.password_confirmation) {
      errs.password_confirmation = 'Konfirmasi password tidak cocok.';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const res = await api.register({
        name: formData.name,
        nim: formData.nim.trim(),
        password: formData.password,
        password_confirmation: formData.password_confirmation,
      }, true);
      showToast(res.message || 'Pendaftaran berhasil! Silakan masuk dengan akun baru Anda.', res.demo ? 'info' : 'success');
      navigate('/login', { state: { nim: formData.nim.trim() } });
    } catch (err) {
      showToast(err.message || 'Registrasi gagal. Periksa kembali data pendaftaranmu.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'radial-gradient(circle at top right, #312e81, #0f172a 60%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 16px',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '480px',
          background: 'rgba(255, 255, 255, 0.96)',
          backdropFilter: 'blur(16px)',
          borderRadius: 'var(--radius-xl)',
          padding: '36px 32px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.35)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div
            style={{
              width: '52px',
              height: '52px',
              borderRadius: 'var(--radius-lg)',
              background: 'linear-gradient(135deg, var(--primary-600), var(--primary-800))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              margin: '0 auto 14px',
            }}
          >
            <img src="/silafas-logo.svg" alt="Logo SILAFAS" width="32" height="32" />
          </div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-main)' }}>
            Daftar Akun Mahasiswa
          </h1>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            Daftarkan diri Anda untuk mulai melaporkan kendala kampus
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label className="form-label">
              Nama Lengkap <span className="required">*</span>
            </label>
            <input
              type="text"
              className={`form-control ${errors.name ? 'error' : ''}`}
              placeholder="Contoh: Ahmad Fauzan"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              disabled={loading}
            />
            {errors.name && <div className="form-error-msg">{errors.name}</div>}
          </div>

          <div className="form-group">
            <label className="form-label">
              NIM <span className="required">*</span>
            </label>
            <input
              type="text"
              inputMode="numeric"
              autoComplete="username"
              className={`form-control ${errors.nim ? 'error' : ''}`}
              placeholder="Contoh: 202601001"
              value={formData.nim}
              onChange={(e) => setFormData({ ...formData, nim: e.target.value.replace(/\D/g, '').slice(0, 15) })}
              disabled={loading}
            />
            {errors.nim && <div className="form-error-msg">{errors.nim}</div>}
          </div>

          <div className="form-group">
            <label className="form-label">
              Kata Sandi <span className="required">*</span>
            </label>
            <div className="password-input-wrap">
              <input
                type={showPassword ? 'text' : 'password'}
                className={`form-control ${errors.password ? 'error' : ''}`}
                placeholder="Minimal 8 karakter"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                disabled={loading}
              />
              <button type="button" className="password-visibility-toggle" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}>
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors.password && <div className="form-error-msg">{errors.password}</div>}
          </div>

          <div className="form-group">
            <label className="form-label">
              Konfirmasi Kata Sandi <span className="required">*</span>
            </label>
            <div className="password-input-wrap">
              <input
                type={showPasswordConfirmation ? 'text' : 'password'}
                className={`form-control ${errors.password_confirmation ? 'error' : ''}`}
                placeholder="Ulangi kata sandi"
                value={formData.password_confirmation}
                onChange={(e) => setFormData({ ...formData, password_confirmation: e.target.value })}
                disabled={loading}
              />
              <button type="button" className="password-visibility-toggle" onClick={() => setShowPasswordConfirmation((visible) => !visible)} aria-label={showPasswordConfirmation ? 'Sembunyikan konfirmasi kata sandi' : 'Lihat konfirmasi kata sandi'}>
                {showPasswordConfirmation ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors.password_confirmation && (
              <div className="form-error-msg">{errors.password_confirmation}</div>
            )}
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-lg"
            style={{ width: '100%', marginTop: '8px' }}
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin" /> Mendaftarkan...
              </>
            ) : (
              <>
                Daftar Sekarang <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '20px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          Sudah punya akun?{' '}
          <Link to="/login" style={{ color: 'var(--primary-600)', fontWeight: 600 }}>
            Masuk ke Akun
          </Link>
        </div>
      </div>
    </div>
  );
}
