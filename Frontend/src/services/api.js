import { canManageComplaint, DEFAULT_URGENCY } from './reportLabels';

// API client with a local simulation for demo sessions.

const API_BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '').replace(/\/api$/, '');

// Initial dummy reports for realistic preview & fallback
const INITIAL_MOCK_REPORTS = [
  {
    id: 1,
    user_id: 2,
    category: 'AC & Ventilasi',
    gedung: 'Gedung A',
    lantai: 'Lantai 3',
    ruangan: 'Lab Komputer 301',
    description: 'AC unit bagian tengah tidak dingin dan mengeluarkan tetesan air serta bunyi mendengung cukup keras saat perkuliahan.',
    photo_url: 'https://images.unsplash.com/photo-1621905251918-48416bd8575a?auto=format&fit=crop&w=600&q=80',
    status: 'Diproses',
    admin_note: 'Petugas fasilitas sudah dijadwalkan untuk memeriksa unit AC hari ini.',
    created_at: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 12 * 3600 * 1000).toISOString(),
    user: {
      id: 2,
      name: 'Mahasiswa Contoh',
      email: 'mahasiswa@example.com',
    },
  },
  {
    id: 2,
    user_id: 2,
    category: 'Fasilitas Kelas',
    gedung: 'Gedung B',
    lantai: 'Lantai 2',
    ruangan: 'R. Kuliah 204',
    description: 'Proyektor LCD berkedip-kedip lalu mati total, kabel HDMI di meja dosen juga longgar.',
    photo_url: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=600&q=80',
    status: 'Diverifikasi',
    admin_note: 'Laporan telah diperiksa dan diteruskan ke bagian sarana prasarana.',
    created_at: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString(),
    user: {
      id: 2,
      name: 'Mahasiswa Contoh',
      email: 'mahasiswa@example.com',
    },
  },
  {
    id: 3,
    user_id: 3,
    category: 'Toilet / Sanitasi',
    gedung: 'Gedung C',
    lantai: 'Lantai 1',
    ruangan: 'Toilet Pria Barat',
    description: 'Kran wastafel dol dan air mengalir deras terus-menerus, membasahi lantai selasar depan.',
    photo_url: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=600&q=80',
    status: 'Diajukan',
    created_at: new Date(Date.now() - 6 * 3600 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 6 * 3600 * 1000).toISOString(),
    user: {
      id: 3,
      name: 'Budi Santoso',
      email: 'budi@example.com',
    },
  },
  {
    id: 4,
    user_id: 2,
    category: 'Kelistrikan',
    gedung: 'Gedung Lab Terpadu',
    lantai: 'Lantai 4',
    ruangan: 'Lab Robotika 402',
    description: 'Stop kontak di dinding timur hangus dan memercikkan api kecil saat steker ditancapkan. Sudah diperbaiki teknisi listrik.',
    photo_url: 'https://images.unsplash.com/photo-1555680202-c86f0e12f086?auto=format&fit=crop&w=600&q=80',
    status: 'Selesai',
    created_at: new Date(Date.now() - 10 * 24 * 3600 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 1 * 24 * 3600 * 1000).toISOString(),
    user: {
      id: 2,
      name: 'Mahasiswa Contoh',
      email: 'mahasiswa@example.com',
    },
  },
];

function getStoredMockReports() {
  const stored = localStorage.getItem('silafas_mock_reports');
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {
      // fallback
    }
  }
  localStorage.setItem('silafas_mock_reports', JSON.stringify(INITIAL_MOCK_REPORTS));
  return INITIAL_MOCK_REPORTS;
}

function saveStoredMockReports(reports) {
  localStorage.setItem('silafas_mock_reports', JSON.stringify(reports));
}

// Request helper with token header
async function request(endpoint, options = {}, allowDemo = false) {
  const token = localStorage.getItem('silafas_token');
  const demoMode = localStorage.getItem('silafas_demo_mode') === 'true';
  if (demoMode && token?.startsWith('mock-token-') && /^\/api\//.test(endpoint)) {
    return handleMockFallback(endpoint, options);
  }

  const headers = {
    Accept: 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  // If body is not FormData, set Content-Type to application/json
  if (options.body && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  const url = `${API_BASE_URL}${endpoint}`;

  try {
    const res = await fetch(url, {
      ...options,
      headers,
    });

    const data = await res.json().catch(() => null);

    if (!res.ok) {
      if (allowDemo && [404, 405, 500, 502, 503, 504].includes(res.status) && ['/api/auth/register', '/api/auth/login'].includes(endpoint)) {
        return { ...handleMockFallback(endpoint, options), demo: true };
      }
      const validationMessage = data?.errors
        ? Object.values(data.errors).flat().join(' ')
        : null;
      const error = new Error(validationMessage || data?.message || `Layanan kampus merespons dengan status ${res.status}.`);
      error.status = res.status;
      error.data = data;
      throw error;
    }

    if (!data) throw new Error('Respons layanan kampus tidak valid. Silakan coba lagi.');

    return data;
  } catch (err) {
    const isNetworkError = err.name === 'TypeError';
    if (allowDemo && (isNetworkError || [404, 500, 502, 503, 504].includes(err.status)) && ['/api/auth/register', '/api/auth/login'].includes(endpoint)) {
      return {
        ...handleMockFallback(endpoint, options),
        demo: true,
      };
    }
    if (isNetworkError && ['/api/auth/register', '/api/auth/login'].includes(endpoint)) {
      throw new Error('Backend Laravel belum terhubung. Jalankan Laravel di http://127.0.0.1:8000 lalu coba lagi.');
    }
    if (isNetworkError) throw new Error('Tidak dapat terhubung ke layanan kampus. Silakan coba lagi.');
    throw err;
  }
}

// Mock fallback logic
function handleMockFallback(endpoint, options) {
  if (endpoint === '/api/auth/register' && options.method === 'POST') {
    const body = JSON.parse(options.body);
    const users = JSON.parse(localStorage.getItem('silafas_mock_users') || '[]');
    if (users.some((user) => user.nim === body.nim)) {
      const error = new Error('NIM sudah terdaftar.');
      error.status = 422;
      throw error;
    }
    const user = { id: Date.now(), name: body.name, nim: body.nim, email: body.email || '', role: 'mahasiswa', created_at: new Date().toISOString() };
    localStorage.setItem('silafas_mock_users', JSON.stringify([...users, user]));
    localStorage.setItem(`silafas_mock_password_${body.nim}`, body.password);
    return { message: 'Pendaftaran demo berhasil. Silakan masuk dengan NIM dan kata sandi yang dibuat.', data: user, demo: true };
  }

  const userStr = localStorage.getItem('silafas_user');
  const currentUser = userStr ? JSON.parse(userStr) : null;
  const reports = getStoredMockReports();

  // Demo-only registration when Laravel is not available.
  if (endpoint === '/api/auth/register' && options.method === 'POST') {
    const body = JSON.parse(options.body);
    const users = JSON.parse(localStorage.getItem('silafas_mock_users') || '[]');
    if (users.some((user) => user.nim === body.nim)) {
      const error = new Error('NIM sudah terdaftar.');
      error.status = 422;
      throw error;
    }
    const user = { id: Date.now(), name: body.name, nim: body.nim, email: body.email || '', role: 'mahasiswa', created_at: new Date().toISOString() };
    localStorage.setItem('silafas_mock_users', JSON.stringify([...users, user]));
    localStorage.setItem(`silafas_mock_password_${body.nim}`, body.password);
    return { message: 'Pendaftaran demo berhasil. Silakan masuk dengan NIM dan kata sandi yang dibuat.', data: user, demo: true };
  }

  // 1. Auth Login
  if (endpoint === '/api/auth/login' && options.method === 'POST') {
    const body = JSON.parse(options.body);
    const { email, nim, password } = body;
    const loginId = nim || email;

    const registeredUsers = JSON.parse(localStorage.getItem('silafas_mock_users') || '[]');
    const registeredUser = registeredUsers.find((user) => user.nim === loginId);
    if (registeredUser && localStorage.getItem(`silafas_mock_password_${loginId}`) === password) {
      return {
        message: 'Login berhasil.',
        token: `mock-token-mhs-${registeredUser.id}`,
        demo: true,
        token_type: 'Bearer',
        user: registeredUser,
      };
    }

    if ((loginId === 'admin@example.com' || loginId === '20260000') && password === 'Admin123!') {
      return {
        message: 'Login berhasil.',
        token: 'mock-token-admin-12345',
        token_type: 'Bearer',
        demo: true,
        user: { id: 1, name: 'Admin Kampus', email: 'admin@example.com', role: 'admin' },
      };
    } else if ((loginId === 'mahasiswa@example.com' || loginId === '202601001') && password === 'Mahasiswa123!') {
      return {
        message: 'Login berhasil.',
        token: 'mock-token-mhs-67890',
        token_type: 'Bearer',
        demo: true,
        user: { id: 2, name: 'Mahasiswa Contoh', email: 'mahasiswa@example.com', role: 'mahasiswa' },
      };
    } else {
      const error = new Error('NIM atau kata sandi salah.');
      error.status = 401;
      throw error;
    }
  }

  if (!currentUser || (endpoint.startsWith('/api/admin/') && currentUser.role !== 'admin')) {
    const error = new Error('Anda tidak memiliki akses.');
    error.status = 403;
    throw error;
  }

  if (endpoint === '/api/admin/users' && (!options.method || options.method === 'GET')) {
    const users = JSON.parse(localStorage.getItem('silafas_mock_users') || '[]');
    return { message: 'Daftar akun demo berhasil diambil.', data: users.map((item) => ({ ...item, reports_count: reports.filter((report) => report.user_id === item.id).length, created_at: item.created_at || new Date().toISOString() })) };
  }

  const adminUserRoute = endpoint.match(/^\/api\/admin\/users\/(\d+)$/);
  if (adminUserRoute && options.method === 'PATCH') {
    const users = JSON.parse(localStorage.getItem('silafas_mock_users') || '[]');
    const user = users.find((item) => item.id === Number(adminUserRoute[1]));
    if (!user) throw Object.assign(new Error('Pengguna tidak ditemukan.'), { status: 404 });
    Object.assign(user, JSON.parse(options.body));
    localStorage.setItem('silafas_mock_users', JSON.stringify(users));
    return { message: 'Data pengguna demo diperbarui.', data: user };
  }
  if (adminUserRoute && options.method === 'DELETE') {
    const users = JSON.parse(localStorage.getItem('silafas_mock_users') || '[]');
    const user = users.find((item) => item.id === Number(adminUserRoute[1]));
    if (!user) throw Object.assign(new Error('Pengguna tidak ditemukan.'), { status: 404 });
    localStorage.setItem('silafas_mock_users', JSON.stringify(users.filter((item) => item.id !== user.id)));
    localStorage.removeItem(`silafas_mock_password_${user.nim}`);
    saveStoredMockReports(reports.filter((report) => report.user_id !== user.id));
    return { message: 'Akun demo berhasil dihapus.' };
  }

  // 3. Mahasiswa: Get My Reports
  if (endpoint === '/api/reports/my-reports' && (!options.method || options.method === 'GET')) {
    const myReports = reports.filter((r) => r.user_id === currentUser.id);
    return {
      message: 'Daftar laporan berhasil diambil.',
      data: myReports,
    };
  }

  // 4. Mahasiswa: Create Report (POST /api/reports)
  if (endpoint === '/api/reports' && options.method === 'POST') {
    const formData = options.body;
    let photoUrl = null;

    if (formData instanceof FormData) {
      const file = formData.get('photo');
      if (file && typeof file === 'object' && file.name) {
        photoUrl = URL.createObjectURL(file);
      }
    }

    const newReport = {
      id: Date.now(),
      user_id: currentUser.id,
      type: formData.get('type') || 'facility',
      urgency: formData.get('urgency') || DEFAULT_URGENCY,
      category: formData instanceof FormData ? formData.get('category') : formData.category,
      gedung: formData instanceof FormData ? formData.get('gedung') : formData.gedung,
      lantai: formData instanceof FormData ? formData.get('lantai') : formData.lantai,
      ruangan: formData instanceof FormData ? formData.get('ruangan') : formData.ruangan,
      description: formData instanceof FormData ? formData.get('description') : formData.description,
      photo_url: photoUrl,
      status: 'Diajukan',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      user: { id: currentUser.id, name: currentUser.name, email: currentUser.email },
    };

    const updated = [newReport, ...reports];
    saveStoredMockReports(updated);

    return {
      message: 'Laporan demo tersimpan di browser ini.',
      data: newReport,
    };
  }

  const complaintRoute = endpoint.match(/^\/api\/reports\/(\d+)$/);
  if (complaintRoute && ['PATCH', 'DELETE'].includes(options.method)) {
    const report = reports.find((item) => item.id === Number(complaintRoute[1]));
    const isOwner = currentUser.role === 'mahasiswa' && report?.user_id === currentUser.id;
    if (!report || !isOwner || !canManageComplaint(report)) {
      const status = !report ? 404 : !isOwner ? 403 : 422;
      const error = new Error('Keluhan ini tidak dapat diubah atau dibatalkan.');
      error.status = status;
      throw error;
    }

    if (options.method === 'DELETE') {
      saveStoredMockReports(reports.filter((item) => item.id !== report.id));
      return { message: 'Keluhan demo berhasil dibatalkan.' };
    }

    const { category, description, urgency } = JSON.parse(options.body);
    Object.assign(report, { category, description, urgency, updated_at: new Date().toISOString() });
    saveStoredMockReports(reports);
    return { message: 'Keluhan demo berhasil diperbarui.', data: report };
  }

  // 5. Admin: Get all reports (GET /api/admin/reports)
  if (endpoint.startsWith('/api/admin/reports') && (!options.method || options.method === 'GET')) {
    // Parse query params if any
    const urlObj = new URL('http://dummy.local' + endpoint);
    const statusParam = urlObj.searchParams.get('status');
    const gedungParam = urlObj.searchParams.get('gedung');

    let filtered = [...reports];
    if (statusParam) {
      filtered = filtered.filter((r) => r.status === statusParam);
    }
    if (gedungParam) {
      filtered = filtered.filter((r) => r.gedung === gedungParam);
    }

    return {
      message: 'Daftar seluruh laporan berhasil diambil.',
      data: filtered,
    };
  }

  const adminReportDelete = endpoint.match(/^\/api\/admin\/reports\/(\d+)$/);
  if (adminReportDelete && options.method === 'DELETE') {
    const report = reports.find((item) => item.id === Number(adminReportDelete[1]));
    if (!report) throw Object.assign(new Error('Laporan tidak ditemukan.'), { status: 404 });
    saveStoredMockReports(reports.filter((item) => item.id !== report.id));
    return { message: 'Laporan demo berhasil dihapus.' };
  }

  // 6. Admin: Update status (PATCH /api/admin/reports/:id/status)
  if (endpoint.includes('/api/admin/reports/') && endpoint.endsWith('/status') && options.method === 'PATCH') {
    const parts = endpoint.split('/');
    const reportId = parseInt(parts[4], 10);
    const body = JSON.parse(options.body);

    const reportIndex = reports.findIndex((r) => r.id === reportId);
    if (reportIndex !== -1) {
      const report = reports[reportIndex];
      if (Object.hasOwn(body, 'status')) report.status = body.status;
      if (Object.hasOwn(body, 'admin_note')) report.admin_note = body.admin_note;
      report.updated_at = new Date().toISOString();
      saveStoredMockReports(reports);

      return {
        message: 'Perubahan laporan demo tersimpan di browser ini.',
        data: report,
      };
    } else {
      const error = new Error('Laporan tidak ditemukan.');
      error.status = 404;
      throw error;
    }
  }

  // Fallback
  return { message: 'OK', data: [] };
}

export const api = {
  // Auth
  login: (credentials, allowDemo = false) => {
    const payload = credentials.nim
      ? { nim: credentials.nim, password: credentials.password }
      : credentials;
    return request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }, allowDemo).catch((error) => {
      if (allowDemo && !localStorage.getItem('silafas_token') && (error.status === 404 || error.status >= 500 || /Backend Laravel belum terhubung/.test(error.message))) {
        return handleMockFallback('/api/auth/login', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      throw error;
    });
  },

  register: (payload, allowDemo = false) => {
    const options = {
      method: 'POST',
      body: JSON.stringify(payload),
    };
    if (allowDemo && !localStorage.getItem('silafas_token')) {
      return request('/api/auth/register', options, true);
    }
    return request('/api/auth/register', options);
  },

  // Student Reports
  getMyReports: () =>
    request('/api/reports/my-reports', {
      method: 'GET',
    }),

  createReport: (formData) =>
    request('/api/reports', {
      method: 'POST',
      body: formData,
    }),

  updateComplaint: (id, changes) => request(`/api/reports/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(changes),
  }),

  cancelComplaint: (id) => request(`/api/reports/${id}`, { method: 'DELETE' }),

  // Admin Users
  getAllUsers: () => request('/api/admin/users', { method: 'GET' }),
  updateUser: (id, changes) => request(`/api/admin/users/${id}`, { method: 'PATCH', body: JSON.stringify(changes) }),
  deleteUser: (id) => request(`/api/admin/users/${id}`, { method: 'DELETE' }),

  // Admin Reports
  deleteReport: (id) => request(`/api/admin/reports/${id}`, { method: 'DELETE' }),
  getAllReports: (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.status) params.append('status', filters.status);
    if (filters.gedung) params.append('gedung', filters.gedung);
    const queryString = params.toString() ? `?${params.toString()}` : '';
    return request(`/api/admin/reports${queryString}`, {
      method: 'GET',
    });
  },

  updateReportStatus: (id, changes) =>
    request(`/api/admin/reports/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify(changes),
    }),
};
