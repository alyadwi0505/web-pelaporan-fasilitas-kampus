import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ArrowRight, Loader2, Eye, EyeOff } from 'lucide-react';
import campusPhoto from '../assets/gedung-kampus.png';
import './Login.css';

export function Login() {
  const location = useLocation();
  const [nim, setNim] = useState(location.state?.nim || '');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const validate = () => {
    const errs = {};
    if (!nim.trim()) {
      errs.nim = 'NIM wajib diisi.';
    } else if (!/^\d{8,15}$/.test(nim.trim())) {
      errs.nim = 'NIM harus berupa 8–15 angka.';
    }

    if (!password) {
      errs.password = 'Password wajib diisi.';
    } else if (password.length < 6) {
      errs.password = 'Password minimal 6 karakter.';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const user = await login(nim.trim(), password, true);
      showToast(`Selamat datang kembali, ${user.name}!`, 'success');
      if (user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      showToast(err.message || 'Email atau password salah.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-page">
      <div className="login-layout">
        <div className="login-form-panel">
          {/* Brand Header */}
          <div style={{ textAlign: 'center', marginBottom: '28px' }}>
            <div
              style={{
                width: '56px',
                height: '56px',
                borderRadius: 'var(--radius-lg)',
                background: 'linear-gradient(135deg, var(--primary-600), var(--primary-800))',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                margin: '0 auto 16px',
                boxShadow: '0 8px 16px rgba(79, 70, 229, 0.3)',
              }}
            >
              <img src="/silafas-logo.svg" alt="Logo SILAFAS" width="34" height="34" />
            </div>
            <h1 style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--text-main)', letterSpacing: '-0.02em' }}>
              SILAFAS Kampus
            </h1>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginTop: '4px' }}>
              Portal Pengaduan Kampus
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label className="form-label">
                NIM <span className="required">*</span>
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="username"
                  className={`form-control ${errors.nim ? 'error' : ''}`}
                  placeholder="Contoh: 202601001"
                  value={nim}
                  onChange={(e) => {
                    setNim(e.target.value.replace(/\D/g, '').slice(0, 15));
                    if (errors.nim) setErrors({ ...errors, nim: '' });
                  }}
                  disabled={loading}
                />
              </div>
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
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors({ ...errors, password: '' });
                  }}
                  disabled={loading}
                />
                <button type="button" className="password-visibility-toggle" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}>
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && <div className="form-error-msg">{errors.password}</div>}
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              style={{ width: '100%', marginTop: '8px' }}
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" /> Memproses Masuk...
                </>
              ) : (
                <>
                  Masuk ke Sistem <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          {/* Register Link */}
          <div style={{ textAlign: 'center', marginTop: '20px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Belum punya akun mahasiswa?{' '}
            <Link to="/register" style={{ color: 'var(--primary-600)', fontWeight: 600 }}>
              Daftar di sini
            </Link>
          </div>
        </div>
        <div className="login-campus-photo">
          <img src={campusPhoto} alt="Gedung kampus" width="660" height="440" />
        </div>
      </div>
    </main>
  );
}
