import * as db from './db.js';
export const TEAM = [
  { nama: 'Aswin', jabatan: 'Co-Founder & Head of Brand and Growth', tugas: ['Marketing plan', 'Brand positioning', 'Content calendar (bersama Helsa)', 'Landing page (bersama Helsa)', 'Digital brand identity', 'Cap agreement (bersama Helsa)'] },
  { nama: 'Helsa', jabatan: 'Co-Founder & Creative Digital Lead', tugas: ['Content calendar (bersama Aswin)', 'Landing page (bersama Aswin)', 'Visual development', 'Cap agreement (bersama Aswin)'] },
  { nama: 'Giri', jabatan: 'Co-Founder & Head of Legal and Administration', tugas: ['NDA', 'MOU (bersama Iqbal)', 'Invoice / faktur', 'Berita acara serah terima', 'Sistem administrasi online'] },
  { nama: 'Iqbal', jabatan: 'Co-Founder & Partnership Lead', tugas: ['MOU (bersama Giri)', 'Review struktur dan ketentuan kerja sama'] },
  { nama: 'Ichwan', jabatan: 'Co-Founder & Head of Security and Operations', tugas: ['Email security', 'Google Drive security', 'Two-factor authentication', 'Access management', 'Rate card'] }
];
export const NAMA = TEAM.map(t => t.nama);
export async function names() {
  const m = await db.list('members');
  return m.length ? m.slice().sort((a, b) => a.created_at.localeCompare(b.created_at)).map(x => x.nama) : NAMA;
}
