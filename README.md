# Web Pelaporan Kerusakan Fasilitas Kampus

## 📌 Tentang Project

Project ini merupakan sistem pelaporan kerusakan fasilitas kampus berbasis web. Sistem dibuat untuk memudahkan mahasiswa dalam melaporkan kerusakan fasilitas serta membantu pihak kampus dalam menerima, mengelola, memantau, dan menindaklanjuti laporan secara lebih terstruktur.

## 🎯 Tujuan

* Memudahkan mahasiswa dalam menyampaikan laporan kerusakan fasilitas.
* Membantu pihak kampus menerima dan mengelola laporan secara terpusat.
* Memudahkan pemantauan status laporan.
* Membuat proses pelaporan lebih terstruktur dan terdokumentasi.

## 👥 Pembagian Role

### 💻 Backend Developer

Backend bertanggung jawab terhadap bagian sistem yang berjalan di belakang layar dan memastikan data dapat diproses dengan baik.

Tanggung jawab utama:

* Membuat dan mengelola database.
* Membuat API yang digunakan oleh frontend.
* Membuat sistem login dan autentikasi.
* Mengelola data pengguna.
* Mengelola data laporan kerusakan.
* Mengelola data lokasi fasilitas, seperti gedung, lantai, dan ruangan.
* Mengelola upload dan penyimpanan foto laporan.
* Mengelola deskripsi kerusakan.
* Mengatur perubahan status laporan.
* Memastikan data yang dikirim dan diterima oleh sistem berjalan dengan benar.
* Melakukan pengujian API dan memperbaiki bug pada sisi backend.

### 🎨 UI/UX Designer

UI/UX bertanggung jawab dalam merancang tampilan dan pengalaman pengguna sebelum diimplementasikan ke dalam website.

Tanggung jawab utama:

* Membuat user flow.
* Membuat wireframe.
* Membuat desain tampilan website menggunakan Figma.
* Menentukan layout, warna, typography, button, form, dan komponen lainnya.
* Memastikan desain mudah dipahami dan digunakan oleh user.
* Menyiapkan desain untuk halaman user dan admin.
* Merancang form pelaporan yang memuat informasi kerusakan dan lokasi fasilitas.
* Menyesuaikan desain berdasarkan hasil diskusi dan kebutuhan sistem.

### 🖥️ Frontend Developer

Frontend bertanggung jawab mengubah desain UI/UX menjadi website yang dapat digunakan dan menghubungkannya dengan sistem backend.

Tanggung jawab utama:

* Mengimplementasikan desain dari Figma ke dalam website.
* Membuat halaman dan komponen website.
* Membuat form input laporan.
* Membuat input lokasi kerusakan, seperti gedung, lantai, dan ruangan.
* Membuat input deskripsi kerusakan.
* Membuat fitur upload foto kerusakan.
* Membuat halaman dashboard user dan admin.
* Menghubungkan frontend dengan API backend.
* Menampilkan data dari backend ke dalam website.
* Membuat validasi pada input pengguna.
* Memastikan website responsive dan dapat digunakan dengan baik.
* Melakukan testing dan memperbaiki bug pada sisi frontend.

## 🔄 Alur Kerja

Secara sederhana, alur pengerjaan project:

**UI/UX → Frontend → Backend → Integrasi → Testing**

UI/UX merancang tampilan dan alur pengguna, kemudian Frontend mengimplementasikan desain tersebut menjadi website. Backend menyiapkan database dan API yang dibutuhkan oleh Frontend. Setelah keduanya selesai, Frontend dan Backend diintegrasikan dan dilakukan testing.

## 📋 Fitur Utama

### User/Mahasiswa

* Login
* Dashboard
* Membuat laporan kerusakan
* Memilih atau mengisi lokasi kerusakan
* Mengisi gedung tempat kerusakan
* Mengisi lantai tempat kerusakan
* Mengisi ruangan tempat kerusakan
* Menuliskan deskripsi kerusakan secara detail
* Upload foto kerusakan sebagai bukti
* Melihat detail laporan
* Melihat status laporan
* Melihat riwayat laporan

### Admin/Petugas

* Login
* Dashboard admin
* Melihat daftar laporan
* Melihat detail laporan
* Melihat lokasi kerusakan
* Melihat foto dan deskripsi kerusakan
* Mengubah status laporan
* Mengelola laporan
* Memberikan tindak lanjut terhadap laporan

## 📝 Informasi yang Dibutuhkan Saat Membuat Laporan

Setiap laporan kerusakan dapat berisi:

* **Kategori fasilitas** — jenis fasilitas yang mengalami kerusakan.
* **Lokasi/Gedung** — gedung tempat fasilitas berada.
* **Lantai** — lantai tempat kerusakan berada.
* **Ruangan** — nomor atau nama ruangan tempat kerusakan berada.
* **Deskripsi kerusakan** — penjelasan mengenai kerusakan yang terjadi.
* **Foto kerusakan** — foto sebagai bukti atau pendukung laporan.

Contoh:

> **Fasilitas:** AC
> **Gedung:** Gedung A
> **Lantai:** 3
> **Ruangan:** Lab Komputer 301
> **Deskripsi:** AC tidak menyala dan mengeluarkan suara saat dinyalakan.
> **Foto:** Foto kondisi AC.

## 🔀 Status Laporan

Laporan akan memiliki beberapa status:

**Diajukan → Diverifikasi → Diproses → Selesai**

## 📌 GitHub Workflow

Setiap anggota mengerjakan tugas berdasarkan ticket yang telah diberikan.

Alur pengerjaan:

**Ticket → Branch → Coding/Design → Pull Request → Review → Merge → Done**

Setiap anggota diharapkan mengerjakan pekerjaan melalui branch masing-masing dan tidak langsung melakukan perubahan pada branch utama tanpa melalui proses review.
