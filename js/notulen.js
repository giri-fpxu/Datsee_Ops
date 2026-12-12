import { crud } from './crud.js';
import { today } from './format.js';
export const render = el => crud(el, {
  table: 'meetings', title: 'Notulen', sub: 'Catatan rapat internal dan diskusi klien atau prospek: keputusan dan tindak lanjut.', add: 'Simpan notulen',
  fields: [{ n: 'tanggal', l: 'Tanggal', t: 'date', req: 1, def: today() }, { n: 'jenis', l: 'Jenis', opts: ['Internal', 'Klien', 'Prospek'] }, { n: 'topik', l: 'Topik', req: 1 }, { n: 'peserta', l: 'Peserta' },
    { n: 'keputusan', l: 'Poin keputusan', area: 1, wide: 1 }, { n: 'tindak_lanjut', l: 'Tindak lanjut (siapa, apa, kapan)', area: 1, wide: 1 }],
  cols: [{ n: 'tanggal', l: 'Tanggal', date: 1 }, { n: 'jenis', l: 'Jenis' }, { n: 'topik', l: 'Topik' }, { n: 'peserta', l: 'Peserta' }, { n: 'keputusan', l: 'Keputusan' }, { n: 'tindak_lanjut', l: 'Tindak lanjut' }],
  filters: [{ n: 'jenis', l: 'Jenis', opts: ['Internal', 'Klien', 'Prospek'] }],
  cmp: (a, b) => (b.tanggal || '').localeCompare(a.tanggal || '')
});
