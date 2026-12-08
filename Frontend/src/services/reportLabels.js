export const REPORT_TYPES = {
  facility: 'Fasilitas Kampus',
  complaint: 'Keluhan Mahasiswa',
};

export const DEFAULT_URGENCY = 'Sedang';
export const REPORT_URGENCIES = ['Rendah', DEFAULT_URGENCY, 'Tinggi'];

export const COMPLAINT_CATEGORIES = [
  'Perkuliahan & Jadwal',
  'Administrasi Akademik',
  'Pembayaran & Beasiswa',
  'Sistem & Layanan Digital',
  'Layanan Kemahasiswaan',
  'Keamanan & Kenyamanan Kampus',
  'Kebersihan',
  'Kenyamanan Ruang',
  'Keamanan',
  'Jaringan/WiFi',
  'Kerusakan Fasilitas',
  'Lainnya',
];

export function canManageComplaint(report) {
  return report.type === 'complaint' && report.status === 'Diajukan';
}

export const REPORT_STATUSES = {
  Diajukan: { label: 'Menunggu Verifikasi', description: 'Laporan sudah diterima dan menunggu pemeriksaan admin.' },
  Diverifikasi: { label: 'Diverifikasi', description: 'Admin sudah memeriksa laporan.' },
  Diproses: { label: 'Sedang Diproses', description: 'Admin sedang menindaklanjuti laporan.' },
  Selesai: { label: 'Selesai', description: 'Admin telah menyelesaikan tindak lanjut laporan.' },
};

export function reportLocation(report) {
  return [report.gedung, report.lantai, report.ruangan].filter(Boolean).join(' · ');
}
