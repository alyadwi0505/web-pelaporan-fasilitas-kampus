# Backend — Web Pelaporan Kerusakan Fasilitas Kampus

Backend ini merupakan fondasi untuk pengembangan Web Pelaporan Kerusakan Fasilitas Kampus. Project menggunakan Laravel 12 dan MySQL, serta disiapkan untuk pengembangan API berikutnya.

## Teknologi

- Laravel 12
- PHP 8.2 atau lebih baru
- MySQL

## Prasyarat

Pastikan perangkat sudah memiliki:

- PHP 8.2 atau lebih baru
- Composer
- XAMPP dengan MySQL
- Git

## Cara Menjalankan Project

### 1. Siapkan database

1. Jalankan **MySQL** melalui XAMPP Control Panel.
2. Buka phpMyAdmin di `http://localhost/phpmyadmin`.
3. Buat database bernama `pelaporan_fasilitas_kampus`.

### 2. Install dependency

Buka terminal di folder repo, lalu masuk ke folder backend:

```bash
cd backend
composer install
```

### 3. Siapkan konfigurasi environment

Untuk clone baru, buat file `.env` dari contoh:

```bash
copy .env.example .env
```

Buka file `.env`, lalu atur konfigurasi database:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=pelaporan_fasilitas_kampus
DB_USERNAME=root
DB_PASSWORD=
```

Sesuaikan `DB_USERNAME` dan `DB_PASSWORD` dengan konfigurasi MySQL lokal jika berbeda.

### 4. Buat application key dan tabel database

Jalankan dari folder `backend`:

```bash
php artisan key:generate
php artisan migrate
```

### 5. Jalankan server lokal

```bash
php artisan serve
```

Buka alamat berikut di browser:

```text
http://127.0.0.1:8000
```

Tekan `Ctrl+C` di terminal untuk menghentikan server.

## Struktur Awal Backend

- `app/` — kode utama aplikasi.
- `bootstrap/` — proses awal aplikasi Laravel.
- `config/` — konfigurasi aplikasi.
- `database/` — migration dan file database.
- `public/` — file yang dapat diakses melalui web.
- `resources/` — resource tampilan dan frontend.
- `routes/` — definisi route aplikasi.
- `storage/` — log dan file yang dibuat aplikasi.
- `tests/` — lokasi pengujian aplikasi.

## Catatan

- Jalankan perintah `php artisan` dari folder `backend`.
- File `.env` berisi konfigurasi lokal dan `APP_KEY`; jangan commit atau membagikan file tersebut.
- Jangan commit folder `vendor/`. Dependency dapat dipasang kembali dengan `composer install`.
- Pada tahap setup ini, project baru mencakup fondasi Laravel dan koneksi database. Fitur pelaporan dan API akan dikembangkan pada tugas berikutnya.
