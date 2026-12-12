import { crud } from './crud.js';
import { names } from './team.js';
import { today } from './format.js';

const STATUS = ['Rencana', 'Proses', 'Review', 'Done'], PRI = ['Tinggi', 'Sedang', 'Rendah'];
const CLS = { Rencana: 'off', Proses: 'info', Review: 'warn', Done: 'ok' };
export const lewat = r => r.tenggat && r.tenggat < today() && r.status !== 'Done';
const T = (judul, pj, status, prioritas, catatan = '') => ({ judul, pj, status, prioritas, tenggat: null, catatan });
const SEED = [
  T('Finalisasi marketing plan', 'Aswin', 'Rencana', 'Tinggi'),
  T('Finalisasi content calendar', 'Aswin', 'Proses', 'Tinggi', 'Bersama Helsa. Draf Januari 2027 sudah ada.'),
  T('Pengembangan landing page', 'Helsa', 'Rencana', 'Tinggi', 'Bersama Aswin'),
  T('Penyelesaian NDA dan MOU', 'Giri', 'Proses', 'Tinggi', 'MOU bersama Iqbal. Template sudah ada, tinggal ditinjau.'),
  T('Pengamanan email dan Google Drive (2FA)', 'Ikwan', 'Rencana', 'Tinggi'),
  T('Pembuatan cap digital agreement', 'Aswin', 'Rencana', 'Sedang', 'Bersama Helsa'),
  T('Penyusunan rate card', 'Ikwan', 'Rencana', 'Sedang', 'Dibutuhkan untuk harga di Kasir'),
  T('Template invoice dan berita acara', 'Giri', 'Review', 'Sedang', 'Template sudah dibuat di Dokumen Legal'),
  T('Pengembangan sistem administrasi online', 'Giri', 'Proses', 'Sedang'),
  T('Persiapan prospecting dan client outreach', 'Belum ditentukan', 'Rencana', 'Sedang', 'Penanggung jawab belum ditetapkan di profil')
];
const rank = r => (r.status === 'Done' ? 10 : 0) + PRI.indexOf(r.prioritas);
export const render = async el => { const PJ = [...(await names()), 'Belum ditentukan']; return crud(el, {
  table: 'tasks', title: 'Rencana Kerja', sub: 'Daftar pekerjaan, status progres, prioritas, penanggung jawab, dan tenggat.', add: 'Tambah rencana',
  fields: [{ n: 'judul', l: 'Rencana kerja', req: 1, wide: 1 }, { n: 'pj', l: 'Penanggung jawab', opts: PJ }, { n: 'prioritas', l: 'Prioritas', opts: PRI }, { n: 'status', l: 'Status', opts: STATUS }, { n: 'tenggat', l: 'Tenggat', t: 'date' }, { n: 'catatan', l: 'Catatan' }],
  cols: [{ n: 'judul', l: 'Rencana' }, { n: 'pj', l: 'PJ' }, { n: 'prioritas', l: 'Prioritas' }, { n: 'status', l: 'Status' }, { n: 'tenggat', l: 'Tenggat', date: 1 }, { n: 'catatan', l: 'Catatan' }],
  status: { n: 'status', opts: STATUS, cls: v => CLS[v] || 'off', flag: r => lewat(r) ? 'Lewat tenggat' : '' },
  filters: [{ n: 'pj', l: 'Penanggung jawab', opts: PJ }, { n: 'status', l: 'Status', opts: STATUS }],
  cmp: (a, b) => rank(a) - rank(b),
  seed: { label: 'Muat 10 prioritas pengembangan', hint: 'Daftar masih kosong. Isi dengan 10 prioritas pengembangan agency dari profil (status awal bisa diubah).', rows: SEED }
}); };
