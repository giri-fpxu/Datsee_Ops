import * as db from './db.js';
import { rp, esc, today, tgl } from './format.js';

export const PAKET = {
  'First Insight Program':     { free: true, hint: 'Gratis: satu business problem, maksimal 3 insight awal. Tidak dihitung sebagai omzet.' },
  'Complete Analytics Project': { hint: 'Proyek berbayar: cleaning, EDA, insight, dashboard, dan laporan sesuai ruang lingkup.' },
  'Analytics Partnership':      { hint: 'Kolaborasi berkelanjutan (bulanan): monitoring, reporting, evaluasi.' },
  'Item tambahan':              { hint: 'Layanan atau biaya lain di luar paket.' }
};
// Harga bawaan 0 karena rate card belum ditetapkan. Isi manual per transaksi.
export const total = t => t.free ? 0 : Math.max((+t.harga || 0) - (+t.diskon || 0), 0);
export function status(t) {
  if (t.free) return ['Free Pilot', 'info'];
  const tot = total(t), p = +t.dibayar || 0;
  if (tot === 0) return ['Belum ada nilai', 'warn'];
  if (p >= tot) return ['Lunas', 'ok'];
  return p > 0 ? ['Dibayar sebagian', 'warn'] : ['Belum bayar', 'warn'];
}
export function summaryHtml(rows) {
  const paid = rows.filter(r => !r.free);
  const tagih = paid.reduce((s, r) => s + total(r), 0);
  const masuk = paid.reduce((s, r) => s + Math.min(+r.dibayar || 0, total(r)), 0);
  const free = rows.filter(r => r.free).length;
  const card = (l, v) => `<div class="card"><span>${l}</span><b>${v}</b></div>`;
  return `<div class="cards">${card('Total tagihan (berbayar)', rp(tagih))}${card('Sudah diterima', rp(masuk))}${card('Belum dibayar', rp(tagih - masuk))}${card('Free Pilot (First Insight)', free + ' proyek')}</div>`;
}

export async function render(el) {
  el.innerHTML = `<h1>Kasir</h1><p class="sub">Catat transaksi dan paket layanan. Total dan status pembayaran dihitung otomatis.</p>
  <div id="sum"></div>
  <form class="card" id="f">
    <label>Tanggal<input type="date" name="tanggal" value="${today()}" required></label>
    <label>Klien<input name="klien" placeholder="Nama usaha klien" required></label>
    <label>Paket<select name="paket">${Object.keys(PAKET).map(p => `<option>${p}</option>`).join('')}</select></label>
    <label>Deskripsi<input name="deskripsi" placeholder="Opsional"></label>
    <label>Harga (Rp)<input type="number" name="harga" min="0" value="0"></label>
    <label>Diskon (Rp)<input type="number" name="diskon" min="0" value="0"></label>
    <label>Dibayar (Rp)<input type="number" name="dibayar" min="0" value="0"></label>
    <button class="pri">Simpan transaksi</button>
    <p class="hint" id="hint" style="grid-column:1/-1"></p>
  </form>
  <div class="tw"><table><thead><tr><th>Tanggal</th><th>Klien</th><th>Paket</th><th class="r">Total</th><th class="r">Dibayar</th><th>Status</th><th class="noprint"></th></tr></thead><tbody id="rows"></tbody></table></div>`;
  const f = el.querySelector('#f'), hint = el.querySelector('#hint');
  const sync = () => {
    const p = PAKET[f.paket.value];
    hint.textContent = p.hint;
    ['harga', 'diskon', 'dibayar'].forEach(n => { f[n].disabled = !!p.free; if (p.free) f[n].value = 0; });
  };
  f.paket.onchange = sync; sync();
  f.onsubmit = async e => {
    e.preventDefault();
    const p = PAKET[f.paket.value];
    await db.insert('transactions', {
      tanggal: f.tanggal.value, klien: f.klien.value.trim(), paket: f.paket.value, deskripsi: f.deskripsi.value.trim(),
      harga: +f.harga.value || 0, diskon: +f.diskon.value || 0, dibayar: +f.dibayar.value || 0, free: !!p.free
    });
    f.klien.value = f.deskripsi.value = ''; f.harga.value = f.diskon.value = f.dibayar.value = 0;
    load();
  };
  async function load() {
    const rows = await db.list('transactions');
    el.querySelector('#sum').innerHTML = summaryHtml(rows);
    el.querySelector('#rows').innerHTML = rows.length ? rows.map(r => {
      const [s, c] = status(r);
      return `<tr><td>${tgl(r.tanggal)}</td><td>${esc(r.klien)}</td><td>${esc(r.paket)}</td><td class="r">${rp(total(r))}</td><td class="r">${rp(r.dibayar)}</td><td><span class="badge b-${c}">${s}</span></td>
      <td class="r noprint">${r.free ? '' : `<button data-pay="${r.id}">Catat bayar</button> <button data-doc="inv" data-id="${r.id}">Invoice</button> `}<button data-doc="bast" data-id="${r.id}">BAST</button> <button data-del="${r.id}">Hapus</button></td></tr>`;
    }).join('') : '<tr><td colspan="7" class="hint">Belum ada transaksi.</td></tr>';
    el.querySelectorAll('[data-doc]').forEach(b => b.onclick = () => { const r = rows.find(x => x.id === b.dataset.id); sessionStorage.setItem('dtsDraft', JSON.stringify({ kind: b.dataset.doc, tx: r })); location.hash = '#dokumen'; });
    el.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => { if (confirm('Hapus transaksi ini?')) { await db.remove('transactions', b.dataset.del); load(); } });
    el.querySelectorAll('[data-pay]').forEach(b => b.onclick = async () => {
      const r = rows.find(x => x.id === b.dataset.pay), v = prompt('Jumlah pembayaran yang diterima (Rp):');
      if (v && +v > 0) { await db.update('transactions', r.id, { dibayar: (+r.dibayar || 0) + +v }); load(); }
    });
  }
  load();
}
