const short = v => v >= 1e6 ? (v / 1e6).toFixed(1).replace('.0', '') + ' jt' : v >= 1e3 ? Math.round(v / 1e3) + ' rb' : String(v);
export function bars(d) {
  if (!d.some(x => x.value > 0)) return '<p class="hint">Belum ada data omzet untuk ditampilkan.</p>';
  const W = 600, H = 190, pad = 24, step = (W - pad * 2) / d.length, bw = Math.min(56, step - 12), max = Math.max(...d.map(x => x.value));
  return `<svg viewBox="0 0 ${W} ${H + 26}" role="img" aria-label="Grafik omzet diterima per bulan" style="width:100%;max-width:720px">` +
    d.map((x, i) => {
      const h = Math.round(x.value / max * (H - 34)), cx = pad + step * i + step / 2;
      return `<rect x="${cx - bw / 2}" y="${H - h}" width="${bw}" height="${h}" rx="4" style="fill:var(--blue)"/>` +
        `<text x="${cx}" y="${H - h - 6}" text-anchor="middle" font-size="11" style="fill:var(--navy)">${short(x.value)}</text>` +
        `<text x="${cx}" y="${H + 16}" text-anchor="middle" font-size="11" style="fill:var(--mut)">${x.label}</text>`;
    }).join('') + `<line x1="${pad}" x2="${W - pad}" y1="${H}" y2="${H}" style="stroke:var(--line)"/></svg>`;
}
