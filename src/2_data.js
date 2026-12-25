/* ---------- 3. Xətlər və 27 stansiya ---------- */
// t: növ (pylon, column, vault, surface); lt: işıq; col: sütun forması; fp: döşəmə naxışı; art/pan: mozaika
const ST = {
  'İçərişəhər': { t: 'pylon', wall: '#ead6cc', floor: '#7b3a33', floor2: '#c9a99a', fp: 'stripe', art: 'fort', pan: 'fort', lt: 'strip', k: '#ffe2b8' },
  'Sahil': { t: 'pylon', wall: '#f3efe6', floor: '#8d8a86', floor2: '#efe9dc', fp: 'hex', art: 'gold', pan: 'gold', lt: 'round', k: '#fff0d6' },
  '28 May': { t: 'pylon', wall: '#f4ecdd', floor: '#c7b79c', floor2: '#7a3b2c', fp: 'star', art: 'crescent', pan: 'carpet', lt: 'cells', k: '#fff1dc' },
  'Gənclik': { t: 'column', wall: '#e9e2d3', floor: '#6b6660', floor2: '#cfc5b2', fp: 'rhomb', art: 'sport', pan: 'sport', lt: 'strip', col: 'flare', k: '#fff2dd', arches: 1 },
  'Nəriman Nərimanov': { t: 'column', wall: '#efeae0', colc: '#2a2a2d', floor: '#3b3c40', floor2: '#f2eee4', fp: 'rhomb', art: 'carpet', pan: 'carpet', lt: 'strip', col: 'sq', k: '#fff4e2' },
  'Ulduz': { t: 'column', wall: '#e3cfc0', floor: '#58534f', floor2: '#f1ebe0', fp: 'dots', art: 'stars', pan: 'stars', lt: 'saw', col: 'sq', k: '#fff6e8' },
  'Koroğlu': { t: 'column', wall: '#eceae4', floor: '#d8d2c6', floor2: '#3c3f45', fp: 'stripe', art: 'horse', pan: 'horse', lt: 'round', col: 'round', k: '#f4f6ff', metal: 1 },
  'Qara Qarayev': { t: 'column', wall: '#dfe3e2', floor: '#54606b', floor2: '#d6dbd9', fp: 'stripe', art: 'music', pan: 'music', lt: 'strip', col: 'oct', k: '#eef4ff' },
  'Neftçilər': { t: 'column', wall: '#e6dcc8', floor: '#6f4a3a', floor2: '#c9b18a', fp: 'carpet', art: 'oil', pan: 'oil', lt: 'cells', col: 'sq', k: '#fff0d2' },
  'Xalqlar Dostluğu': { t: 'column', wall: '#f5f3ee', floor: '#7d3f3a', floor2: '#ddcfba', fp: 'carpet', art: 'carpet', av: 1, pan: 'carpet', lt: 'round', col: 'flare', k: '#fff3df' },
  'Əhmədli': { t: 'column', wall: '#dcd6cb', floor: '#49525a', floor2: '#b9b2a4', fp: 'hex', art: 'tower', pan: 'carpet', av: 2, lt: 'saw', col: 'oct', k: '#fdf6ea' },
  'Həzi Aslanov': { t: 'column', wall: '#d9d9d8', floor: '#8c8d90', floor2: '#f4f3ef', fp: 'rhomb', art: 'carpet', av: 2, pan: 'carpet', lt: 'cells', col: 'round', thick: 1, k: '#fff5e6' },
  'Bakmil': { t: 'surface', wall: '#d5d0c4', floor: '#77756f', floor2: '#b3ab9b', fp: 'stripe', art: 'oil', pan: 'oil', k: '#ffe8c4' },
  'Dərnəgül': { t: 'vault', wall: '#eef0f0', floor: '#5d6a73', floor2: '#dfe4e4', fp: 'stripe', art: 'carpet', av: 1, pan: 'carpet', lt: 'rings', k: '#f1f6ff' },
  'Azadlıq prospekti': { t: 'vault', wall: '#f2ecdf', floor: '#9b8468', floor2: '#efe5d2', fp: 'hex', art: 'crescent', pan: 'carpet', lt: 'ribs', k: '#fff3e0' },
  'Nəsimi': { t: 'column', wall: '#f1f0ec', floor: '#6a6d74', floor2: '#eceae3', fp: 'star', art: 'riders', av: 1, pan: 'tower', lt: 'strip', col: 'round', metal: 1, k: '#fff6ea' },
  'Memar Əcəmi': { t: 'column', wall: '#eadfc9', floor: '#6d5a48', floor2: '#cdbb98', fp: 'star', art: 'tower', pan: 'tower', lt: 'cells', col: 'oct', k: '#ffeccc' },
  '20 Yanvar': { t: 'column', wall: '#ddd8d2', floor: '#3f3a3c', floor2: '#8f2a2e', fp: 'stripe', art: 'carnation', pan: 'carnation', lt: 'strip', col: 'sq', k: '#fff1e0' },
  'İnşaatçılar': { t: 'column', wall: '#e7e3da', floor: '#7a6f62', floor2: '#cfc6b6', fp: 'dots', art: 'crane', pan: 'crane', lt: 'saw', col: 'sq', k: '#fff4e4' },
  'Elmlər Akademiyası': { t: 'pylon', wall: '#f3eee3', floor: '#4a4c50', floor2: '#f5f2ea', fp: 'star', art: 'science', pan: 'science', lt: 'round', k: '#ffeed2' },
  'Nizami': { t: 'pylon', wall: '#f5ead6', floor: '#6b2f2b', floor2: '#d9b37a', fp: 'carpet', art: 'sun', pan: 'riders', lt: 'lamp', k: '#ffd99a', gold: 1 },
  'Cəfər Cabbarlı': { t: 'pylon', wall: '#e5ddd0', floor: '#5a3a44', floor2: '#cbb9a4', fp: 'rhomb', art: 'riders', av: 2, pan: 'carpet', av2: 1, lt: 'strip', k: '#ffebd0' },
  'Xətai': { t: 'pylon', wall: '#e8dfd2', floor: '#36383e', floor2: '#b89c66', fp: 'star', art: 'riders', av: 0, pan: 'carpet', lt: 'round', k: '#ffe9c8' },
  'Xocəsən': { t: 'surface', wall: '#e9e7ee', floor: '#8b8791', floor2: '#5c3d73', fp: 'stripe', art: 'flame', pan: 'flame', k: '#f4efff' },
  'Avtovağzal': { t: 'vault', wall: '#efedf3', floor: '#77717f', floor2: '#e3dfea', fp: 'stripe', art: 'flame', pan: 'flame', lt: 'ribs', k: '#f6f2ff' },
  'Memar Əcəmi-2': { t: 'vault', wall: '#efe7d8', floor: '#8a7a66', floor2: '#4d3a63', fp: 'star', art: 'tower', pan: 'tower', lt: 'rings', k: '#fff1de' },
  '8 Noyabr': { t: 'vault', wall: '#f3f1ee', floor: '#5a5560', floor2: '#cfc8d6', fp: 'hex', art: 'crescent', pan: 'flame', lt: 'rings', k: '#fbf4ff' }
};
const LINES = [
  { id: 'q', n: 'Qırmızı xətt', c: '#e0303a', s: ['İçərişəhər', 'Sahil', '28 May', 'Gənclik', 'Nəriman Nərimanov', 'Ulduz', 'Koroğlu', 'Qara Qarayev', 'Neftçilər', 'Xalqlar Dostluğu', 'Əhmədli', 'Həzi Aslanov'] },
  { id: 'y', n: 'Yaşıl xətt', c: '#23a35a', s: ['Dərnəgül', 'Azadlıq prospekti', 'Nəsimi', 'Memar Əcəmi', '20 Yanvar', 'İnşaatçılar', 'Elmlər Akademiyası', 'Nizami'] },
  { id: 'b', n: 'Bənövşəyi xətt', c: '#9257c7', s: ['Xocəsən', 'Avtovağzal', 'Memar Əcəmi-2', '8 Noyabr'] },
  { id: 'x', n: 'Xətai məkiyi', c: '#23a35a', s: ['Cəfər Cabbarlı', 'Xətai'] },
  { id: 'm', n: 'Bakmil qolu', c: '#e0303a', s: ['Nəriman Nərimanov', 'Bakmil'] }
];

/* ---------- 4. Marşrut: mərkəz xətti, dönmələr, sürət həddi ---------- */
const HALL = 58, PLAT = 52, STOP = 50, LAMP = 9;
class Route {
  constructor(names, seed) {
    const r = RNG(seed); this.names = names; this.st = []; this.zones = []; this.sig = []; let s = 170; const segs = [];
    names.forEach((n, i) => { this.st.push({ n, d: ST[n], s, i }); if (i < names.length - 1) { const L = 620 + floor(r() * 300); segs.push([s, s + L, r]); s += L; } });
    this.len = s + 170; const N = this.len + 2 | 0, X = this.X = new Float64Array(N), Y = this.Y = new Float64Array(N), Z = this.Z = new Float64Array(N), H = this.H = new Float64Array(N), K = new Float64Array(N);
    this.open = this.st.filter(q => q.d.t === 'surface').map(q => q.i === 0 ? [-1e4, q.s + 230] : [q.s - 230, 1e5]);
    for (const [a, b] of segs) {
      const f0 = this.isOpen(a + 100) ? 240 : 100, f1 = this.isOpen(b - 100) ? 240 : 100, A = a + f0, L = b - f1 - A; let sg = r() < .5 ? -1 : 1;
      for (const [u, v] of L > 330 ? [[0, .46], [.54, 1]] : [[.1, .9]]) { const R = 170 + r() * 260, p = A + L * u, q = A + L * v; for (let i = floor(p); i < q; i++) K[i] += sg / R * pow(sin(PI * (i - p) / (q - p)), 2) ; if (R < 290) this.zones.push({ a: p + (q - p) * .2, b: p + (q - p) * .8, v: R < 220 ? 45 : 55 }); sg = -sg; }
      const dip = 2 + r() * 2.5; for (let i = floor(A); i < A + L; i++) Y[i] = -dip * pow(sin(PI * (i - A) / L), 2);
      this.sig.push({ s: A + L * (.45 + r() * .2), red: 0, seg: this.sig.length });
    }
    for (const q of this.st) this.zones.push({ a: q.s - 70, b: q.s + 60, v: 60 });
    let x = 0, z = 0, h = 0; for (let i = 0; i < N; i++) { X[i] = x; Z[i] = z; H[i] = h; h += K[i]; x -= sin(h); z -= cos(h); }
    this.top = 75;
  }
  isOpen(s) { return this.open.some(o => s > o[0] && s < o[1]); }
  inHall(s) { return this.st.some(q => q.d.t !== 'surface' && abs(s - q.s) < HALL); }
  frame(s, o) { s = clamp(s, 0, this.len - 1); const i = floor(s), f = s - i; o.x = lerp(this.X[i], this.X[i + 1], f); o.y = lerp(this.Y[i], this.Y[i + 1], f); o.z = lerp(this.Z[i], this.Z[i + 1], f); o.h = lerp(this.H[i], this.H[i + 1], f); return o; }
  limit(s) { let v = this.top; for (const z of this.zones) if (s > z.a && s < z.b) v = min(v, z.v); return v; }
  amb(s) { let a = 0; for (const q of this.st) { const d = abs(s - q.s) - HALL; if (d < 40) a = max(a, d < 0 ? .3 : .3 * Math.exp(-d / 9)); } for (const o of this.open) { const d = max(o[0] - s, s - o[1]); a = max(a, d < 0 ? .5 : .5 * Math.exp(-d / 10)); } return a; }
}
