import * as db from './db.js';
import { rp, esc } from './format.js';
import { total, status } from './kasir.js';
import { bars } from './chart.js';

const KATEGORI = ['Complete Analytics Project', 'Analytics Partnership', 'Item tambahan'];
const sum = (a, f) => a.reduce((s, x) => s + f(x), 0);
const terima = r => Math.min(+r.dibayar || 0, total(r));
const bln = (m, o) => new Date(m + '-01').toLocaleDateString('id-ID', o);

export async function render(el) {
  const all = await db.list('transactions');
  const months = [...new Set(all.map(r => r.tanggal.slice(0, 7)))].sort();
  el.innerHTML = `<h1>Omzet</h1><p class="sub">Pemasukan dari proyek berbayar, dihitung berdasarkan tanggal transaksi. First Insight (Free Pilot) dipisah dan tidak dihitung sebagai omzet.</p>
  <label style="max-width:240px;display:block;margin-bottom:12px">Periode<select id="p"><option value="">Semua periode</option>${months.slice().reverse().map(m => `<option value="${m}">${bln(m, { month: 'long', year: 'numeric' })}</option>`).join('')}</select></label>
  <div id="o"></div>`;
  const draw = () => {
    const per = el.querySelector('#p').value, rows = per ? all.filter(r => r.tanggal.startsWith(per)) : all;
    const paid = rows.filter(r => !r.free), pilot = rows.filter(r => r.free);
    const tagih = sum(paid, total), masuk = sum(paid, terima);
    const card = (l, v, n = '') => `<div class="card"><span>${l}</span><b>${v}</b>${n ? `<span>${n}</span>` : ''}</div>`;
    const kat = KATEGORI.map(k => { const x = paid.filter(r => r.paket === k); return `<tr><td>${k}</td><td class="r">${x.length}</td><td class="r">${rp(sum(x, total))}</td><td class="r">${rp(sum(x, terima))}</td></tr>`; }).join('');
    const sts = {};
    paid.forEach(r => { const s = status(r)[0], c = status(r)[1]; (sts[s] = sts[s] || { c, n: 0, tagih: 0, masuk: 0 }); sts[s].n++; sts[s].tagih += total(r); sts[s].masuk += terima(r); });
    const stsRows = Object.entries(sts).map(([s, v]) => `<tr><td><span class="badge b-${v.c}">${s}</span></td><td class="r">${v.n}</td><td class="r">${rp(v.tagih)}</td><td class="r">${rp(v.masuk)}</td></tr>`).join('') || '<tr><td colspan="4" class="hint">Belum ada transaksi berbayar.</td></tr>';
    const paidClients = new Set(all.filter(r => !r.free && total(r) > 0).map(r => r.klien.trim().toLowerCase()));
    const pClients = [...new Set(pilot.map(r => r.klien.trim().toLowerCase()))];
    const lanjut = pClients.filter(c => paidClients.has(c)).length;
    const perBulan = months.map(m => ({ label: bln(m, { month: 'short', year: '2-digit' }), value: sum(all.filter(r => !r.free && r.tanggal.startsWith(m)), terima) }));
    el.querySelector('#o').innerHTML = `<div class="cards">${card('Omzet diterima', rp(masuk))}${card('Total tagihan', rp(tagih))}${card('Piutang (belum dibayar)', rp(tagih - masuk))}${card('Free Pilot (bukan omzet)', pilot.length + ' proyek', pClients.length ? `${lanjut} dari ${pClients.length} klien lanjut berbayar` : 'Belum ada')}</div>
    <h3 class="sec">Omzet diterima per bulan</h3><div class="card">${bars(perBulan)}</div>
    <h3 class="sec">Per kategori layanan</h3><div class="tw"><table><thead><tr><th>Kategori</th><th class="r">Transaksi</th><th class="r">Tagihan</th><th class="r">Diterima</th></tr></thead><tbody>${kat}</tbody></table></div>
    <h3 class="sec">Per status pembayaran</h3><div class="tw"><table><thead><tr><th>Status</th><th class="r">Transaksi</th><th class="r">Tagihan</th><th class="r">Diterima</th></tr></thead><tbody>${stsRows}</tbody></table></div>`;
  };
  el.querySelector('#p').onchange = draw; draw();
}
