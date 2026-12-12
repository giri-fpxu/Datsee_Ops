import * as db from './db.js';
import { esc, today, tgl } from './format.js';
import { status, total } from './kasir.js';

export const TAHAP = ['Outreach', 'Discovery', 'First Insight', 'Presentasi', 'Konversi', 'Tidak lanjut'];
const KANAL = ['Instagram', 'LinkedIn', 'Email', 'WhatsApp', 'Langsung'];
const SAMPAI_FI = ['First Insight', 'Presentasi', 'Konversi'];

export function kpiHtml(p, tx) {
  const bulan = today().slice(0, 7), reached = p.filter(x => SAMPAI_FI.includes(x.tahap)).length, conv = p.filter(x => x.tahap === 'Konversi').length;
  const belum = tx.filter(r => !r.free && total(r) > 0 && status(r)[0] !== 'Lunas').length;
  const c = (l, v, n = '') => `<div class="card"><span>${l}</span><b>${v}</b>${n ? `<span>${n}</span>` : ''}</div>`;
  return `<div class="cards">${c('Total prospek', p.length)}${c('Outreach bulan ini', p.filter(x => x.tanggal.startsWith(bulan)).length)}${c('First Insight berjalan', p.filter(x => x.tahap === 'First Insight' || x.tahap === 'Presentasi').length)}${c('Konversi First Insight', reached ? Math.round(conv / reached * 100) + '%' : '-', `${conv} dari ${reached} prospek`)}${c('Transaksi berbayar belum lunas', belum)}</div>`;
}

export async function render(el) {
  const sel = (n, a, v) => `<select name="${n}">${a.map(x => `<option${x === v ? ' selected' : ''}>${x}</option>`).join('')}</select>`;
  el.innerHTML = `<h1>Prospek</h1><p class="sub">Pantau calon klien dari outreach sampai konversi. Data ini menjadi dasar KPI akuisisi di Beranda.</p>
  <form class="card" id="f">
    <label>Tanggal kontak<input type="date" name="tanggal" value="${today()}" required></label>
    <label>Usaha<input name="usaha" placeholder="Nama usaha calon klien" required></label>
    <label>Kanal${sel('kanal', KANAL)}</label>
    <label>Tahap${sel('tahap', TAHAP)}</label>
    <label>Catatan<input name="catatan" placeholder="Opsional"></label>
    <button class="pri">Tambah prospek</button>
    <p class="hint" style="grid-column:1/-1">Konversi dihitung dari prospek yang mencapai First Insight lalu berstatus Konversi. Prospek yang berhenti di tengah, tandai "Tidak lanjut".</p>
  </form>
  <div class="tw"><table><thead><tr><th>Tanggal</th><th>Usaha</th><th>Kanal</th><th>Tahap</th><th>Catatan</th><th></th></tr></thead><tbody id="rows"></tbody></table></div>`;
  const f = el.querySelector('#f');
  f.onsubmit = async e => {
    e.preventDefault();
    await db.insert('prospects', { tanggal: f.tanggal.value, usaha: f.usaha.value.trim(), kanal: f.kanal.value, tahap: f.tahap.value, catatan: f.catatan.value.trim() });
    f.usaha.value = f.catatan.value = ''; load();
  };
  async function load() {
    const rows = await db.list('prospects');
    el.querySelector('#rows').innerHTML = rows.length ? rows.map(r => `<tr><td>${tgl(r.tanggal)}</td><td>${esc(r.usaha)}</td><td>${esc(r.kanal)}</td>
      <td><select data-t="${r.id}">${TAHAP.map(t => `<option${t === r.tahap ? ' selected' : ''}>${t}</option>`).join('')}</select></td>
      <td>${esc(r.catatan)}</td><td class="r"><button data-del="${r.id}">Hapus</button></td></tr>`).join('') : '<tr><td colspan="6" class="hint">Belum ada prospek.</td></tr>';
    el.querySelectorAll('[data-t]').forEach(s => s.onchange = async () => { await db.update('prospects', s.dataset.t, { tahap: s.value }); });
    el.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => { if (confirm('Hapus prospek ini?')) { await db.remove('prospects', b.dataset.del); load(); } });
  }
  load();
}
