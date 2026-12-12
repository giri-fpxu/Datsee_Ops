import { crud } from './crud.js';
import { today } from './format.js';
import seed from './seed-konten.js';

const STATUS = ['Pending', 'In Production', 'Ready to Publish', 'Published', 'Postponed', 'Cancelled'];
const PILAR = ['Brand & Positioning', 'Data Education', 'Business Insights', 'Case Study & Demo', 'Service Explanation', 'Lead Generation'];
const CLS = { Pending: 'off', 'In Production': 'info', 'Ready to Publish': 'warn', Published: 'ok', Postponed: 'off', Cancelled: 'off' };
export const isOverdue = r => r.tanggal && r.tanggal < today() && ['Pending', 'In Production', 'Ready to Publish'].includes(r.status);
export const render = el => crud(el, {
  table: 'content_items', title: 'Kalender Konten', sub: 'Jadwal konten per pilar, kanal, status, dan penanggung jawab. Pilar dan status mengikuti file kalender konten tim.', add: 'Tambah konten',
  fields: [{ n: 'tanggal', l: 'Tanggal tayang', t: 'date', req: 1 }, { n: 'judul', l: 'Judul konten', req: 1, wide: 1 }, { n: 'pilar', l: 'Pilar', opts: PILAR }, { n: 'funnel', l: 'Funnel', opts: ['Awareness', 'Interest', 'Consideration', 'Trust', 'Conversion'] },
    { n: 'format', l: 'Format', opts: ['Carousel', 'Static Post', 'Reels', 'Story'] }, { n: 'kanal', l: 'Kanal', opts: ['Instagram', 'LinkedIn', 'Instagram + LinkedIn'] }, { n: 'pj', l: 'PIC', opts: ['Aswin', 'Helsa', 'Aswin & Helsa'] }, { n: 'status', l: 'Status', opts: STATUS }],
  cols: [{ n: 'tanggal', l: 'Tanggal', date: 1 }, { n: 'judul', l: 'Judul' }, { n: 'pilar', l: 'Pilar' }, { n: 'format', l: 'Format' }, { n: 'kanal', l: 'Kanal' }, { n: 'pj', l: 'PIC' }, { n: 'status', l: 'Status' }],
  status: { n: 'status', opts: STATUS, cls: v => CLS[v] || 'off', flag: r => isOverdue(r) ? 'Overdue' : '' },
  filters: [{ n: 'pilar', l: 'Pilar', opts: PILAR }, { n: 'pj', l: 'PIC', opts: ['Aswin', 'Helsa'] }, { n: 'status', l: 'Status', opts: STATUS }],
  cmp: (a, b) => (a.tanggal || '').localeCompare(b.tanggal || ''),
  seed: { label: 'Muat rencana konten Januari 2027', hint: 'Kalender masih kosong. Muat 12 konten dari file Datsee_Content_Calendar_Jan2027.xlsx.', rows: seed }
});
