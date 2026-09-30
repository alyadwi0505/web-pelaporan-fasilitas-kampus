
Project: **Web Pelaporan Kerusakan Fasilitas Kampus**
Tech Stack Backend: **PHP 8.x + Laravel 10/11 + MySQL/PostgreSQL + Laravel Sanctum**

Gunakan template di bawah ini untuk membuat **GitHub Issues** bagi **Backend Developer**.

---

### 📌 Issue #1: [BE-01] Setup Laravel Project & Database Migration

**Title:** `[BE] Setup Laravel Project & Database Migration (Users, Reports)`  
**Assignee:** `@backend-dev`  
**Labels:** `backend`, `laravel`, `database`

#### 📝 Deskripsi
Setup framework Laravel dan buat database migration serta Eloquent Model untuk menyimpan data pengguna dan laporan kerusakan fasilitas.

#### 🎯 Acceptance Criteria
- [ ] Inisialisasi project Laravel (`composer create-project laravel/laravel .`)
- [ ] Buat Migration & Model `User` (ditambah kolom `role` enum: `'mahasiswa'`, `'admin'`).
- [ ] Buat Migration & Model `Report` (kolom: `user_id`, `category`, `gedung`, `lantai`, `ruangan`, `description`, `photo_url`, `status`: `'Diajukan'`, `'Diverifikasi'`, `'Diproses'`, `'Selesai'`).
- [ ] Buat Seeder akun Admin & Mahasiswa awal (`php artisan db:seed`).

#### 💡 Kode Migration Reference (Laravel)
```php
// database/migrations/xxxx_xx_xx_create_reports_table.php
Schema::create('reports', function (Blueprint $table) {
    $table->id();
    $table->foreignId('user_id')->constrained()->onDelete('cascade');
    $table->string('category');
    $table->string('gedung');
    $table->string('lantai');
    $table->string('ruangan');
    $table->text('description');
    $table->string('photo_url')->nullable();
    $table->enum('status', ['Diajukan', 'Diverifikasi', 'Diproses', 'Selesai'])->default('Diajukan');
    $table->timestamps();
});
```

---

### 📌 Issue #2: [BE-02] Auth System dengan Laravel Sanctum

**Title:** `[BE] Authentication API (Laravel Sanctum Token)`  
**Assignee:** `@backend-dev`  
**Labels:** `backend`, `laravel`, `auth`, `security`

#### 📝 Deskripsi
Buat sistem autentikasi REST API menggunakan Laravel Sanctum untuk memunculkan API Bearer Token saat Login dan Middleware Guard Role (`admin` vs `mahasiswa`).

#### 🎯 Acceptance Criteria
- [ ] Install & config Laravel Sanctum (`php artisan install:api` / `sanctum:install`).
- [ ] `POST /api/auth/register`: Register akun mahasiswa.
- [ ] `POST /api/auth/login`: Login & return Bearer Token Sanctum.
- [ ] Middleware `EnsureIsAdmin`: Memastikan user yang mengakses endpoint admin memiliki `role === 'admin'`.

#### 💡 Kode Controller Reference (Laravel AuthController)
```php
// app/Http/Controllers/AuthController.php
public function login(Request $request) {
    $request->validate([
        'email' => 'required|email',
        'password' => 'required'
    ]);

    if (!Auth::attempt($request->only('email', 'password'))) {
        return response()->json(['message' => 'Email atau password salah'], 401);
    }

    $user = User::where('email', $request->email)->firstOrFail();
    $token = $user->createToken('auth_token')->plainTextToken;

    return response()->json([
        'message' => 'Login berhasil',
        'token' => $token,
        'user' => $user
    ]);
}
```

---

### 📌 Issue #3: [BE-05] API CRUD Laporan Kerusakan & Photo Upload

**Title:** `[BE] ReportController (Store Report & File Upload Storage)`  
**Assignee:** `@backend-dev`  
**Labels:** `backend`, `laravel`, `api`, `feature`

#### 📝 Deskripsi
Buat `ReportController` untuk menangani pembuatan laporan baru, simpan file foto ke `storage/app/public/reports`, dan mengambil laporan milik user.

#### 🎯 Acceptance Criteria
- [ ] Run `php artisan storage:link` untuk ekspos folder storage ke public.
- [ ] `POST /api/reports`: Validasi input (`category`, `gedung`, `lantai`, `ruangan`, `description`, `photo` image max 2MB).
- [ ] Upload foto disimpan menggunakan `Storage::disk('public')->put('reports', $file)`.
- [ ] `GET /api/reports/my-reports`: Ambil laporan milik user login (`$request->user()->reports`).

#### 💡 Kode Controller Reference (Laravel ReportController)
```php
// app/Http/Controllers/ReportController.php
public function store(Request $request) {
    $validated = $request->validate([
        'category' => 'required|string',
        'gedung' => 'required|string',
        'lantai' => 'required|string',
        'ruangan' => 'required|string',
        'description' => 'required|string',
        'photo' => 'required|image|mimes:jpeg,png,jpg|max:2048'
    ]);

    $photoPath = $request->file('photo')->store('reports', 'public');

    $report = $request->user()->reports()->create([
        'category' => $validated['category'],
        'gedung' => $validated['gedung'],
        'lantai' => $validated['lantai'],
        'ruangan' => $validated['ruangan'],
        'description' => $validated['description'],
        'photo_url' => asset('storage/' . $photoPath),
        'status' => 'Diajukan'
    ]);

    return response()->json([
        'message' => 'Laporan berhasil dibuat',
        'data' => $report
    ], 201);
}
```

---

### 📌 Issue #4: [BE-06] API Admin Manage Laporan & Update Status

**Title:** `[BE] AdminReportController (Filter & Update Status)`  
**Assignee:** `@backend-dev`  
**Labels:** `backend`, `laravel`, `admin`

#### 📝 Deskripsi
Buat endpoint khusus Admin untuk menampilkan seluruh laporan dengan filter status/gedung, serta memperbarui status laporan kerusakan fasilitas.

#### 🎯 Acceptance Criteria
- [ ] `GET /api/admin/reports`: Menampilkan seluruh laporan + relasi data user (`Report::with('user')->get()`).
- [ ] `PATCH /api/admin/reports/{id}/status`: Memperbarui kolom status laporan (`Diajukan`, `Diverifikasi`, `Diproses`, `Selesai`).
- [ ] Proteksi route dengan middleware `auth:sanctum` & `admin`.

#### 💡 Kode Controller Reference (Laravel AdminReportController)
```php
// app/Http/Controllers/Admin/AdminReportController.php
public function updateStatus(Request $request, $id) {
    $request->validate([
        'status' => 'required|in:Diajukan,Diverifikasi,Diproses,Selesai'
    ]);

    $report = Report::findOrFail($id);
    $report->update(['status' => $request->status]);

    return response()->json([
        'message' => 'Status laporan berhasil diperbarui',
        'data' => $report
    ]);
}
```
