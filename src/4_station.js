/* ---------- 8. Stansiya zalları ---------- */
const PY = 1.1, EDGE = -1.5, SX = 2.7;
const REFL = { rt: null, m: new M4(), on: { value: 0 }, tex: { value: null }, floors: [] };
function reflPatch(m, amt = 1) { m.onBeforeCompile = s => { s.uniforms.tRef = REFL.tex; s.uniforms.uRM = { value: REFL.m }; s.uniforms.uRO = REFL.on; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 uRM;varying vec4 vRef;').replace('#include <project_vertex>', '#include <project_vertex>\nvRef=uRM*modelMatrix*vec4(transformed,1.);'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tRef;uniform float uRO;varying vec4 vRef;').replace('#include <opaque_fragment>', `if(uRO>.01){ vec2 q=vRef.xy/vRef.w; float g=diffuseColor.g; q+=(g-.4)*.004; float fr=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),4.); vec3 rc=textureLod(tRef,q,1.4).rgb*.6+textureLod(tRef,q,3.4).rgb*.4; outgoingLight=outgoingLight*(1.-.45*fr)+min(rc,vec3(3.))*(.07+.75*fr)*uRO*${amt.toFixed(2)}; }\n#include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'rf' + amt; return m; }

function aoFloor(st) { // sütun dibi kölgələri və lampa işığı bir xəritədə
  const { W, cols, d } = st, c = canvas(256, 1024), x = c.getContext('2d'); x.fillStyle = '#e4e4e4'; x.fillRect(0, 0, 256, 1024); const X = v => (v - (EDGE - W)) / W * 256, Z = v => (v + PLAT) / (2 * PLAT) * 1024;
  x.filter = 'blur(5px)'; x.fillStyle = 'rgba(0,0,0,.6)'; for (const [a, b, e, f] of cols) x.fillRect(X(a) - 3, Z(e) - 3, X(b) - X(a) + 6, Z(f) - Z(e) + 6);
  x.filter = 'blur(9px)'; x.fillStyle = 'rgba(255,255,255,.5)'; const cx = X(EDGE - W / 2); for (let z = -PLAT; z < PLAT; z += 5.2) { x.beginPath(); x.ellipse(cx, Z(z), 40, 18, 0, 0, 7); x.fill(); } x.filter = 'none'; const t = texFrom(c, false); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t;
}
function escalator(b, cx, z0) { // z0-dan yuxarı, 30°
  const L = 32, m = new M4().set(1, 0, 0, cx, 0, 1, .5, PY, 0, 0, cos(PI / 6), z0 + .45, 0, 0, 0, 1); const e = new Builder();
  e.sweep('ceil', arc(0, .9, 2.9, 2.5, -.05, PI + .05, 18), -.6, L, 1); for (const s of [-1, 1]) e.box('wall', s * 2.92, .3, L / 2 - .3, .1, 1.8, L + .6);
  for (const x of [-2.15, -.72, .72, 2.15]) { e.box('dark2', x, .42, L / 2, .34, .86, L); e.box('metal', x, .87, L / 2, .36, .04, L); for (const q of [-.1, .1]) e.box('black', x + q * 1.2, .96, L / 2, .07, .09, L); }
  for (const x of [-2.62, 2.62]) e.box('metal', x, .8, L / 2, .6, .05, L); e.box('black', 0, -.42, L / 2, 5.8, .1, L);
  { const p = new THREE.Shape(); p.moveTo(-3, -.05); p.lineTo(-3, 3.5); p.lineTo(3, 3.5); p.lineTo(3, -.05); p.lineTo(2.88, -.05); for (const [ax, ay] of arc(0, .9, 2.88, 2.46, 0, PI, 28)) p.lineTo(ax, ay); p.lineTo(-2.88, -.05); b.add('wall', new THREE.ExtrudeGeometry(p, { depth: .34, bevelEnabled: false }), new M4().makeTranslation(cx, PY, z0 + .02)); b.box('gold', cx, PY + .012, z0 + .62, 5.7, .03, .06); b.box('metal', cx, PY - .02, z0 + .36, 5.8, .05, .8); }
  for (let z = 1.5; z < L; z += 3.4) for (const x of [-.72, .72]) { e.cyl('gold', x, 1.35, z, .03, .03, .8, 8); }
  for (let z = 1.5; z < L; z += 3.4) for (const x of [-.72, .72]) e.add('lampS', new THREE.SphereGeometry(.13, 12, 8), new M4().makeTranslation(x, 1.84, z), 0);
  e.plane('lampS', 0, .9, L, 5.8, 5.4, '-z');
  for (const k in e.g) for (const g of e.g[k]) { g.applyMatrix4(m); (b.g[k] ||= []).push(g); }
}
// kub xəritənin orta parlaqlığını ölçür və zalı eyni ekspozisiyaya gətirir
function cubeGain(renderer, rt, target) { const n = rt.width, b = new Uint16Array(n * n * 4); let L = 0, c = 0; for (let f = 0; f < 6; f++) { renderer.readRenderTargetPixels(rt, 0, 0, n, n, b, f); for (let i = 0; i < n * n; i += 5) { L += min(12, .25 * THREE.DataUtils.fromHalfFloat(b[i * 4]) + .65 * THREE.DataUtils.fromHalfFloat(b[i * 4 + 1]) + .1 * THREE.DataUtils.fromHalfFloat(b[i * 4 + 2])); c++; } } return clamp(target / (L / c + 1e-4), .3, 30); }
function lineMap(line, cur) { const c = canvas(1024, 384), x = c.getContext('2d'), n = line.s.length; x.fillStyle = '#f6f4ee'; x.fillRect(0, 0, 1024, 384); x.fillStyle = line.c; x.fillRect(0, 0, 1024, 58); x.fillStyle = '#fff'; x.font = `800 36px ${FONT}`; x.fillText(line.n, 28, 42); x.fillStyle = line.c; const a = 60, w = 860 / max(1, n - 1); x.fillRect(a, 296, 860, 12); line.s.forEach((s, i) => { const X = a + i * w; x.fillStyle = line.c; x.beginPath(); x.arc(X, 302, 15, 0, 7); x.fill(); x.fillStyle = s === cur ? line.c : '#fff'; x.beginPath(); x.arc(X, 302, 8, 0, 7); x.fill(); x.save(); x.translate(X + 2, 276); x.rotate(-.75); x.fillStyle = '#1b1e22'; x.font = `${s === cur ? 800 : 600} 25px ${FONT}`; x.fillText(s, 0, 0); x.restore(); }); const t = texFrom(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; }
class Station {
  constructor(q, line, quality) {
    this.q = q; this.line = line; const d = this.d = q.d; this.name = q.n; this.group = new THREE.Group(); this.cols = [];
    const W = this.W = d.t === 'pylon' ? 17 : d.t === 'surface' ? 8 : 10.4, cx = this.cx = EDGE - W / 2, ox = this.ox = 2 * EDGE - W; // əks yolun oxu
    const b = new Builder(), T = this.tex = [], std = o => new THREE.MeshStandardMaterial(o), keep = t => (T.push(t), t);
    const k = new THREE.Color(d.k).lerp(new THREE.Color('#fff'), .68), hot = v => new THREE.MeshBasicMaterial({ color: k.clone().multiplyScalar(v) });
    const floorT = keep(texFrom(floorCanvas(d))), M = this.mats = {
      wall: std({ map: TEX.marble, color: d.wall, roughness: .26 }), col: std({ map: TEX.marble2, color: d.colc || d.wall, roughness: .18 }), plinth: std({ map: TEX.dark || TEX.granite, color: '#6f6862', roughness: .2 }), ceil: std({ map: TEX.plaster, normalMap: TEX.plasterN || null, normalScale: new THREE.Vector2(.5, .5), color: '#f6f1e7', roughness: .85, side: THREE.DoubleSide }),
      floor: reflPatch(std({ map: floorT, roughness: .42, roughnessMap: TEX.smudge || null })), edge: std({ map: TEX.granite, color: '#cfcac0', roughness: .4 }), tact: std({ color: '#d3a232', roughness: .75, normalMap: TEX.tactN || null }), bench: std({ map: TEX.wood || null, color: '#d9c2ae', roughness: .42 }), sos: std({ color: '#c22a2f', roughness: .35 }), metal: std({ color: '#c9ccd0', metalness: 1, roughness: .42, roughnessMap: TEX.metalR || null }), gold: std({ color: '#d9a859', metalness: 1, roughness: .3 }),
      dark2: std({ color: '#3a2c24', roughness: .35 }), black: std({ color: '#111214', roughness: .4 }), lampS: hot(4.6), lampB: hot(5.5), lampD: hot(1.9), line: std({ color: line.c, roughness: .35, emissive: line.c, emissiveIntensity: .12 }), relief: std({ map: TEX.marble, color: d.wall, roughness: .5 })
    };
    const art = (key, n, w, h, v) => { M[key] = std({ map: keep(mosaic(n, w, h, v)), roughness: .3, metalness: d.gold ? .15 : 0 }); };
    art('art', d.art, 320, 200, d.av || 0); for (let i = 0; i < 4; i++) art('pan' + i, d.pan, 256, 150, (d.av || 0) + i);
    M.sign = std({ map: keep(textTex(q.n.replace('-2', ''), { bg: '#f4f1ea', fg: '#17191d', stripe: line.c, w: 1024, h: 170, size: 118 })), roughness: .4, emissive: '#fff', emissiveMap: null, emissiveIntensity: 0 });
    M.wayout = new THREE.MeshBasicMaterial({ map: keep(textTex('Şəhərə çıxış', { bg: '#1c4f9c', w: 512, h: 90, size: 60 })), color: new THREE.Color(1.6, 1.6, 1.6) }); Object.assign(M, MAT);
    const H = d.t === 'pylon' ? 5.1 : d.t === 'vault' ? 3.2 : 4.75;
    // platforma
    b.box('edge', EDGE - .06, .35, 0, .12, 1.46, 2 * PLAT); b.box('edge', EDGE - W + .06, .35, 0, .12, 1.46, 2 * PLAT); b.box('edge', EDGE - .2, PY + .004, 0, .4, .012, 2 * PLAT); b.box('edge', EDGE - W + .2, PY + .004, 0, .4, .012, 2 * PLAT); b.box('tact', EDGE - .75, PY + .006, 0, .3, .012, 2 * PLAT, .3); b.box('tact', EDGE - W + .75, PY + .006, 0, .3, .012, 2 * PLAT, .3);
    // əks yol
    const ob = new Builder(), stub = d.t === 'surface' ? 90 : HALL + 40; trackBits(ob, stub, -stub, 1); const om = new M4().makeRotationY(PI); om.setPosition(ox, 0, 0); for (const kk in ob.g) for (const g of ob.g[kk]) { g.applyMatrix4(om); (b.g[kk] ||= []).push(g); }
    if (d.t === 'surface') this.surface(b, M, W, cx, ox); else this.hall(b, M, W, cx, ox, H);
    // zal
    if (d.t === 'column') this.columns(b, W, cx, H); if (d.t === 'pylon') this.pylons(b, W, cx, ox, H); if (d.t === 'vault') this.vault(b, W, cx, ox, H);
    this.meshes = b.build(M, this.group, { post: (g, key) => { if (!MAT[key]) return; const p = g.attributes.position, N = p.count, aL = new Float32Array(N * 3), aA = new Float32Array(N * 2); for (let i = 0; i < N; i++) { aL[i * 3] = p.getX(i); aL[i * 3 + 1] = p.getY(i); aL[i * 3 + 2] = 1000 - p.getZ(i); const e = abs(p.getZ(i)) - HALL; aA[i * 2] = d.t === 'surface' ? .5 : e < 0 ? .3 : .3 * Math.exp(-e / 9); aA[i * 2 + 1] = 0; } g.setAttribute('aL', new THREE.BufferAttribute(aL, 3)); g.setAttribute('aN', g.attributes.normal.clone()); g.setAttribute('aA', new THREE.BufferAttribute(aA, 2)); } });
    M.floor.aoMap = keep(aoFloor(this)); M.floor.aoMap.repeat.set(1, 1); const fg = new THREE.PlaneGeometry(W, 2 * PLAT, 1, 26); fg.rotateX(-PI / 2); const uv0 = fg.attributes.uv; const uv = new Float32Array(uv0.count * 2), uv1 = new Float32Array(uv0.count * 2); for (let i = 0; i < uv0.count; i++) { const x = fg.attributes.position.getX(i), z = fg.attributes.position.getZ(i); uv[i * 2] = x / 4 + .5; uv[i * 2 + 1] = z / 4; uv1[i * 2] = uv0.getX(i); uv1[i * 2 + 1] = 1 - uv0.getY(i); } fg.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); fg.setAttribute('uv1', new THREE.BufferAttribute(uv1, 2)); M.floor.aoMap.channel = 1; M.floor.aoMap.flipY = false; M.floor.aoMapIntensity = 1;
    this.floor = new THREE.Mesh(fg, M.floor); this.floor.position.set(cx, PY, 0); this.group.add(this.floor);
    if (d.t !== 'surface') { const g = new THREE.BoxGeometry(1.04, .26, .4), sm = this.steps = new THREE.InstancedMesh(g, M.stepm = std({ color: '#7d8085', metalness: .8, roughness: .45 }), 3 * 78); sm.frustumCulled = false; this.group.add(sm); this.stepAnim(0); }
    this.clock = canvas(256, 80); this.clockT = texFrom(this.clock); this.tex.push(this.clockT); M.clk = new THREE.MeshBasicMaterial({ map: this.clockT, color: new THREE.Color(2, 2, 2) }); const cl = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .47), M.clk); cl.position.set(1.7, 3.05, -HALL + .4); if (d.t === 'surface') cl.position.set(2.2, 3, -HALL); cl.position.x = 0; cl.position.y = d.t === 'pylon' ? 4.62 : 4.5; this.group.add(cl); this.setClock('');
    this.group.traverse(o => { if (!o.isMesh) return; const n = o.name; o.receiveShadow = !n || /^(edge|tact|plinth|col|bench|dark2|sos)$/.test(n); o.castShadow = /^(col|plinth|dark2|metal|black|bench|sos)$/.test(n); });
  }
  setClock(t) { const x = this.clock.getContext('2d'); x.fillStyle = '#080a0a'; x.fillRect(0, 0, 256, 80); x.fillStyle = '#ffb13d'; x.font = `700 58px ${FONT}`; x.textAlign = 'center'; x.fillText(t, 128, 60); this.clockT.needsUpdate = true; }
  sideWalls(b, H, ox) { // yol divarları: süpürgəlik, mərmər, panno, stansiya adı
    for (const s of [0, 1]) {
      const x = s ? ox - SX : SX, i = s ? 1 : -1, dir = s ? 'x' : '-x';
      b.box('plinth', x, .4, 0, .1, 1.7, 2 * HALL); b.box('wall', x + .02 * -i, 1.25 + (H - 1.25) / 2, 0, .1, H - 1.25, 2 * HALL); b.box('metal', x + .05 * i, 1.28, 0, .06, .05, 2 * HALL); b.box('line', x + .05 * i, 3.72, 0, .03, .12, 2 * HALL);
      for (let z = -HALL + 1.45, n = 0; z < HALL; z += 5.8, n++) { const X = x + .055 * i; if (n % 3 === 1) b.plane('sign', X + .012 * i, 2.85, z, 4.4, .73, dir, 1); else if (n % 3 === 0) { b.box('metal', X, 2.55, z, .02, 1.72, 2.86); b.plane('pan' + (n >> 1 & 3), X + .015 * i, 2.55, z, 2.74, 1.6, dir, 1); } else { b.box('relief', X, 2.55, z, .05, 1.5, 2.4); b.box('col', X + .02 * i, 2.55, z, .05, 1.2, 2.1); } }
    }
  }
  hall(b, M, W, cx, ox, H) {
    const line = this.line, q = this.q, std = o => new THREE.MeshStandardMaterial(o), keep = t => (this.tex.push(t), t);
    this.sideWalls(b, H, ox); const top = this.d.t === 'vault' ? 9 : 6.6;
    for (const o of [0, ox]) for (const z of [-1, 1]) { const sh = new THREE.Shape(); sh.moveTo(-SX - .1, -.5); sh.lineTo(SX + .1, -.5); sh.lineTo(SX + .1, top); sh.lineTo(-SX - .1, top); const h = new THREE.Path(); h.absarc(0, TUBE.cy, TUBE.r - .02, 0, 2 * PI, true); sh.holes.push(h); const g = new THREE.ExtrudeGeometry(sh, { depth: .3, bevelEnabled: false, curveSegments: 20 }); b.add('plinth', g, new M4().makeTranslation(o, 0, z > 0 ? HALL : -HALL - .3)); b.add('metal', new THREE.TorusGeometry(TUBE.r, .05, 6, 40), new M4().makeTranslation(o, TUBE.cy, z * (HALL - .02)), 0);
      // tunel davamı (yalnız əks yol)
      if (o) { b.sweep('tube', tubeProfile().map(([x, y]) => [x + o, y]), z * HALL, z * (HALL + 40), 12, z > 0, 4); b.sweep('bed', [[o + 1.5, -.3], [o - 1.5, -.3]], z * HALL, z * (HALL + 40), 1, z < 0 ? true : false); b.plane('black', o, 2, z * (HALL + 39.5), 6, 6, z > 0 ? '-z' : 'z'); } }
    for (const o of [0, ox]) b.sweep('bed', [[o + SX, -.42], [o - SX, -.42]], HALL, -HALL, 1, true);
    // platforma ucları
    for (const z of [-1, 1]) { const w = z > 0 ? (W - 5.8) / 2 : W; const hh = top - PY + 1.5; if (z < 0) b.box('wall', cx, hh / 2 - .4, -PLAT - .15, W - (this.d.t === 'pylon' ? 0 : 0), hh, .3); else { for (const s of [-1, 1]) b.box('wall', cx + s * (2.9 + w / 2), hh / 2 - .4, PLAT + .15, w, hh, .3); b.box('wall', cx, PY + 3.4 + 2.2, PLAT + .15, 5.8, 4.4, .3); b.box('wall', cx, PY - .9, PLAT + .15, 5.8, 1.8, .3); } for (const x of [EDGE - .1, EDGE - W + .1]) b.box('plinth', x, top / 2 - .5, z * (PLAT + 3.1), .2, top, 5.8); }
    escalator(b, cx, PLAT); b.plane('wayout', cx, PY + 3.82, PLAT - .03, 2.7, .47, '-z', 1);
    // baş divardakı böyük mozaika
    const aw = this.d.t === 'pylon' ? 5 : 6.4, ah = aw * .625 * (this.d.t === 'pylon' ? 1 : .86), ay = PY + .55 + ah / 2; b.box('gold', cx, ay, -PLAT + .02, aw + .16, ah + .16, .06); b.plane('art', cx, ay, -PLAT + .06, aw, ah, 'z', 1); this.artZ = -PLAT;
    // skamyalar
    if (this.d.t !== 'pylon') for (let z = -39; z < 45; z += 13) { for (let k = 0; k < 6; k++) b.box('bench', cx - .235 + k * .094, PY + .45, z, .078, .045, 2.4); for (const q of [-1, 0, 1]) { b.box('metal', cx, PY + .405, z + q, .5, .035, .05); for (const w of [-.2, .2]) b.box('metal', cx + w, PY + .2, z + q, .04, .4, .05); b.box('metal', cx, PY + .02, z + q, .5, .025, .07); } this.cols.push([cx - .3, cx + .3, z - 1.2, z + 1.2]); }
    // detallar: SOS dirəyi, xəritə lövhələri, kameralar, səsucaldanlar
    M.map = std({ map: keep(lineMap(line, q.n)), roughness: .25 }); M.sosT = new THREE.MeshBasicMaterial({ map: keep(textTex('SOS', { bg: '#c22a2f', w: 256, h: 128, size: 92, weight: 800 })), color: new THREE.Color(1.5, 1.5, 1.5) });
    for (const z of [-32.5, 19.5]) { const x = cx + (this.d.t === 'pylon' ? 0 : .0); b.box('sos', x, PY + .85, z, .34, 1.7, .2); b.box('metal', x, PY + .03, z, .44, .06, .3); b.plane('sosT', x, PY + 1.52, z + .105, .3, .15, 'z', 1); b.plane('sosT', x, PY + 1.52, z - .105, .3, .15, '-z', 1); b.cyl('metal', x, PY + 1.16, z + .11, .05, .05, .02, 16, 2, 'z'); b.box('black', x, PY + 1.33, z + .102, .2, .1, .01); this.cols.push([x - .2, x + .2, z - .15, z + .15]); }
    for (const [x, i, dir] of [[SX, -1, '-x'], [ox - SX, 1, 'x']]) for (let z = -40; z < 50; z += 23.2) { const X = x + .07 * i; b.box('metal', X, 2.2, z, .05, .86, 2.2); b.plane('map', X + .03 * i, 2.2, z, 2.1, .78, dir, 1); }
    for (let z = -45.5; z < 50; z += 13) for (const s of [-1, 1]) { const x = s > 0 ? EDGE - .9 : EDGE - W + .9, y = this.d.t === 'pylon' ? 4.75 : this.d.t === 'vault' ? 4.4 : H; b.cyl('metal', x, y - .1, z, .02, .02, .22, 6); b.box('ceil', x, y - .25, z, .1, .1, .26); b.cyl('black', x, y - .25, z + .15, .035, .035, .05, 12, 2, 'z'); b.cyl('metal', x, y - .06, z + 4, .16, .16, .1, 20); b.cyl('black', x, y - .115, z + 4, .13, .13, .012, 20); }
    for (let z = -26; z < 45; z += 26) for (const s of [-1, 1]) { b.box('black', cx, 3.75, z, 2.9, .56, .1); b.plane('sign', cx, 3.75, z + s * .06, 2.8, .46, s > 0 ? 'z' : '-z', 1); b.box('metal', cx - 1.2, 4.6, z, .03, 1.3, .03); b.box('metal', cx + 1.2, 4.6, z, .03, 1.3, .03); }
  }
  columns(b, W, cx, H) {
    const d = this.d, xs = [cx - W / 2 + 2.7, cx + W / 2 - 2.7]; const x0 = this.ox - SX, x1 = SX; b.sweep('ceil', [[x1, H], [x0, H]], HALL, -HALL, 1);
    for (const x of xs) b.box('ceil', x, H - .16, 0, .95, .34, 2 * HALL); for (const x of [x0, x1]) b.box('ceil', x, H - .1, 0, .5, .2, 2 * HALL);
    for (const x of xs) for (let z = -48.75; z < 50; z += 6.5) {
      const r = d.thick ? .56 : .36, h = H - PY; let q = r + .1;
      if (d.col === 'sq') { b.box('col', x, PY + h / 2, z, r * 2, h, r * 2); b.box('plinth', x, PY + .1, z, r * 2 + .1, .2, r * 2 + .1); } else if (d.col === 'oct') { b.cyl('col', x, PY + h / 2, z, r * 1.12, r * 1.12, h, 8); b.cyl('plinth', x, PY + .11, z, r * 1.25, r * 1.2, .22, 8); } else if (d.col === 'flare') { b.cyl('col', x, PY + 1.2, z, r * 1.05, r * 1.05, 2.4, 8); b.cyl('ceil', x, PY + 2.4 + (h - 2.4) / 2, z, r * 1.05, r * 2.6, h - 2.4, 8); b.cyl('gold', x, PY + 2.4, z, r * 1.12, r * 1.12, .08, 8); b.cyl('plinth', x, PY + .11, z, r * 1.22, r * 1.18, .22, 8); } else { b.cyl('col', x, PY + h / 2, z, r, r, h, 28); b.cyl('plinth', x, PY + .1, z, r * 1.16, r * 1.16, .2, 28); b.cyl('ceil', x, H - .42, z, r, r * 1.5, .3, 28); }
      if (d.metal) { b.cyl('metal', x, PY + 1.5, z, r * 1.03, r * 1.03, .06, 28); b.cyl('metal', x, PY + 2.7, z, r * 1.03, r * 1.03, .06, 28); }
      this.cols.push([x - q, x + q, z - q, z + q]);
    }
    if (d.arches) for (let z = -HALL + 4.35; z < HALL; z += 5.8) for (const [x, i] of [[SX, -1], [this.ox - SX, 1]]) b.add('gold', new THREE.TorusGeometry(1.2, .035, 5, 24, PI), new M4().makeRotationY(PI / 2).setPosition(x + .08 * i, 2.5, z), 0);
    this.lights(b, cx, H, W - 6.4); for (const x of [-.2, this.ox + .2]) for (let z = -54; z < 56; z += 4) b.box('lampS', x, H - .05, z, .22, .08, 2.6);
  }
  lights(b, cx, H, w) {
    const t = this.d.lt; if (t === 'strip') { for (const x of [cx - w * .3, cx + w * .3]) for (let z = -50; z < 51; z += 3.4) b.box('lampS', x, H - .05, z, .3, .09, 2.8); }
    if (t === 'saw') for (let z = -51; z < 52; z += 1.7) { const m = new M4().makeRotationX(.35); m.setPosition(cx, H - .16, z); b.add('ceil', new THREE.BoxGeometry(w, .06, 1.1), m); b.box('lampS', cx, H - .06, z + .62, w * .96, .08, .16); }
    if (t === 'cells') { for (let z = -51; z < 52; z += 2.6) { b.box('ceil', cx, H - .14, z, w, .28, .22); b.box('lampD', cx, H - .02, z + 1.3, w * .8, .03, 1.5); } for (let x = cx - w / 2; x <= cx + w / 2 + .1; x += w / 3) b.box('ceil', x, H - .14, 0, .2, .28, 104); }
    if (t === 'round') for (let z = -48.75; z < 50; z += 6.5) { b.cyl('metal', cx, H - .12, z, 1.02, 1.02, .16, 40); b.add('lampS', new THREE.CircleGeometry(.98, 40), new M4().makeRotationX(PI / 2).setPosition(cx, H - .2, z), 0); }
  }
  pylons(b, W, cx, ox, H) {
    const d = this.d, L = 7.6, xs = [cx - 4.15, cx + 4.15], pw = 2.7; // pilon mərkəzləri
    const side = (o, s) => { const a = o + s * SX, e = o - s * 4.4, m = (a + e) / 2, r = abs(a - e) / 2; b.sweep('ceil', arc(m, 3.5, r, 1.75, 0, PI, 24), HALL, -HALL, 1); b.box('gold', a - s * .06, 3.5, 0, .1, .08, 2 * HALL); for (let z = -54; z < 56; z += 3.8) { b.add('lampS', new THREE.BoxGeometry(.42, .07, 2.4), new M4().makeTranslation(o - s * .7, 5.17, z), 0); } }; side(0, 1); side(ox, -1);
    b.sweep('ceil', arc(cx, 3.75, 2.8, 2.05, 0, PI, 28), PLAT, -PLAT, 1); for (const s of [-1, 1]) b.box('gold', cx + s * 2.76, 3.75, 0, .1, .1, 2 * PLAT);
    for (let i = 0, z = -PLAT + L / 2; z < PLAT; z += L, i++) {
      for (const [j, x] of xs.entries()) {
        const pl = L - 2.6; for (const s of [-1, 1]) { /* iki pilon yarısı arasında tağlı keçid */ }
        b.box('col', x, PY + 1.32, z, pw, 2.64, pl); b.box('plinth', x, PY + .13, z, pw + .08, .26, pl + .08); b.box('gold', x, PY + 2.66, z, pw + .06, .06, pl + .06); this.cols.push([x - pw / 2 - .1, x + pw / 2 + .1, z - pl / 2 - .1, z + pl / 2 + .1]);
        const in_ = j ? -1 : 1; for (const f of [in_, -in_]) { const X = x + f * (pw / 2 + .03), dir = f > 0 ? 'x' : '-x'; b.box('gold', X, PY + 1.5, z, .05, 1.62, 2.72); b.plane('pan' + ((i + j * 2) & 3), X + f * .035, PY + 1.5, z, 2.6, 1.5, dir, 1); }
        // keçid tağı
        const zc = z + L / 2; if (zc < PLAT) { const g = new THREE.Shape(); g.moveTo(-1.32, 2.6); g.lineTo(-1.32, 4.2); g.lineTo(1.32, 4.2); g.lineTo(1.32, 2.6); g.absellipse(0, 2.55, 1.3, .85, 0, PI, false); b.add('wall', new THREE.ExtrudeGeometry(g, { depth: pw, bevelEnabled: false, curveSegments: 14 }), new M4().makeRotationY(PI / 2).setPosition(x - pw / 2, PY, zc)); b.box('lampD', x, PY + 3.28, zc, pw * .7, .04, .5); }
        b.box('wall', x, PY + 3.4, z, pw, 1.5, pl);
      }
    }
    for (const x of xs) for (const z of [-1, 1]) b.box('wall', x, 5.4, 0, .1, 2.4, 2 * PLAT);
    // çilçıraqlar
    const t = d.lt; for (let z = -48.2; z < 50; z += 3.8) {
      if (t === 'lamp') { for (const s of [-1, 1]) { b.add('lampS', new THREE.SphereGeometry(.17, 14, 10), new M4().makeTranslation(cx + s * .62, 4.75, z), 0); b.cyl('gold', cx + s * .62, 4.9, z, .05, .1, .16, 10); b.box('gold', cx + s * .31, 4.98, z, .62, .035, .035); } b.cyl('gold', cx, 5.35, z, .025, .025, .8, 6); b.add('gold', new THREE.TorusGeometry(.3, .025, 6, 20), new M4().makeRotationX(PI / 2).setPosition(cx, 4.98, z), 0); }
      if (t === 'round') { b.add('gold', new THREE.TorusGeometry(.72, .04, 8, 32), new M4().makeRotationX(PI / 2).setPosition(cx, 5.1, z), 0); b.add('lampS', new THREE.TorusGeometry(.62, .05, 8, 32), new M4().makeRotationX(PI / 2).setPosition(cx, 5.1, z), 0); b.cyl('gold', cx, 5.4, z, .02, .02, .6, 6); }
      if (t === 'strip') b.box('lampS', cx, 5.66, z, .5, .08, 2.6);
      if (t === 'cells') { b.add('lampS', new THREE.RingGeometry(.34, .6, 8), new M4().makeRotationX(PI / 2).setPosition(cx, 5.6, z), 0); for (const s of [-1, 1]) b.box('lampD', cx + s * 2.45, 4.9, z, .06, .1, 2.8); }
      for (const s of [-1, 1]) b.box('ceil', cx, 5.72, z + 1.9, 1.4, .08, .12);
    }
  }
  vault(b, W, cx, ox, H) {
    const a = SX - cx, top = 7.4; b.sweep('ceil', arc(cx, H, a, top - H, 0, PI, 40), HALL, -HALL, 1); for (const s of [-1, 1]) { b.box('lampS', cx + s * (a - .22), H + .06, 0, .18, .08, 2 * HALL); b.box('metal', cx + s * (a - .1), H - .02, 0, .34, .08, 2 * HALL); }
    const rib = z => b.sweep('ceil', arc(cx, H, a - .12, top - H - .12, 0, PI, 30), z + .18, z - .18, 1);
    if (this.d.lt === 'ribs') for (let z = -54; z < 56; z += 6) { rib(z); for (const s of [-.45, 0, .45]) { const an = PI / 2 + s; const m = new M4().makeRotationZ(s); m.setPosition(cx + cos(an) * (a - .2), H + sin(an) * (top - H - .16), z + 3); b.add('lampS', new THREE.BoxGeometry(1.5, .06, .3), m, 0); } }
    else for (let z = -48; z < 50; z += 6) { const R = 1.5; b.add('lampS', new THREE.TorusGeometry(R, .085, 8, 48), new M4().makeRotationX(PI / 2).setPosition(cx, 5.75, z), 0); b.add('metal', new THREE.TorusGeometry(R, .11, 8, 48), new M4().makeRotationX(PI / 2).setPosition(cx, 5.85, z), 0); b.add('lampS', new THREE.TorusGeometry(R * .5, .05, 8, 36), new M4().makeRotationX(PI / 2).setPosition(cx, 6.05, z), 0); for (let q = 0; q < 3; q++) b.cyl('metal', cx + cos(q * 2.09) * R, 6.5, z + sin(q * 2.09) * R, .012, .012, 1.4, 4); }
  }
  surface(b, M, W, cx, ox) {
    b.box('plinth', cx, .3, PLAT + .1, W, 1.56, .2); b.box('plinth', cx, .3, -PLAT - .1, W, 1.56, .2); const top = 5;
    const p = []; for (let i = 0; i <= 16; i++) { const u = i / 16 * 2 - 1; p.push([cx - u * (W / 2 + 1.6), top + .7 * u * u]); } b.sweep('ceil', p, PLAT - 2, -PLAT + 2, 1); b.sweep('black', p.map(([x, y]) => [x, y + .16]), PLAT - 2, -PLAT + 2, 1, true); b.box('line', p[0][0], top + .75, 0, .06, .3, 2 * PLAT - 4); b.box('line', p[16][0], top + .75, 0, .06, .3, 2 * PLAT - 4);
    for (let z = -46; z < 48; z += 9.2) { b.box('metal', cx, PY + 2, z, .3, 4, .5); for (const s of [-1, 1]) { const m = new M4().makeRotationZ(s * .16); m.setPosition(cx + s * 1.9, top - .12, z); b.add('metal', new THREE.BoxGeometry(3.8, .14, .2), m); } this.cols.push([cx - .3, cx + .3, z - .4, z + .4]); for (const s of [-1, 1]) b.box('lampS', cx + s * 2.1, top + .02, z + 4.6, .24, .07, 5); b.box('dark2', cx, PY + .45, z + 4.6, .7, .07, 2.6); this.cols.push([cx - .4, cx + .4, z + 3.2, z + 6]); }
    for (let z = -32; z < 40; z += 32) for (const s of [-1, 1]) { b.box('black', cx, 3.6, z, 3.6, .66, .1); b.plane('sign', cx, 3.6, z + s * .06, 3.5, .58, s > 0 ? 'z' : '-z', 1); }
    for (const z of [-PLAT + .3]) { b.box('wall', cx, PY + 1.6, z, 6.4, 3.2, .3); b.plane('art', cx, PY + 1.7, z + .17, 4.6, 2.7, 'z', 1); }
    b.box('wall', cx, PY + 1.7, PLAT - 1, W - 2.4, 3.4, 2); b.plane('black', cx, PY + 1.3, PLAT - 2.02, 3, 2.6, '-z'); b.plane('wayout', cx, PY + 2.95, PLAT - 2.04, 2.4, .42, '-z', 1); this.artZ = -PLAT;
  }
  stepAnim(t) { if (!this.steps) return; const m = new M4(), c = cos(PI / 6), s = sin(PI / 6); for (let l = 0; l < 3; l++) for (let i = 0; i < 78; i++) { const u = ((i * .4 + (l === 1 ? 0 : l === 2 ? 1 : -1) * t * .75) % 31.2 + 31.2) % 31.2; m.makeTranslation(this.cx + (l - 1) * 1.43, PY - .1 + u * s, PLAT + .5 + u * c); this.steps.setMatrixAt(l * 78 + i, m); } this.steps.instanceMatrix.needsUpdate = true; }
  // iki keçidli ətraf mühit xəritəsi: lampa işığı divardan qayıdır (GI)
  bake(renderer, pmrem, sky) {
    const setEnv = (t, i = 1) => { for (const k in this.mats) { const m = this.mats[k]; if (m.isMeshStandardMaterial && !MAT[k]) { m.envMap = t; m.envMapIntensity = i; m.needsUpdate = true; } } };
    const surf = this.d.t === 'surface', sc = new THREE.Scene(); if (surf) sc.add(sky); const par = this.group.parent, pos = this.group.position.clone(), ry = this.group.rotation.y; sc.add(this.group); this.group.position.set(0, 0, 0); this.group.rotation.y = ry; this.group.updateMatrixWorld(true);
    const tm = renderer.toneMapping, ro = REFL.on.value; REFL.on.value = 0; renderer.toneMapping = THREE.NoToneMapping; let prev = null; const pt = new V3(this.cx, 2.6, 6).applyAxisAngle(new V3(0, 1, 0), ry);
    for (let i = 0; i < 2; i++) { const rt = new THREE.WebGLCubeRenderTarget(128, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), cc = new THREE.CubeCamera(.1, 140, rt); cc.position.copy(pt); sc.add(cc); cc.updateMatrixWorld(true); cc.update(renderer, sc); const I = cubeGain(renderer, rt, surf ? .62 : .82), pm = pmrem.fromCubemap(rt.texture); this.envI = I; setEnv(pm.texture, I); if (prev) prev.dispose(); prev = pm; rt.dispose(); sc.remove(cc); }
    this.pm = prev; this.env = prev.texture; renderer.toneMapping = tm; REFL.on.value = ro; this.group.position.copy(pos); if (par) par.add(this.group);
  }
  dispose() { this.group.traverse(o => { if (o.isMesh) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); }); for (const k in this.mats) if (!MAT[k]) this.mats[k].dispose(); this.tex.forEach(t => t.dispose()); if (this.pm) this.pm.dispose(); this.group.removeFromParent(); }
}
