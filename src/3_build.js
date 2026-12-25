/* ---------- 5. Həndəsə qurucusu ---------- */
// etibarsız piksel (NaN/sonsuz) parıltı filtrində bütün ekranı qaraldır: hər materialda süzülür
THREE.ShaderChunk.opaque_fragment += '\n{ vec3 g_=gl_FragColor.rgb; float m_=max(g_.r,max(g_.g,g_.b)); if(!(m_>=0.&&m_<400.&&min(g_.r,min(g_.g,g_.b))>=0.)) gl_FragColor.rgb=vec3(.02); }\n';
const V3 = THREE.Vector3, M4 = THREE.Matrix4;
class Builder {
  constructor() { this.g = {}; }
  // metr əsaslı müstəvi UV: bütün daş üzlüklər eyni miqyasda oturur
  add(mat, geo, m = null, uv = 2) {
    if (geo.index) geo = geo.toNonIndexed(); if (m) geo.applyMatrix4(m);
    if (uv) { const p = geo.attributes.position, n = geo.attributes.normal, u = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { const a = abs(n.getX(i)), b = abs(n.getY(i)), c = abs(n.getZ(i)); let s, t; if (b >= a && b >= c) { s = p.getX(i); t = p.getZ(i); } else if (a >= c) { s = p.getZ(i); t = p.getY(i); } else { s = p.getX(i); t = p.getY(i); } u[i * 2] = s / uv; u[i * 2 + 1] = t / uv; } geo.setAttribute('uv', new THREE.BufferAttribute(u, 2)); }
    for (const k in geo.attributes) if (!['position', 'normal', 'uv'].includes(k)) geo.deleteAttribute(k);
    (this.g[mat] ||= []).push(geo); return this;
  }
  box(mat, x, y, z, w, h, d, uv = 2, ry = 0) { const m = new M4().makeRotationY(ry); m.setPosition(x, y, z); return this.add(mat, new THREE.BoxGeometry(w, h, d), m, uv); }
  cyl(mat, x, y, z, r0, r1, h, n = 20, uv = 2, ax = 'y') { const m = new M4(); if (ax === 'x') m.makeRotationZ(PI / 2); if (ax === 'z') m.makeRotationX(PI / 2); m.setPosition(x, y, z); return this.add(mat, new THREE.CylinderGeometry(r1, r0, h, n, 1, true), m, uv); }
  plane(mat, x, y, z, w, h, dir, fit = 0) { const g = new THREE.PlaneGeometry(w, h), m = new M4(); if (dir === 'x') m.makeRotationY(PI / 2); if (dir === '-x') m.makeRotationY(-PI / 2); if (dir === '-z') m.makeRotationY(PI); if (dir === 'y') m.makeRotationX(-PI / 2); if (dir === '-y') m.makeRotationX(PI / 2); m.setPosition(x, y, z); return this.add(mat, g, m, fit ? 0 : 2); }
  // profili z boyu çəkir; pts=[x,y], normal daxilə (sola) baxır
  sweep(mat, pts, z0, z1, nz = 1, flip = false, uvs = 2, sm = true) {
    const P = [], N = [], U = [], n = pts.length, nr = []; let L = [0]; for (let i = 1; i < n; i++) L[i] = L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const sn = i => { const a = pts[i], b = pts[i + 1], l = L[i + 1] - L[i] || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
    for (let i = 0; i < n; i++) { const a = sn(max(0, i - 1)), b = sn(min(n - 2, i)); const x = a[0] + b[0], y = a[1] + b[1], l = Math.hypot(x, y) || 1; nr.push([x / l, y / l]); }
    const s = flip ? -1 : 1; for (let k = 0; k < nz; k++) { const a = lerp(z0, z1, k / nz), b = lerp(z0, z1, (k + 1) / nz); for (let i = 0; i < n - 1; i++) { const q = [[i, a], [i + 1, a], [i + 1, b], [i, a], [i + 1, b], [i, b]]; const f = sn(i); if ((z1 > z0) !== flip) q.reverse(); for (const [j, z] of q) { P.push(pts[j][0], pts[j][1], z); const m = sm ? nr[j] : f; N.push(m[0] * s, m[1] * s, 0); U.push(z / uvs, L[j] / uvs); } } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); (this.g[mat] ||= []).push(g); return this;
  }
  build(mats, parent, opt = {}) { const out = {}; for (const k in this.g) { const g = mergeGeometries(this.g[k]); this.g[k].forEach(q => q.dispose()); if (opt.post) opt.post(g, k); const m = new THREE.Mesh(g, mats[k]); if (!mats[k]) console.warn('mat?', k); m.name = k; parent.add(m); out[k] = m; } this.g = {}; return out; }
}
const arc = (cx, cy, rx, ry, a0, a1, n) => { const o = []; for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); o.push([cx + cos(a) * rx, cy + sin(a) * ry]); } return o; };
const TUBE = { cy: 1.72, r: 2.62 };
const tubeProfile = () => { const a = Math.asin((-.42 - TUBE.cy) / TUBE.r); return arc(0, TUBE.cy, TUBE.r, TUBE.r, a, PI - a, 22); };

/* ---------- 6. Materiallar ---------- */
// Tunel işığı riyazi hesablanır: 9 m-dən bir lampa, real işıq mənbəyi sərf etmədən
const lampU = { uLamp: { value: new THREE.Color(1, .82, .56) }, uGain: { value: 1 } };
function lampPatch(m) {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, lampU);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aL;attribute vec3 aN;attribute vec2 aA;varying vec3 vL;varying vec3 vN2;varying vec2 vA;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvL=aL;vN2=aN;vA=aA;');
    s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin.replace('( NUM_DIR_LIGHTS > 0 )', '( NUM_DIR_LIGHTS > 99 )')).replace('#include <common>', '#include <common>\nvarying vec3 vL;varying vec3 vN2;varying vec2 vA;uniform vec3 uLamp;uniform float uGain;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
    { float f=mod(vL.z,${LAMP.toFixed(1)})-${(LAMP / 2).toFixed(1)}; float L=0.; vec3 nn=normalize(vN2+ (normal-normalize(vNormal))*.8);
      for(int i=-1;i<2;i++){ vec3 d=vec3(2.25,2.75,0.)-vec3(vL.xy,f+float(i)*${LAMP.toFixed(1)}); float q=dot(d,d)+.05; L+=max(dot(nn,d)/sqrt(q),0.)/q; }
      totalEmissiveRadiance+=diffuseColor.rgb*(uLamp*uGain*(L*2.3+.022)*vA.y+vec3(1.,.93,.82)*vA.x); }`);
  }; return m;
}
const MAT = {};
function makeMaterials() {
  const std = o => new THREE.MeshStandardMaterial(o);
  MAT.tube = lampPatch(std({ map: TEX.ring, normalMap: TEX.ringN, roughness: .82, side: THREE.DoubleSide })); MAT.tube.normalScale.set(1.2, 1.2);
  MAT.bed = lampPatch(std({ map: TEX.conc, normalMap: TEX.concN, roughness: .9 }));
  MAT.rail = lampPatch(std({ color: '#b9b4aa', roughness: .28, metalness: .75 }));
  MAT.dark = lampPatch(std({ color: '#24262a', roughness: .55 }));
  MAT.cable = lampPatch(std({ color: '#33363c', roughness: .45 }));
  MAT.wood = lampPatch(std({ map: TEX.conc, normalMap: TEX.concN, color: '#7d736a', roughness: .9 }));
  MAT.yellow = lampPatch(std({ color: '#8f7434', roughness: .6 }));
  MAT.lampE = new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 3.9, 2.5) });
  MAT.ground = std({ map: TEX.ballast, normalMap: TEX.ballastN, color: '#ffffff', roughness: 1 }); MAT.city = std({ color: '#ffffff', map: TEX.windows, emissiveMap: TEX.windows, emissive: '#ffffff', emissiveIntensity: .9, roughness: .8 }); MAT.fence = std({ map: TEX.lime, normalMap: TEX.limeN, roughness: .9 });
}

/* ---------- 7. Tunel və açıq sahə hissələri ---------- */
const CH = 48;
function trackBits(b, z0, z1, nz, sleepersOnly) {
  for (const x of [-.76, .76]) b.sweep('rail', [[x - .07, -.17], [x - .035, -.14], [x - .036, 0], [x + .036, 0], [x + .035, -.14], [x + .07, -.17]], z0, z1, nz, false, 2, false);
  for (let z = z0 - .4; z > z1; z -= .8) b.box('wood', 0, -.24, z, 2.5, .14, .27);
  b.sweep('yellow', [[1.28, .12], [1.28, .26], [1.5, .26], [1.5, .12]], z0, z1, nz, false, 2, false);
}
function bend(route, s0, gmat) { const f = {}, o = {}; route.frame(s0, o); const ch = cos(-o.h), sh = sin(-o.h); return g => { const p = g.attributes.position, n = g.attributes.normal, N = p.count, aL = new Float32Array(N * 3), aN = new Float32Array(n.array), aA = new Float32Array(N * 2); const memo = new Map(); for (let i = 0; i < N; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), s = s0 - z, key = round(s * 100); route.frame(s, f); let am = memo.get(key); if (am === undefined) { am = route.amb(s); memo.set(key, am); } aL[i * 3] = x; aL[i * 3 + 1] = y; aL[i * 3 + 2] = s; aA[i * 2] = am; aA[i * 2 + 1] = route.isOpen(s) ? 0 : route.inHall(s) ? .15 : 1; const wx = f.x + cos(f.h) * x - o.x, wz = f.z - sin(f.h) * x - o.z; p.setXYZ(i, ch * wx + sh * wz, f.y + y - o.y, -sh * wx + ch * wz); const d = f.h - o.h, nx = n.getX(i), nz = n.getZ(i); n.setXYZ(i, cos(d) * nx + sin(d) * nz, n.getY(i), -sin(d) * nx + cos(d) * nz); } g.setAttribute('aL', new THREE.BufferAttribute(aL, 3)); g.setAttribute('aN', new THREE.BufferAttribute(aN, 3)); g.setAttribute('aA', new THREE.BufferAttribute(aA, 2)); }; }
function buildChunk(route, c) {
  const s0 = c * CH, b = new Builder(), grp = new THREE.Group(), cuts = [s0, s0 + CH];
  for (const q of route.st) if (q.d.t !== 'surface') cuts.push(q.s - HALL, q.s + HALL); for (const o of route.open) cuts.push(o[0], o[1]);
  const C = cuts.filter(v => v >= s0 && v <= s0 + CH).sort((p, q) => p - q);
  trackBits(b, 0, -CH, 16);
  for (let i = 0; i < C.length - 1; i++) {
    const a = C[i], e = C[i + 1]; if (e - a < .01) continue; const m = (a + e) / 2, z0 = s0 - a, z1 = s0 - e, nz = max(1, round((e - a) / 3));
    if (route.isOpen(m)) { const st = route.st.find(q => q.d.t === 'surface'); const near = abs(m - st.s) < 64;
      b.sweep('ground', [[1.6, -.32], [-1.6, -.32], [-2.2, -.5], [-70, -.55]], z0, z1, 2, true); b.sweep('ground', [[70, -.55], [2.2, -.5], [1.6, -.32]], z0, z1, 2, true);
      b.sweep('fence', [[9, -.5], [9, 2.4], [9.4, 2.4], [9.4, -.5]], z0, z1, 1, false, 2, false); const r = RNG(c * 91 + i); for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) { const h = 9 + r() * 24, w = 12 + r() * 10; if (r() < .35) continue; b.box('city', sd * (62 + r() * 50), h / 2 - .5, lerp(z0, z1, (k + r()) / 3), w, h, 14, 24); }
    } else if (!route.inHall(m)) {
      b.sweep('tube', tubeProfile(), z0, z1, nz, false, 4); b.sweep('bed', [[-1.5, -.42], [-1.45, -.3], [1.45, -.3], [1.5, -.42]].reverse(), z0, z1, nz, true, 2, false);
      for (const [x, y, r] of [[-2.42, 2.3, .05], [-2.46, 2.1, .04], [-2.49, 1.95, .04], [-2.5, 1.72, .07], [2.44, 1.3, .06], [2.42, 1.1, .035]]) b.sweep('cable', arc(x, y, r, r, 2 * PI, 0, 5), z0, z1, nz);
      for (let s = Math.ceil((a - 4.5) / LAMP) * LAMP + 4.5; s < e; s += LAMP) { b.box('dark', 2.32, 2.78, s0 - s, .12, .2, .62, 2); b.box('lampE', 2.23, 2.76, s0 - s, .08, .11, .5, 2); }
      for (let s = Math.ceil(a / 3) * 3; s < e; s += 3) b.box('dark', -2.5, 2.02, s0 - s, .08, .75, .06);
    } else { b.sweep('bed', [[1.6, -.3], [-1.6, -.3]], z0, z1, 1, true, 2, false); }
  }
  const o = {}; route.frame(s0, o); grp.position.set(o.x, o.y, o.z); grp.rotation.y = o.h; const ms = b.build(MAT, grp, { post: bend(route, s0) }); if (ms.lampE) ms.lampE.layers.enable(1); return grp;
}
