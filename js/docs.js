import * as db from './db.js';
import { esc, tgl } from './format.js';

const KINDS = { INV: 'Invoice', BAST: 'BAST', NDA: 'NDA', MOU: 'MOU' };
const TTD = ['Draf', 'Menunggu TTD', 'Ditandatangani'];
const STAT = { INV: ['Draf', 'Terkirim', 'Dibayar sebagian', 'Lunas'], BAST: TTD, NDA: TTD, MOU: TTD };
const CLS = { Draf: 'off', Terkirim: 'info', 'Menunggu TTD': 'warn', 'Dibayar sebagian': 'warn', Ditandatangani: 'ok', Lunas: 'ok' };

export async function render(el) {
  const [docs, tx] = await Promise.all([db.list('documents'), db.list('transactions')]);
  const klien = id => (tx.find(t => t.id === id) || {}).klien || '-';
  el.innerHTML = `<h1>Arsip Dokumen</h1><p class="sub">Dokumen yang sudah disimpan dari menu Dokumen Legal. Ubah status di sini, atau buka untuk merevisi dan mencetak ulang.</p>
  <div class="flt"><label>Jenis<select id="k"><option value="">Semua</option>${Object.entries(KINDS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label></div>
  <div class="tw"><table><thead><tr><th>Nomor</th><th>Jenis</th><th>Klien</th><th>Status</th><th>Dibuat</th><th></th></tr></thead><tbody id="rows"></tbody></table></div>`;
  const draw = () => {
    const k = el.querySelector('#k').value, rows = k ? docs.filter(d => d.kind === k) : docs;
    el.querySelector('#rows').innerHTML = rows.length ? rows.map(d => `<tr><td>${esc(d.number)}</td><td>${KINDS[d.kind] || d.kind}</td><td>${esc(klien(d.transaction_id))}</td>
      <td><select data-s="${d.id}" class="badge b-${CLS[d.status] || 'off'}">${STAT[d.kind].map(s => `<option${s === d.status ? ' selected' : ''}>${s}</option>`).join('')}</select></td>
      <td>${tgl(d.created_at)}</td><td class="r"><button data-open="${d.id}">Buka</button> <button data-del="${d.id}">Hapus</button></td></tr>`).join('')
      : '<tr><td colspan="6" class="hint">Belum ada dokumen tersimpan. Buat lewat Kasir (tombol Invoice atau BAST) atau menu Dokumen Legal, lalu klik Simpan.</td></tr>';
    el.querySelectorAll('[data-s]').forEach(s => s.onchange = async () => { await db.update('documents', s.dataset.s, { status: s.value }); s.className = 'badge b-' + (CLS[s.value] || 'off'); });
    el.querySelectorAll('[data-open]').forEach(b => b.onclick = () => { sessionStorage.setItem('dtsOpen', b.dataset.open); location.hash = '#dokumen'; });
    el.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => { if (confirm('Hapus dokumen ini dari arsip?')) { await db.remove('documents', b.dataset.del); docs.splice(docs.findIndex(d => d.id === b.dataset.del), 1); draw(); } });
  };
  el.querySelector('#k').onchange = draw; draw();
}
