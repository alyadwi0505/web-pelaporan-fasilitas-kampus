# 🖥️ GitHub Issues - FRONTEND DEVELOPER
Project: **Web Pelaporan Kerusakan Fasilitas Kampus**

Gunakan template di bawah ini untuk membuat **GitHub Issues** bagi **Frontend Developer**.

---

### 📌 Issue #1: [FE-01] Setup Layout, Router & Components Base

**Title:** `[FE] Setup Project Structure, Routing & Component Base`  
**Assignee:** `@frontend-dev`  
**Labels:** `frontend`, `setup`, `infrastructure`

#### 📝 Deskripsi
Setup struktur folder project, penanganan routing, tema/styling base, serta komponen umum yang akan digunakan di seluruh halaman.

#### 🎯 Acceptance Criteria
- [ ] Inisialisasi framework / setup router (Login, Dashboard Mahasiswa, Form Laporan, Dashboard Admin).
- [ ] Buat reusable UI components:
  - Header / Navbar (User Profile Info + Logout Button)
  - Sidebar Navigasi
  - Button, Input Field, Select Dropdown, Modal, Badge Status
- [ ] Setup Toast Notification untuk alert sukses / error API.

---

### 📌 Issue #2: [FE-02 & FE-03] Halaman Login & Integration Auth

**Title:** `[FE] Halaman Login & Protected Route Auth`  
**Assignee:** `@frontend-dev`  
**Labels:** `frontend`, `auth`, `ui/ux`

#### 📝 Deskripsi
Buat tampilan halaman Login, form validation, simpan token JWT di LocalStorage/Cookie, serta atur proteksi halaman berdasarkan login & role pengguna.

#### 🎯 Acceptance Criteria
- [ ] Halaman Login responsive (Form Email & Password).
- [ ] Client-side validation (format email, password required).
- [ ] Hubungkan form dengan `POST /api/auth/login`.
- [ ] Simpan token & user role.
- [ ] Protected route: Mahasiswa tidak bisa buka halaman Admin, User yang belum login otomatis dipindah ke `/login`.

---

### 📌 Issue #3: [FE-04] Form Pelaporan Kerusakan Fasilitas

**Title:** `[FE] Form Pelaporan Kerusakan & Upload Foto`  
**Assignee:** `@frontend-dev`  
**Labels:** `frontend`, `ui/ux`, `feature`

#### 📝 Deskripsi
Buat halaman / form pelaporan kerusakan fasilitas kampus lengkap dengan dropdown lokasi, deskripsi, upload foto preview, dan kirim data ke API Backend.

#### 🎯 Acceptance Criteria
- [ ] Form memuat input:
  - Kategori Fasilitas (Select)
  - Gedung (Select / Input)
  - Lantai (Select / Input)
  - Ruangan (Input Text)
  - Deskripsi Kerusakan (Textarea with char count)
  - Upload Foto (Drag & Drop / File input with image preview)
- [ ] Validasi form client-side (semua field required).
- [ ] Loading state saat tombol submit ditekan.
- [ ] Integrasi dengan API `POST /api/reports`.
- [ ] Toast notification saat laporan berhasil/gagal dikirim.

#### 💡 Code Example Reference (React/Vite Component snippet)
```jsx
import React, { useState } from 'react';

export function ReportForm() {
  const [formData, setFormData] = useState({
    category: '',
    gedung: '',
    lantai: '',
    ruangan: '',
    description: '',
    photo: null
  });
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData({ ...formData, photo: file });
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const body = new FormData();
    Object.keys(formData).forEach(key => body.append(key, formData[key]));

    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` },
        body
      });
      const data = await res.json();
      if (res.ok) alert('Laporan berhasil dikirim!');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="report-form">
      <h3>Buat Laporan Kerusakan</h3>
      {/* Form Fields */}
      <input 
        type="file" 
        accept="image/*" 
        onChange={handleFileChange} 
        required 
      />
      {preview && <img src={preview} alt="Preview" width="200" />}
      <button type="submit" disabled={loading}>
        {loading ? 'Mengirim...' : 'Kirim Laporan'}
      </button>
    </form>
  );
}
```

---

### 📌 Issue #4: [FE-05] Dashboard Mahasiswa & Status Tracking

**Title:** `[FE] Halaman Dashboard Mahasiswa & Riwayat Laporan`  
**Assignee:** `@frontend-dev`  
**Labels:** `frontend`, `dashboard`

#### 📝 Deskripsi
Buat tampilan Dashboard Mahasiswa untuk menampilkan statistik ringkas laporan milik mahasiswa tersebut dan daftar kartu/tabel status laporan.

#### 🎯 Acceptance Criteria
- [ ] Tampilkan Card Stat (Total Laporan, Diproses, Selesai).
- [ ] Tampilkan List / Grid Card Laporan Saya.
- [ ] Badge status warna yang jelas:
  - 🟡 `Diajukan` (Kuning/Warning)
  - 🔵 `Diverifikasi` (Biru Info)
  - 🟣 `Diproses` (Ungu/Primary)
  - 🟢 `Selesai` (Hijau/Success)
- [ ] Tombol "Lihat Detail" untuk melihat rincian laporan & bukti foto.
- [ ] Integrasi dengan API `GET /api/reports/my-reports`.

---

### 📌 Issue #5: [FE-06] Dashboard Admin & Pengelolaan Laporan

**Title:** `[FE] Dashboard Admin - Filter, Detail & Update Status`  
**Assignee:** `@frontend-dev`  
**Labels:** `frontend`, `admin`, `dashboard`

#### 📝 Deskripsi
Buat halaman Dashboard Admin tempat petugas melihat seluruh laporan mahasiswa, memfilter berdasarkan gedung/status, dan merubah status laporan.

#### 🎯 Acceptance Criteria
- [ ] Table View seluruh laporan mahasiswa.
- [ ] Filter dropdown berdasarkan status (`Diajukan`, `Diverifikasi`, `Diproses`, `Selesai`).
- [ ] Modal / Popover aksi ubah status laporan.
- [ ] Integrasi dengan API `GET /api/admin/reports` dan `PATCH /api/admin/reports/:id/status`.
