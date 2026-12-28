// Peta mukim (Leaflet). Warna = bilangan kes. Lokasi rumah tidak diplot; alamat tepat dibuka melalui Google Maps.
import { tajuk } from './proses.js';
export const WARNA = ['#F3F6F6', '#CFE6E8', '#8FC6CC', '#4A9FAC', '#1F7A8C', '#0B4A59'];
export function had(maks) { if (maks <= 5) return [1, 2, 3, 4, 5].slice(0, Math.max(1, maks)); const h = [1]; for (const f of [.1, .25, .5, .75]) { const v = Math.max(h.at(-1) + 1, Math.round(maks * f)); if (v <= maks) h.push(v); } return h; }
export class Peta {
  constructor(el, geo, klik) {
    const L = window.L;
    this.map = L.map(el, { zoomSnap: .25, scrollWheelZoom: true });
    this.osm = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap contributors' });
    this.sat = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19, attribution: 'Imej: Esri, Maxar, Earthstar Geographics' });
    this.osm.addTo(this.map); this.lap = {}; this.lbl = {};
    this.g = L.geoJSON(geo, { onEachFeature: (f, l) => { const m = f.properties.mukim.toUpperCase(); this.lap[m] = l; l.on('click', () => klik(m)); } }).addTo(this.map);
    for (const [m, l] of Object.entries(this.lap)) this.lbl[m] = L.tooltip({ permanent: true, direction: 'center', className: 'lbl', interactive: false }).setLatLng(m === 'GEMEREH' ? [2.497, 102.783] : l.getBounds().getCenter()).setContent('').addTo(this.map);
    this.semua();
  }
  semua() { this.map.fitBounds(this.g.getBounds(), { padding: [6, 6] }); }
  satelit(ya) { this.map.removeLayer(ya ? this.osm : this.sat); (ya ? this.sat : this.osm).addTo(this.map); this.ya = ya; }
  lukis(kira, pilih, zum) {
    const h = had(Math.max(0, ...Object.values(kira)));
    for (const [m, l] of Object.entries(this.lap)) {
      const v = kira[m] || 0, i = h.filter(x => v >= x).length;
      l.setStyle({ color: m === pilih ? '#C2410C' : '#12313A', weight: m === pilih ? 4 : 1.2, fillColor: WARNA[i], fillOpacity: this.ya ? .5 : .72 });
      if (m === pilih) l.bringToFront();
      this.lbl[m].setContent(`<b>${v.toLocaleString('en-US')}</b><br>${tajuk(m)}`);
    }
    if (zum) pilih ? this.map.fitBounds(this.lap[pilih].getBounds(), { padding: [12, 12] }) : this.semua();
    return h;
  }
  saiz() { this.map.invalidateSize(); }
}
