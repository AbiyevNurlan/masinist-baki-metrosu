/* ---------- 11. İnsanlar: Microsoft Rocketbox (MIT) modelləri, GPU skinning ---------- */
const PD = { av: [], ready: false }, CL = {}; // CL: klip → {r0,n,fps}
const un64 = (s, T) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new T(u.buffer); };
const loadImg = async (p, srgb) => { const u = await fileURL(p); return new Promise((ok, no) => new THREE.TextureLoader().load(u, t => { if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; ok(t); }, undefined, no)); };
async function loadPeople(tick) {
  const J = await (await fetch('assets/people.json')).json(), nb = J.bones, par = J.parent, order = ['idle1', 'idle2', 'look', 'phone', 'sit1', 'sit2', 'walk'], q = new THREE.Quaternion(), Q0 = [], P = Array.from({ length: nb }, () => new V3()), G = Array.from({ length: nb }, () => new THREE.Quaternion()), v = new V3(), M = new M4();
  const an = {}; for (const g of 'fm') { an[g] = {}; let r = 0; for (const k of order) { const c = J.anim[g][k]; an[g][k] = { r0: r, n: c.n, fps: c.fps, sp: c.sp, q: un64(c.q, Int16Array), p: un64(c.p, Float32Array) }; r += c.n; } an[g].rows = r; } PD.an = an;
  await Promise.all(J.av.map(async (a, ai) => {
    const [map, nm] = await Promise.all([loadImg(`assets/${a.t}.webp`, true), loadImg(`assets/${a.t}n.webp`, false)]); tick(); const A = an[a.g], rq = a.rest.map(r => new THREE.Quaternion(r[0], r[1], r[2], r[3])), rp = a.rest.map(r => new V3(r[4], r[5], r[6])), inv = rq.map(x => x.clone().invert()), off = rp.map((p, i) => i ? p.clone().sub(rp[par[i]]).applyQuaternion(inv[par[i]]) : p);
    const D = new Float32Array(nb * 3 * A.rows * 4), hand = new Float32Array(A.phone.n * 7); let dy = 0; const toes = [15, 29];
    const pose = (c, f) => { for (let b = 0; b < nb; b++) { const o = (f * nb + b) * 4; G[b].set(c.q[o], c.q[o + 1], c.q[o + 2], c.q[o + 3]).normalize(); if (!b) P[0].set(c.p[f * 3], c.p[f * 3 + 1] - dy, c.p[f * 3 + 2]); else P[b].copy(off[b]).applyQuaternion(G[par[b]]).add(P[par[b]]); } };
    { let s = 0; for (let f = 0; f < 20; f++) { pose(A.idle1, f * 4); s += min(P[toes[0]].y - rp[toes[0]].y, P[toes[1]].y - rp[toes[1]].y); } dy = s / 20; }
    for (const k of order) { const c = A[k]; for (let f = 0; f < c.n; f++) { pose(c, f); if (k === 'phone') hand.set([P[23].x, P[23].y, P[23].z, G[23].x, G[23].y, G[23].z, G[23].w], f * 7); for (let b = 0; b < nb; b++) { q.copy(G[b]).multiply(inv[b]); M.makeRotationFromQuaternion(q); v.copy(rp[b]).applyQuaternion(q); const e = M.elements, o = ((c.r0 + f) * nb + b) * 12; D[o] = e[0]; D[o + 1] = e[4]; D[o + 2] = e[8]; D[o + 3] = P[b].x - v.x; D[o + 4] = e[1]; D[o + 5] = e[5]; D[o + 6] = e[9]; D[o + 7] = P[b].y - v.y; D[o + 8] = e[2]; D[o + 9] = e[6]; D[o + 10] = e[10]; D[o + 11] = P[b].z - v.z; } } }
    const bt = new THREE.DataTexture(D, nb * 3, A.rows, THREE.RGBAFormat, THREE.FloatType); bt.needsUpdate = true;
    const lod = a.lod.map(l => { const g = {}, p = un64(l.p, Int16Array), n = un64(l.nr, Int8Array), u = un64(l.uv, Uint16Array); g.index = new THREE.BufferAttribute(un64(l.i, Uint16Array), 1); g.position = new THREE.BufferAttribute(Float32Array.from(p, x => x / 8000), 3); g.normal = new THREE.BufferAttribute(Float32Array.from(n, x => x / 127), 3); g.uv = new THREE.BufferAttribute(u, 2, true); g.aB = new THREE.BufferAttribute(un64(l.si, Uint8Array), 4); g.aW = new THREE.BufferAttribute(un64(l.sw, Uint8Array), 4, true); return g; });
    PD.av[ai] = { g: a.g, map, nm, bt, lod, hand };
  })); PD.ready = true;
}
function skinPatch(m, bt, one) {
  m.onBeforeCompile = s => { s.uniforms.uB = { value: bt }; s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
    uniform highp sampler2D uB;attribute vec4 aB;attribute vec4 aW;attribute vec4 iA;attribute vec3 iBw;vec4 K0,K1,K2;
    void ac(float r,float w){int y=int(r+.5);for(int i=0;i<4;i++){float q=aW[i]*w;if(q>.003){int x=int(aB[i]+.5)*3;K0+=q*texelFetch(uB,ivec2(x,y),0);K1+=q*texelFetch(uB,ivec2(x+1,y),0);K2+=q*texelFetch(uB,ivec2(x+2,y),0);}}}
    void sk(){K0=K1=K2=vec4(0.);float m=iA.w;if(m<.99){ac(iA.x,(1.-iA.z)*(1.-m));ac(iA.y,iA.z*(1.-m));}if(m>.01){ac(iBw.x,(1.-iBw.z)*m);ac(iBw.y,iBw.z*m);}}`)
    .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nsk();objectNormal=vec3(dot(K0.xyz,objectNormal),dot(K1.xyz,objectNormal),dot(K2.xyz,objectNormal));').replace('#include <begin_vertex>', `#include <begin_vertex>\n${one ? 'sk();' : ''}{vec4 p_=vec4(transformed,1.);transformed=vec3(dot(K0,p_),dot(K1,p_),dot(K2,p_));}`);
  }; m.customProgramCacheKey = () => 'sk' + (one ? 1 : 0); return m;
}
class Crowd {
  constructor(n, seated = false) {
    this.n = n; this.seated = seated; this.p = []; this.W = new Float32Array(n * 3); this.mesh = new THREE.Group(); this.mat = []; this.mats = []; const r = RNG(77 + seated * 5 + n); this.mm = Array.from({ length: n }, () => new M4().makeScale(0, 0, 0)); const cnt = new Array(10).fill(0); this.av = Array.from({ length: n }, (_, i) => { const a = (i * 7 + floor(i / 10) * 3 + seated * 4) % 10; cnt[a]++; return a; }); this.cl = Array.from({ length: n }, () => ({ k: seated ? (r() < .5 ? 'sit1' : 'sit2') : ['idle1', 'idle2', 'look'][floor(r() * 3)], t: r() * 6, s: .85 + r() * .3 }));
    this.im = PD.av.map((A, ai) => { const mt = skinPatch(new THREE.MeshStandardMaterial({ map: A.map, normalMap: A.nm, roughness: .72, alphaTest: .4, side: THREE.DoubleSide }), A.bt); const dm = skinPatch(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: A.map, alphaTest: .4 }), A.bt, true); this.mats.push(mt); return A.lod.map((L, li) => { const g = new THREE.BufferGeometry(); for (const k in L) if (k !== 'index') g.setAttribute(k, L[k]); g.setIndex(L.index); const c = max(1, cnt[ai]); g.setAttribute('iA', new THREE.InstancedBufferAttribute(new Float32Array(c * 4), 4)); g.setAttribute('iBw', new THREE.InstancedBufferAttribute(new Float32Array(c * 3), 3)); const m = new THREE.InstancedMesh(g, mt, c); m.customDepthMaterial = dm; m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.count = 0; this.mesh.add(m); return m; }); });
    if (!seated) { const c = canvas(64, 64), x = c.getContext('2d'), q = x.createRadialGradient(32, 32, 2, 32, 32, 31); q.addColorStop(0, 'rgba(0,0,0,.6)'); q.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = q; x.fillRect(0, 0, 64, 64); const sg = new THREE.PlaneGeometry(.8, .7); sg.rotateX(-PI / 2); this.sh = new THREE.InstancedMesh(sg, new THREE.MeshBasicMaterial({ map: texFrom(c), transparent: true, depthWrite: false }), n); this.sh.frustumCulled = false; this.sh.renderOrder = 1;
      const pg = new THREE.BoxGeometry(.072, .15, .01); this.ph = new THREE.InstancedMesh(pg, new THREE.MeshStandardMaterial({ color: '#0c0d10', roughness: .2, metalness: .4 }), n); this.ph.frustumCulled = false; this.mesh.add(this.ph); this.mats.push(this.ph.material); }
    this.Q = new THREE.Quaternion(); this.Up = new V3(0, 1, 0); this.inv = new M4(); this.cp = new V3(); this.last = 0;
  }
  env(t, i) { for (const m of this.mats) { if (m.envMap !== t) { m.envMap = t; m.needsUpdate = true; } m.envMapIntensity = i; } }
  setM(i, m) { this.mm[i].copy(m); }
  set(i, x, y, z, ry, sc = 1) { const m = this.mm[i]; m.compose(this.cp.set(x, y, z), this.Q.setFromAxisAngle(this.Up, ry), new V3(sc, sc, sc)); if (this.sh) { const s = new M4().copy(m).setPosition(x, y + .012, z); this.sh.setMatrixAt(i, s); } }
  flush(dt, cam) { // LOD seçimi və animasiya kadrları
    this.mesh.updateWorldMatrix(true, false); const cp = this.cp.copy(cam).applyMatrix4(this.inv.copy(this.mesh.matrixWorld).invert()), T = new M4(), hq = new THREE.Quaternion(), hp = new V3(); let near = 0, np = 0; for (const l of this.im) for (const m of l) m.count = 0;
    for (let i = 0; i < this.n; i++) { const e = this.mm[i].elements, s = Math.hypot(e[4], e[5], e[6]); if (s < .2) continue; const a = this.av[i], A = PD.av[a], N = PD.an[A.g], c = this.cl[i], d = Math.hypot(e[12] - cp.x, e[13] + 1 - cp.y, e[14] - cp.z); if (d > 85) continue; const hi = d < 9 && near < 14; if (hi) near++; const m = this.im[a][hi ? 0 : 1], j = m.count++; m.setMatrixAt(j, this.mm[i]); c.t += dt * c.s; const phone = !this.seated && this.W[i * 3 + 2] > .5, K = N[phone ? 'phone' : c.k], f = (c.t * K.fps) % K.n, f0 = floor(f), w = N.walk, wf = ((this.W[i * 3] / 5.2 / max(w.sp, .4) * w.fps) % w.n + w.n) % w.n, w0 = floor(wf); const u = this.W[i * 3 + 1], mix = this.seated ? 0 : u * u * (3 - 2 * u); const x = m.geometry.attributes.iA.array, y = m.geometry.attributes.iBw.array; x[j * 4] = K.r0 + f0; x[j * 4 + 1] = K.r0 + (f0 + 1) % K.n; x[j * 4 + 2] = f - f0; x[j * 4 + 3] = mix; y[j * 3] = w.r0 + w0; y[j * 3 + 1] = w.r0 + (w0 + 1) % w.n; y[j * 3 + 2] = wf - w0;
      if (phone && mix < .5 && d < 25) { const h = A.hand, o = f0 * 7; hq.set(h[o + 3], h[o + 4], h[o + 5], h[o + 6]); hp.set(h[o], h[o + 1], h[o + 2]); T.compose(hp, hq, new V3(1, 1, 1)).multiply(new M4().makeRotationY(PI / 2).setPosition(.09, .035, .0)); T.premultiply(this.mm[i]); this.ph.setMatrixAt(np++, T); } }
    if (this.ph) { this.ph.count = np; this.ph.instanceMatrix.needsUpdate = true; } for (const l of this.im) for (const m of l) { m.visible = m.count > 0; if (m.count) { m.instanceMatrix.needsUpdate = m.geometry.attributes.iA.needsUpdate = m.geometry.attributes.iBw.needsUpdate = true; } }
  }
  dispose() { this.mesh.removeFromParent(); this.sh?.removeFromParent(); for (const l of this.im) for (const m of l) { m.geometry.dispose(); m.dispose(); } this.mats.forEach(m => m.dispose()); }
  // stansiya kütləsi: gözləyən, minən, düşən, gəzən
  populate(st, seed, doorZ) {
    const r = RNG(seed), W = st.W, L = EDGE - 1.25, dp = st.d.t === 'pylon' ? 1.2 : 1.9; this.st = st; this.p = [];
    for (let i = 0; i < this.n; i++) { const k = i / this.n, q = { ph: r() * 6, amp: 0, phone: r() < .34 ? 1 : 0, sc: .96 + r() * .07, sp: 1.0 + r() * .45, vis: 1 };
      if (k < .5) { const d = doorZ[floor(r() * doorZ.length)]; Object.assign(q, { st: 'wait', x: L - r() * dp, z: clamp(d + (r() - .5) * 2.6, -49, 49), ry: -PI / 2 + (r() - .5) * .9, door: d }); } else if (k < .76) Object.assign(q, { st: 'in', vis: 0, x: 0, z: 0, ry: 0 }); else if (k < .88) Object.assign(q, { st: 'far', x: EDGE - W + 1.25 + r() * dp, z: (r() - .5) * 90, ry: PI / 2 + (r() - .5) }); else (k > .94 ? Object.assign(q, { st: 'down', x: st.cx - 1.19, z: PLAT, u: r() * 26, phone: 0, ry: 0, dir: -1, off: st.d.t === 'surface' }) : 0), q.st !== 'down' && Object.assign(q, { st: 'walk', x: st.cx + (st.d.t === 'surface' ? (r() < .5 ? 1.2 : -1.2) : (r() - .5) * 1.8 + (r() < .5 ? 1 : -1) * (st.d.t === 'pylon' ? 0 : 1)), z: (r() - .5) * 90, dir: r() < .5 ? 1 : -1, phone: 0 }); this.p.push(q); }
    this.boarded = 0;
  }
  openDoors(doorZ) { const r = Math.random; let n = 0; for (const q of this.p) { if (q.st === 'in') { q.d0 = r() * 3; const d = doorZ[floor(r() * doorZ.length)] + (r() - .5) * .5; Object.assign(q, { st: 'exit', x: EDGE + .35, z: d, tx: EDGE - 1.7 - r(), vis: 0, phone: 0 }); n++; } else if (q.st === 'wait') { q.st = 'board'; q.d0 = 2.6 + r() * 5; let b = doorZ[0]; for (const d of doorZ) if (abs(d - q.z) < abs(b - q.z)) b = d; q.door = b; } } return n; }
  busy() { return this.p.some(q => q.st === 'board' || (q.st === 'exit' && q.vis === 0)); }
  stopBoarding() { for (const q of this.p) if (q.st === 'board') { q.st = 'wait'; q.amp = 0; } }
  update(dt, open) {
    const p = this.p; for (let i = 0; i < p.length; i++) { const q = p[i]; let vx = 0, vz = 0;
      if (q.st === 'board' && open) { if ((q.d0 -= dt) < 0) { q.phone = 0; const dz = q.door - q.z; if (abs(dz) > .28) { vz = Math.sign(dz) * q.sp; vx = q.x < EDGE - 1 ? .1 : 0; } else vx = q.sp; if (q.x > EDGE + .55) { q.st = 'gone'; q.vis = 0; this.boarded++; } } }
      else if (q.st === 'exit') { if ((q.d0 -= dt) < 0) { q.vis = 1; if (q.x > q.tx) vx = -q.sp; else if (q.z < 46.7) vz = q.sp * 1.1; else { const X = this.st.cx + 1.19, e = X - q.x; if (abs(e) > .12) vx = Math.sign(e) * q.sp; else vz = q.sp; if (q.z > PLAT + .3 || this.st.d.t === 'surface') { q.st = this.st.d.t === 'surface' ? 'gone' : 'up'; if (q.st === 'gone') q.vis = 0; q.u = 0; } } } }
      else if (q.st === 'walk') { vz = q.dir * q.sp * .85; if (q.z > 47) q.dir = -1; if (q.z < -47) q.dir = 1; if (this.st.d.t === 'pylon' && abs(q.x - this.st.cx) > 1.6) vx = Math.sign(this.st.cx - q.x) * .5; }
      else if (q.st === 'up') { q.u += .75 * dt; q.ry = PI; if (q.u > 29) { q.vis = 0; q.st = 'gone'; } }
      else if (q.st === 'down') { q.u -= .75 * dt; q.ry = 0; if (q.u < 0) { q.st = 'walk'; q.z = PLAT - .9; } if (q.off) { q.vis = 0; q.st = 'gone'; } }
      const es = q.st === 'up' || q.st === 'down'; if (es) q.z = PLAT + .5 + q.u * cos(PI / 6);
      const v = Math.hypot(vx, vz); if (v > .05) { q.x += vx * dt; q.z += vz * dt; const t = Math.atan2(-vx, -vz); let d = t - q.ry; d = Math.atan2(sin(d), cos(d)); q.ry += d * min(1, dt * 7); if (Number.isNaN(q.ry)) q.ry = t; q.ph += dt * v * 5.2; q.amp = min(1, q.amp + dt * 5); } else { q.amp = max(0, q.amp - dt * 5); if (q.st === 'wait' || q.st === 'far') q.ry += sin(performance.now() / 2600 + i * 9) * .0012; }
      this.W[i * 3] = q.ph; this.W[i * 3 + 1] = q.amp; this.W[i * 3 + 2] = q.phone; this.set(i, q.x, es ? PY + q.u * .5 : PY, q.z, q.ry || 0, q.vis ? q.sc : 0); }
    this.sh.instanceMatrix.needsUpdate = true;
  }
}
