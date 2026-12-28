// Carta SVG ringkas (tiada pustaka luar).
const F = 'font-family="system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif"';
function langkah(m) { const s = Math.max(m, 1) / 4, p = 10 ** Math.floor(Math.log10(s)); for (const k of [1, 2, 2.5, 5, 10]) if (k * p >= s) return Math.max(1, Math.round(k * p)); return 10 * p; }
// data: [{x: label, v: bilangan|null}], sorot: indeks minggu semasa
export function bar(data, { W = 800, H = 260, sorot = -1, nama = 'Kes', ringkas = false } = {}) {
  const L = ringkas ? 26 : 38, R = W - 6, T = 16, B = H - (ringkas ? 20 : 38), n = data.length || 1;
  const maks0 = Math.max(1, ...data.map(d => d.v || 0)), st = langkah(maks0), maks = Math.ceil(maks0 / st) * st;
  const y = v => B - (B - T) * v / maks, lb = (R - L) / n, bw = Math.min(34, lb * .76);
  const o = [`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${nama} mengikut minggu epidemiologi">`];
  for (let v = 0; v <= maks; v += ringkas ? maks : st) o.push(`<line x1="${L}" x2="${R}" y1="${y(v)}" y2="${y(v)}" stroke="#DCE5E6"/><text x="${L - 6}" y="${y(v) + 4}" font-size="12" fill="#53666B" text-anchor="end" ${F}>${v}</text>`);
  const lang = n <= 14 ? 1 : ringkas ? 10 : W < 560 ? 5 : n > 30 ? 4 : 2;
  data.forEach((d, i) => {
    const x = L + lb * i + (lb - bw) / 2;
    if (d.v != null) o.push(`<g class="b"><rect x="${L + lb * i}" y="${T}" width="${lb}" height="${B - T}" fill="transparent"/><rect class="i" x="${x.toFixed(1)}" y="${y(d.v).toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(0, B - y(d.v)).toFixed(1)}" rx="1.5" fill="${i === sorot ? '#C2410C' : '#1F7A8C'}"/><title>${d.x}: ${d.v} kes</title></g>`);
    if (!ringkas && d.v > 0 && (d.v === maks0 || (i === sorot && !(data[i - 1]?.v > d.v)))) o.push(`<text x="${x + bw / 2}" y="${y(d.v) - 4}" font-size="12" font-weight="700" fill="#12313A" text-anchor="middle" ${F}>${d.v}</text>`);
    const akhir = i === n - 1; if (akhir || ((+d.w % lang === 0 || i === 0 || lang === 1) && n - 1 - i >= lang * .7)) o.push(`<text x="${L + lb * (i + .5)}" y="${B + 15}" font-size="11.5" fill="#53666B" text-anchor="middle" ${F}>${d.w}</text>`);
  });
  if (!ringkas) o.push(`<text x="${(L + R) / 2}" y="${H - 4}" font-size="12" fill="#53666B" text-anchor="middle" ${F}>Minggu epidemiologi</text>`);
  return o.join('') + '</svg>';
}
