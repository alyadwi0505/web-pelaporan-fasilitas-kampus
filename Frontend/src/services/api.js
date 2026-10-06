// API client service with automatic token attachment and offline fallback mock

const API_BASE_URL = import.meta.env.VITE_API_URL || '';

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
async function request(endpoint, options = {}) {
  const token = localStorage.getItem('silafas_token');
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

    // If proxy returns 502/503/504 or 404 (meaning Laravel server on port 8000 is not running)
    if ([502, 503, 504].includes(res.status)) {
      console.warn(`[API] Server backend (port 8000) belum berjalan (status ${res.status}). Menggunakan mode simulasi data lokal.`);
      return handleMockFallback(endpoint, options);
    }

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      if (res.status === 404) {
        console.warn(`[API] Endpoint 404 di ${url}. Menggunakan mode simulasi data lokal.`);
        return handleMockFallback(endpoint, options);
      }
      const error = new Error(data.message || 'Terjadi kesalahan pada server');
      error.status = res.status;
      error.data = data;
      throw error;
    }

    return data;
  } catch (err) {
    // If backend server is not running / connection refused, use mock simulation
    const isNetworkError =
      err.name === 'TypeError' ||
      err.message?.includes('Failed to fetch') ||
      [404, 500, 502, 503, 504].includes(err.status);

    if (isNetworkError) {
      console.warn(`[API] Backend tidak merespon di ${url}. Menggunakan mode simulasi data lokal.`);
      return handleMockFallback(endpoint, options);
    }
    throw err;
  }
}

// Mock fallback logic
function handleMockFallback(endpoint, options) {
  const userStr = localStorage.getItem('silafas_user');
  const currentUser = userStr ? JSON.parse(userStr) : null;
  const reports = getStoredMockReports();

  // 1. Auth Login
  if (endpoint === '/api/auth/login' && options.method === 'POST') {
    const body = JSON.parse(options.body);
    const { email, password } = body;

    if (email === 'admin@example.com' && password === 'Admin123!') {
      return {
        message: 'Login berhasil.',
        token: 'mock-token-admin-12345',
        token_type: 'Bearer',
        user: { id: 1, name: 'Admin Kampus', email: 'admin@example.com', role: 'admin' },
      };
    } else if (email === 'mahasiswa@example.com' && password === 'Mahasiswa123!') {
      return {
        message: 'Login berhasil.',
        token: 'mock-token-mhs-67890',
        token_type: 'Bearer',
        user: { id: 2, name: 'Mahasiswa Contoh', email: 'mahasiswa@example.com', role: 'mahasiswa' },
      };
    } else if (email && password.length >= 6) {
      // General dynamic user login
      const role = email.includes('admin') ? 'admin' : 'mahasiswa';
      return {
        message: 'Login berhasil.',
        token: `mock-token-${Date.now()}`,
        token_type: 'Bearer',
        user: { id: Date.now(), name: email.split('@')[0], email, role },
      };
    } else {
      const error = new Error('Email atau password salah.');
      error.status = 401;
      throw error;
    }
  }

  // 2. Auth Register
  if (endpoint === '/api/auth/register' && options.method === 'POST') {
    const body = JSON.parse(options.body);
    return {
      message: 'Registrasi berhasil.',
      data: {
        id: Date.now(),
        name: body.name,
        email: body.email,
        role: 'mahasiswa',
      },
    };
  }

  // 3. Mahasiswa: Get My Reports
  if (endpoint === '/api/reports/my-reports' && (!options.method || options.method === 'GET')) {
    const userId = currentUser ? currentUser.id : 2;
    const myReports = reports.filter((r) => r.user_id === userId || !r.user_id);
    return {
      message: 'Daftar laporan berhasil diambil.',
      data: myReports,
    };
  }

  // 4. Mahasiswa: Create Report (POST /api/reports)
  if (endpoint === '/api/reports' && options.method === 'POST') {
    const formData = options.body;
    let photoUrl = 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80';

    if (formData instanceof FormData) {
      const file = formData.get('photo');
      if (file && typeof file === 'object' && file.name) {
        photoUrl = URL.createObjectURL(file);
      }
    }

    const newReport = {
      id: Date.now(),
      user_id: currentUser ? currentUser.id : 2,
      category: formData instanceof FormData ? formData.get('category') : formData.category,
      gedung: formData instanceof FormData ? formData.get('gedung') : formData.gedung,
      lantai: formData instanceof FormData ? formData.get('lantai') : formData.lantai,
      ruangan: formData instanceof FormData ? formData.get('ruangan') : formData.ruangan,
      description: formData instanceof FormData ? formData.get('description') : formData.description,
      photo_url: photoUrl,
      status: 'Diajukan',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      user: {
        id: currentUser ? currentUser.id : 2,
        name: currentUser ? currentUser.name : 'Mahasiswa Contoh',
        email: currentUser ? currentUser.email : 'mahasiswa@example.com',
      },
    };

    const updated = [newReport, ...reports];
    saveStoredMockReports(updated);

    return {
      message: 'Laporan berhasil dibuat.',
      data: newReport,
    };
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

  // 6. Admin: Update status (PATCH /api/admin/reports/:id/status)
  if (endpoint.includes('/api/admin/reports/') && endpoint.endsWith('/status') && options.method === 'PATCH') {
    const parts = endpoint.split('/');
    const reportId = parseInt(parts[4], 10);
    const body = JSON.parse(options.body);

    const reportIndex = reports.findIndex((r) => r.id === reportId);
    if (reportIndex !== -1) {
      reports[reportIndex].status = body.status;
      reports[reportIndex].updated_at = new Date().toISOString();
      saveStoredMockReports(reports);

      return {
        message: 'Status laporan berhasil diperbarui.',
        data: reports[reportIndex],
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
  login: (credentials) =>
    request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    }),

  register: (payload) =>
    request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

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

  // Admin Reports
  getAllReports: (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.status) params.append('status', filters.status);
    if (filters.gedung) params.append('gedung', filters.gedung);
    const queryString = params.toString() ? `?${params.toString()}` : '';
    return request(`/api/admin/reports${queryString}`, {
      method: 'GET',
    });
  },

  updateReportStatus: (id, status) =>
    request(`/api/admin/reports/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
};
