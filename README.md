# Web Pelaporan Kerusakan Fasilitas Kampus

## 📌 Tentang Project

Project ini merupakan sistem pelaporan kerusakan fasilitas kampus berbasis web. Sistem dibuat untuk memudahkan mahasiswa dalam melaporkan kerusakan fasilitas serta membantu pihak kampus dalam menerima, mengelola, memantau, dan menindaklanjuti laporan secara lebih terstruktur.

## 🎯 Tujuan

- Memudahkan mahasiswa dalam menyampaikan laporan kerusakan fasilitas.
- Membantu pihak kampus menerima dan mengelola laporan secara terpusat.
- Memudahkan pemantauan status laporan.
- Membuat proses pelaporan lebih terstruktur dan terdokumentasi.

## 👥 Pembagian Role

### 💻 Backend Developer

Backend bertanggung jawab terhadap bagian sistem yang berjalan di belakang layar dan memastikan data dapat diproses dengan baik.

Tanggung jawab utama:

- Membuat dan mengelola database.
- Membuat API yang digunakan oleh frontend.
- Membuat sistem login dan autentikasi.
- Mengelola data pengguna.
- Mengelola data laporan kerusakan.
- Mengelola data lokasi fasilitas seperti gedung, lantai, dan ruangan.
- Mengelola upload dan penyimpanan foto laporan.
- Mengelola deskripsi kerusakan.
- Mengatur perubahan status laporan.
- Mengatur hak akses berdasarkan role pengguna.
- Memastikan mahasiswa hanya dapat mengakses laporan miliknya sendiri.
- Memastikan admin dapat mengakses seluruh laporan mahasiswa.
- Melakukan pengujian API dan memperbaiki bug pada sisi backend.

### 🎨 UI/UX Designer

UI/UX bertanggung jawab dalam merancang tampilan dan pengalaman pengguna sebelum diimplementasikan ke dalam website.

Tanggung jawab utama:

- Membuat user flow.
- Membuat wireframe.
- Membuat desain tampilan website menggunakan Figma.
- Menentukan layout, warna, typography, button, form, dan komponen lainnya.
- Memastikan desain mudah dipahami dan digunakan oleh user.
- Menyiapkan desain untuk halaman mahasiswa dan admin.
- Merancang form pelaporan yang memuat informasi kerusakan dan lokasi fasilitas.
- Merancang tampilan berdasarkan hak akses masing-masing role.
- Menyesuaikan desain berdasarkan hasil diskusi dan kebutuhan sistem.

### 🖥️ Frontend Developer

Frontend bertanggung jawab mengubah desain UI/UX menjadi website yang dapat digunakan dan menghubungkannya dengan sistem backend.

Tanggung jawab utama:

- Mengimplementasikan desain dari Figma ke dalam website.
- Membuat halaman dan komponen website.
- Membuat form input laporan.
- Membuat input lokasi kerusakan seperti gedung, lantai, dan ruangan.
- Membuat input deskripsi kerusakan.
- Membuat fitur upload foto kerusakan.
- Membuat dashboard mahasiswa dan admin.
- Menampilkan laporan sesuai dengan hak akses pengguna.
- Menghubungkan frontend dengan API backend.
- Menampilkan data dari backend ke dalam website.
- Membuat validasi pada input pengguna.
- Memastikan website responsive dan dapat digunakan dengan baik.
- Melakukan testing dan memperbaiki bug pada sisi frontend.

## 🔐 Aturan Hak Akses

Sistem memiliki pembagian hak akses berdasarkan role pengguna, yaitu **Mahasiswa/User** dan **Admin/Petugas**.

### 👨‍🎓 Mahasiswa/User

Mahasiswa dapat:

- Login ke dalam sistem.
- Membuat laporan kerusakan fasilitas.
- Mengisi lokasi kerusakan berupa gedung, lantai, dan ruangan.
- Menuliskan deskripsi kerusakan.
- Mengunggah foto kerusakan.
- Melihat laporan yang dibuat oleh dirinya sendiri.
- Melihat detail laporan miliknya sendiri.
- Melihat status laporan miliknya.
- Melihat riwayat laporan miliknya.

**Mahasiswa tidak dapat melihat laporan yang dibuat oleh mahasiswa/user lain.**

### 👨‍💼 Admin/Petugas

Admin/Petugas dapat:

- Login ke dalam sistem.
- Melihat seluruh laporan yang dibuat oleh mahasiswa/user.
- Melihat detail setiap laporan.
- Melihat informasi pelapor.
- Melihat lokasi kerusakan.
- Melihat foto kerusakan.
- Melihat deskripsi kerusakan.
- Mengubah status laporan.
- Mengelola dan menindaklanjuti laporan.

**Admin/Petugas dapat melihat laporan dari seluruh mahasiswa/user.**

### 📋 Ringkasan Hak Akses

| Fitur | Mahasiswa/User | Admin/Petugas |
|---|---|---|
| Login | ✅ | ✅ |
| Membuat laporan | ✅ | - |
| Melihat laporan sendiri | ✅ | ✅ |
| Melihat laporan user lain | ❌ | ✅ |
| Melihat detail laporan | Milik sendiri | Semua laporan |
| Melihat foto laporan | Milik sendiri | Semua laporan |
| Melihat status laporan | Milik sendiri | Semua laporan |
| Mengubah status laporan | ❌ | ✅ |
| Mengelola laporan | ❌ | ✅ |

## 🔄 Alur Kerja

Secara sederhana, alur pengerjaan project:

**UI/UX → Frontend → Backend → Integrasi → Testing**

UI/UX merancang tampilan dan alur pengguna, kemudian Frontend mengimplementasikan desain tersebut menjadi website. Backend menyiapkan database dan API yang dibutuhkan oleh Frontend. Setelah keduanya selesai, Frontend dan Backend diintegrasikan dan dilakukan testing.

## 📋 Fitur Utama

### 👨‍🎓 User/Mahasiswa

- Login
- Dashboard
- Membuat laporan kerusakan
- Memilih kategori fasilitas
- Mengisi gedung
- Mengisi lantai
- Mengisi ruangan
- Menuliskan deskripsi kerusakan
- Upload foto kerusakan
- Melihat detail laporan milik sendiri
- Melihat status laporan milik sendiri
- Melihat riwayat laporan milik sendiri

### 👨‍💼 Admin/Petugas

- Login
- Dashboard admin
- Melihat seluruh laporan mahasiswa
- Melihat detail laporan
- Melihat informasi pelapor
- Melihat lokasi kerusakan
- Melihat foto kerusakan
- Melihat deskripsi kerusakan
- Mengubah status laporan
- Mengelola dan menindaklanjuti laporan

## 📝 Informasi Laporan Kerusakan

Setiap laporan kerusakan memiliki informasi:

- **Kategori fasilitas** — jenis fasilitas yang mengalami kerusakan.
- **Gedung** — gedung tempat fasilitas berada.
- **Lantai** — lantai tempat kerusakan berada.
- **Ruangan** — nomor atau nama ruangan tempat kerusakan berada.
- **Deskripsi kerusakan** — penjelasan mengenai kerusakan yang terjadi.
- **Foto kerusakan** — foto sebagai bukti atau pendukung laporan.
- **Status laporan** — status perkembangan laporan.
- **Tanggal laporan** — waktu laporan dibuat.

Contoh laporan:

> **Fasilitas:** AC  
> **Gedung:** Gedung A  
> **Lantai:** 3  
> **Ruangan:** Lab Komputer 301  
> **Deskripsi:** AC tidak menyala dan mengeluarkan suara saat dinyalakan.  
> **Foto:** Foto kondisi AC.

## 🔀 Status Laporan

Laporan akan memiliki beberapa status:

**Diajukan → Diverifikasi → Diproses → Selesai**

### Diajukan
Laporan telah dibuat dan dikirim oleh mahasiswa.

### Diverifikasi
Laporan telah diperiksa oleh admin/petugas.

### Diproses
Kerusakan sedang dalam proses penanganan.

### Selesai
Kerusakan telah selesai ditangani.

## 📌 GitHub Workflow

Setiap anggota mengerjakan tugas berdasarkan ticket/issue yang telah diberikan.

Alur pengerjaan:

**Issue → Branch → Coding/Design → Pull Request → Review → Merge → Done**

Setiap anggota diharapkan:

- Mengerjakan tugas sesuai issue yang diberikan.
- Membuat branch untuk setiap pekerjaan.
- Tidak langsung melakukan perubahan pada branch utama.
- Membuat Pull Request setelah pekerjaan selesai.
- Melakukan review sebelum perubahan di-merge.
- Menutup issue setelah pekerjaan selesai dan sudah di-merge.

## 📂 File Kode yang Berhasil Dibuat

### 💻 Backend — Laravel Core, API, Migration & Controllers

Berikut merupakan file utama yang telah dibuat untuk menangani database, autentikasi, API, laporan kerusakan, dan pengelolaan laporan oleh Admin.

1. **`app/Models/User.php`**  
   Model User yang digunakan untuk mengelola data pengguna, relasi dengan laporan, serta helper untuk membedakan role `admin` dan `mahasiswa`.

2. **`app/Models/Report.php`**  
   Model Laporan Kerusakan yang menyimpan data kategori fasilitas, gedung, lantai, ruangan, deskripsi, foto, dan status laporan.

3. **`database/migrations/2026_01_01_000001_create_users_table.php`**  
   Migration untuk membuat tabel `users` sebagai tempat penyimpanan data pengguna.

4. **`database/migrations/2026_01_01_000002_create_reports_table.php`**  
   Migration untuk membuat tabel `reports`, termasuk relasi `user_id` dengan tabel `users` dan status laporan.

5. **`app/Http/Controllers/AuthController.php`**  
   Controller yang menangani proses autentikasi pengguna, termasuk Login dan Token Authentication menggunakan Laravel Sanctum.

6. **`app/Http/Controllers/ReportController.php`**  
   Controller yang menangani pengajuan laporan mahasiswa, pengambilan data laporan, serta upload foto kerusakan.

7. **`app/Http/Controllers/AdminReportController.php`**  
   Controller yang menangani pengelolaan laporan oleh Admin, termasuk melihat laporan dan memperbarui status laporan.

8. **`routes/web.php`**  
   Berisi routing untuk halaman web aplikasi berbasis Laravel Blade.

9. **`routes/api.php`**  
   Berisi routing REST API yang digunakan untuk komunikasi antara aplikasi dengan backend serta authentication menggunakan Sanctum.


### 🖥️ Frontend — Laravel Blade Views & Tailwind CSS

Frontend aplikasi menggunakan Laravel Blade dan Tailwind CSS untuk membangun tampilan halaman yang digunakan oleh mahasiswa dan Admin.

1. **`resources/views/layouts/app.blade.php`**  
   Master layout yang digunakan oleh halaman aplikasi, termasuk Navbar, informasi role user, Toast Alert, dan konfigurasi Tailwind CSS.

2. **`resources/views/auth/login.blade.php`**  
   Halaman Login yang digunakan oleh mahasiswa dan Admin untuk masuk ke dalam sistem.

3. **`resources/views/reports/create.blade.php`**  
   Form pengajuan laporan kerusakan fasilitas yang dilengkapi dengan fitur Instant Image Preview menggunakan JavaScript.

4. **`resources/views/reports/index.blade.php`**  
   Dashboard Mahasiswa yang menampilkan ringkasan laporan, daftar laporan milik mahasiswa, dan status laporan.

5. **`resources/views/admin/dashboard.blade.php`**  
   Dashboard Admin yang menampilkan seluruh laporan mahasiswa, filter berdasarkan status, serta fitur untuk memperbarui status laporan.


## 🚀 Cara Menjalankan Project

Ikuti langkah berikut untuk menjalankan project secara lokal.

### 1. Install Dependency

Pastikan PHP, Composer, dan database sudah tersedia pada komputer.

```bash
composer install
