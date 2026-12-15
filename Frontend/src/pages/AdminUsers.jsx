import React, { useCallback, useEffect, useState } from 'react';
import { Users, Search, RefreshCw, Info, Pencil, Trash2 } from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { Modal } from '../components/common/Modal';

const emptyForm = { name: '', nim: '', role: 'mahasiswa' };

export function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [editingUser, setEditingUser] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const { showToast } = useToast();
  const { user: currentUser } = useAuth();

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.getAllUsers();
      setUsers(response.data || []);
    } catch (err) {
      setError(err.message || 'Gagal memuat data pengguna.');
      showToast(err.message || 'Gagal memuat data pengguna.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const query = search.trim().toLowerCase();
  const filteredUsers = users.filter((item) =>
    [item.name, item.nim, item.email, item.role].some((value) => value?.toLowerCase().includes(query))
  );
  const date = (value) => value ? new Date(value).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';

  const openEdit = (item) => {
    setEditingUser(item);
    setForm({ name: item.name || '', nim: item.nim || '', role: item.role || 'mahasiswa' });
  };

  const saveUser = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const response = await api.updateUser(editingUser.id, { ...form, nim: form.nim.trim() });
      setUsers((previous) => previous.map((item) => item.id === editingUser.id ? { ...item, ...response.data } : item));
      setEditingUser(null);
      showToast(response.message || 'Data pengguna diperbarui.', 'success');
    } catch (err) {
      showToast(err.message || 'Gagal memperbarui pengguna.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const removeUser = async (item) => {
    const warning = `Hapus akun ${item.name} (${item.nim || 'tanpa NIM'})? Semua laporan milik akun ini juga akan dihapus permanen.`;
    if (!window.confirm(warning)) return;
    setDeletingId(item.id);
    try {
      const response = await api.deleteUser(item.id);
      setUsers((previous) => previous.filter((user) => user.id !== item.id));
      showToast(response.message || 'Akun berhasil dihapus.', 'success');
    } catch (err) {
      showToast(err.message || 'Gagal menghapus pengguna.', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="page-container">
      <div className="admin-page-heading"><div><p className="admin-eyebrow">ADMINISTRASI KAMPUS</p><h1>Pengguna</h1><p className="admin-heading-description">Kelola akun mahasiswa dan pantau aktivitas akses.</p></div></div>
      <section className="admin-users-panel">
        <div className="admin-users-title"><div><h2>Daftar akun</h2><p>{users.length} akun terdaftar di sistem.</p></div><Users size={20} color="var(--primary-700)" /></div>
        <div style={{ padding: '16px 20px', display: 'flex', gap: 12, flexWrap: 'wrap', borderBottom: '1px solid var(--border-light)' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: 220 }}><Search size={17} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} /><input className="form-control" aria-label="Cari pengguna" placeholder="Cari nama, NIM, atau email" value={search} onChange={(e) => setSearch(e.target.value)} style={{ paddingLeft: 38 }} /></div>
          <button className="btn btn-secondary" onClick={fetchUsers} disabled={loading}><RefreshCw size={16} /> Segarkan</button>
        </div>
        {loading ? <p role="status" style={{ padding: 24, color: 'var(--text-muted)' }}>Memuat daftar pengguna...</p>
          : error ? <div style={{ padding: 24, display: 'flex', gap: 10, color: 'var(--text-muted)' }}><Info size={19} />{error}</div>
          : filteredUsers.length === 0 ? <p style={{ padding: 24, color: 'var(--text-muted)' }}>{search ? 'Tidak ada pengguna yang cocok.' : 'Belum ada akun pengguna.'}</p>
          : <div style={{ overflowX: 'auto' }}><table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead><tr style={{ background: 'var(--bg-subtle)', color: 'var(--text-muted)', fontSize: '.82rem' }}>{['Nama', 'NIM', 'Email', 'Peran', 'Jumlah laporan', 'Terdaftar', 'Aksi'].map((title) => <th key={title} style={{ padding: '12px 16px', fontWeight: 650, whiteSpace: 'nowrap' }}>{title}</th>)}</tr></thead>
            <tbody>{filteredUsers.map((item) => <tr key={item.id} style={{ borderTop: '1px solid var(--border-light)', color: 'var(--text-main)', fontSize: '.9rem' }}>
              <td style={{ padding: '14px 16px', fontWeight: 650, whiteSpace: 'nowrap' }}>{item.name}</td><td style={{ padding: '14px 16px' }}>{item.nim || '—'}</td><td style={{ padding: '14px 16px' }}>{item.email || '—'}</td><td style={{ padding: '14px 16px', textTransform: 'capitalize' }}>{item.role}</td><td style={{ padding: '14px 16px' }}>{item.reports_count}</td><td style={{ padding: '14px 16px', whiteSpace: 'nowrap' }}>{date(item.created_at)}</td>
              <td style={{ padding: '10px 16px', whiteSpace: 'nowrap' }}><div style={{ display: 'flex', gap: 8 }}><button className="btn btn-secondary btn-sm" onClick={() => openEdit(item)} aria-label={`Edit ${item.name}`}><Pencil size={14} /> Edit</button><button className="btn btn-ghost btn-sm" onClick={() => removeUser(item)} disabled={deletingId === item.id || item.id === currentUser?.id} aria-label={`Hapus ${item.name}`} title={item.id === currentUser?.id ? 'Akun yang sedang digunakan tidak dapat dihapus' : 'Hapus akun'}><Trash2 size={14} /> {deletingId === item.id ? 'Menghapus...' : 'Hapus'}</button></div></td>
            </tr>)}</tbody>
          </table></div>}
      </section>
      <Modal isOpen={!!editingUser} onClose={() => !saving && setEditingUser(null)} title="Edit pengguna" maxWidth="520px" footer={<><button className="btn btn-secondary" onClick={() => setEditingUser(null)} disabled={saving}>Batal</button><button className="btn btn-primary" type="submit" form="edit-user-form" disabled={saving}>{saving ? 'Menyimpan...' : 'Simpan perubahan'}</button></>}>
        <form id="edit-user-form" onSubmit={saveUser} style={{ display: 'grid', gap: 16 }}>
          <div><label className="form-label" htmlFor="user-name">Nama lengkap</label><input id="user-name" className="form-control" required maxLength={255} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          <div><label className="form-label" htmlFor="user-nim">NIM</label><input id="user-nim" className="form-control" required inputMode="numeric" minLength={8} maxLength={15} value={form.nim} onChange={(e) => setForm({ ...form, nim: e.target.value.replace(/\D/g, '').slice(0, 15) })} /></div>
          <div><label className="form-label" htmlFor="user-role">Peran</label><select id="user-role" className="form-control" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}><option value="mahasiswa">Mahasiswa</option><option value="admin">Admin</option></select></div>
          <p className="report-form-help">Mengubah peran menjadi Admin memberikan akses pengelolaan sistem kepada akun tersebut.</p>
        </form>
      </Modal>
    </div>
  );
}
