/* Tochen - turns parts into world-space solids, faces, orthographic SVG shapes and a 360° 3D canvas view. */
(function (g) {
  const CAT = g.TOCHEN_CATALOG, MOD = g.TOCHEN_MODELS;
  const LIX = { x: 0, y: 1, z: 2 }, AXS = ['x', 'y', 'z'], SZ = { x: 'w', y: 'd', z: 'h' }, LI = { w: 0, d: 1, h: 2 };

  /* ── colours ── */
  function hexRgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  const rgbCache = {};
  function rgb(h) { return rgbCache[h] || (rgbCache[h] = hexRgb(h.length === 4 ? '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3] : h)); }
  function shade(h, k) { const [r, gg, b] = rgb(h); return `rgb(${Math.min(255, r * k) | 0},${Math.min(255, gg * k) | 0},${Math.min(255, b * k) | 0})`; }

  /* ── part → world primitives ── */
  // rotate a point / vector around the axis xf.ax through xf.c by xf.a (radians), same convention as the engine
  const PLANE = { z: ['x', 'y'], x: ['y', 'z'], y: ['x', 'z'] };
  function xfPt(xf, p, vec) {
    const [u, v] = PLANE[xf.ax], co = Math.cos(xf.a), si = Math.sin(xf.a);
    const o = { x: p.x, y: p.y, z: p.z };
    const pu = p[u] - (vec ? 0 : xf.c[u]), pv = p[v] - (vec ? 0 : xf.c[v]);
    o[u] = (vec ? 0 : xf.c[u]) + pu * co - pv * si; o[v] = (vec ? 0 : xf.c[v]) + pu * si + pv * co;
    return o;
  }

  /* ── components uploaded as STL: the real mesh, turned to the part's orientation (always a true rotation, never a mirror) ── */
  const MESHES = g.TOCHEN_MESHES = g.TOCHEN_MESHES || {};
  const MCACHE = new Map();
  // the app palette (cobalt, tangerine, sage, rose, peach, sky, forest, sand)
  const PALETTE = ['#4677c4', '#df6b3f', '#6ba476', '#e59ab0', '#f09a74', '#8fb0d6', '#2f5a45', '#c9b27c'];
  function meshSigns(c, flip) {
    const pm = c.perm || { x: 'w', y: 'd', z: 'h' }, L = ['x', 'y', 'z'].map(a => ({ w: 0, d: 1, h: 2 })[pm[a]]);
    let inv = 0; for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) if (L[i] > L[j]) inv++;
    const parity = inv % 2 ? -1 : 1, sg = { x: 1, y: 1, z: 1 };
    if (flip && c.out) sg[c.out] = -1;
    if (sg.x * sg.y * sg.z * parity < 0) { const other = ['x', 'y', 'z'].find(a => a !== (flip ? c.out : 'z')) || 'x'; sg[flip ? other : 'z'] *= -1; }
    return { L, sg };
  }
  function meshRel(c, flip, which) {
    const M = MESHES[c.meshId]; if (!M) return null;
    const key = [c.meshId, which, JSON.stringify(c.perm || {}), flip ? c.out : '', c.w.toFixed(3), c.d.toFixed(3), c.h.toFixed(3)].join('|');
    let r = MCACHE.get(key); if (r) return r;
    const src = which === 'full' ? M.tris : M.disp, { L, sg } = meshSigns(c, flip), sz = [c.w, c.d, c.h], AX = ['x', 'y', 'z'];
    r = new Float32Array(src.length);
    for (let i = 0; i < src.length; i += 3) for (let a = 0; a < 3; a++) { const v = src[i + L[a]]; r[i + a] = sg[AX[a]] > 0 ? v : sz[a] - v; }
    if (MCACHE.size > 400) MCACHE.clear();
    MCACHE.set(key, r); return r;
  }
  function meshPrim(c, flip, full) {
    const tris = meshRel(c, flip, full ? 'full' : 'disp') || new Float32Array(0);
    let hsh = 0; for (const ch of String(c.meshId)) hsh = (hsh * 31 + ch.charCodeAt(0)) >>> 0;
    return { t: 'm', tris, off: { x: c.x, y: c.y, z: c.z }, size: { x: c.w, y: c.d, z: c.h }, c: c.color || PALETTE[hsh % PALETTE.length], uid: c.uid, key: c.meshId + JSON.stringify(c.perm || {}) + (flip ? c.out : '') };
  }
  function worldPrims(c, flip) {
    if (c.rot && Math.abs(c.rot.a) > 0.01) {
      const [u, v] = PLANE[c.rot.ax], SZK = { x: 'w', y: 'd', z: 'h' };
      const cc = { x: c.x + c.w / 2, y: c.y + c.d / 2, z: c.z + c.h / 2 };
      const c0 = Object.assign({}, c, { rot: null }); c0[SZK[u]] = c.rot.u; c0[SZK[v]] = c.rot.v; c0[u] = cc[u] - c.rot.u / 2; c0[v] = cc[v] - c.rot.v / 2;
      const xf = { ax: c.rot.ax, a: c.rot.a * Math.PI / 180, c: cc };
      return worldPrims(c0, flip).map(p => Object.assign(p, { xf }));
    }
    if (c.meshId && MESHES[c.meshId]) {
      const out = [meshPrim(c, flip)];
      // a cylindrical cell: its own uploaded shape and size, untouched - only coloured as the familiar two-tone can
      // (black body, copper top: the triangles in the top 30% of its length take the copper colour)
      if (c.kind === 'batcyl') {
        const L = { x: c.w, y: c.d, z: c.h }, ax = AXS.slice().sort((p, q) => L[q] - L[p])[0];
        out[0] = Object.assign({}, out[0], { c: c.colorUser ? c.color : '#232427', split: { ax, at: L[ax] * 0.7, c2: c.colorUser ? shade(c.color, 1.35) : '#d27a2c' } });
      }
      return out;
    }
    const P = MOD.modelForComp(c);
    const cat = c.catId && CAT.BY_ID[c.catId];
    const base = c.base || (cat ? { w: cat.w, d: cat.d, h: cat.h } : { w: c.w, d: c.d, h: c.h });
    const perm = c.perm || { x: 'w', y: 'd', z: 'h' };
    const inv = {}; AXS.forEach(a => inv[perm[a]] = a);
    const sz = { x: c.w, y: c.d, z: c.h }, sc = {};
    AXS.forEach(a => sc[a] = sz[a] / (base[perm[a]] || 1));
    const map = lp => { const o = {}; AXS.forEach(a => { let v = lp[LI[perm[a]]] * sc[a]; if (flip && a === c.out) v = sz[a] - v; o[a] = c[a] + v; }); return o; };
    return P.map(p => {
      if (p.t === 'b') {
        const p0 = map(p.a), p1 = map(p.b);
        return { t: 'b', uid: c.uid, c: p.c, min: { x: Math.min(p0.x, p1.x), y: Math.min(p0.y, p1.y), z: Math.min(p0.z, p1.z) }, max: { x: Math.max(p0.x, p1.x), y: Math.max(p0.y, p1.y), z: Math.max(p0.z, p1.z) } };
      }
      const ax = inv[p.ax === 'x' ? 'w' : p.ax === 'y' ? 'd' : 'h'];
      const ctr = map(p.p), r = {}, ri = {};
      AXS.forEach(a => { r[a] = a === ax ? 0 : p.r * sc[a]; ri[a] = a === ax ? 0 : (p.ri || 0) * sc[a]; });
      return { t: p.t === 'r' ? 'r' : 'c', uid: c.uid, c: p.c, ax, ctr, r, ri, l: p.l * sc[ax] };
    });
  }
  function primBounds(p) {
    if (p.t === 'p' || p.xf) {
      const min = { x: Infinity, y: Infinity, z: Infinity }, max = { x: -Infinity, y: -Infinity, z: -Infinity };
      const f = []; facesOf(p, f); f.forEach(fc => fc.pts.forEach(q => AXS.forEach(a => { if (q[a] < min[a]) min[a] = q[a]; if (q[a] > max[a]) max[a] = q[a]; })));
      return { min, max };
    }
    if (p.t === 'm') return { min: { x: p.off.x, y: p.off.y, z: p.off.z }, max: { x: p.off.x + p.size.x, y: p.off.y + p.size.y, z: p.off.z + p.size.z } };
    if (p.t === 'b') return { min: p.min, max: p.max };
    const min = {}, max = {};
    AXS.forEach(a => { const e = a === p.ax ? p.l / 2 : p.r[a]; min[a] = p.ctr[a] - e; max[a] = p.ctr[a] + e; });
    return { min, max };
  }

  /* ── faces (for 3D) ── */
  function segsFor(r) { return r < 2.5 ? 8 : r < 7 ? 14 : r < 20 ? 22 : 32; }
  const sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z }), addv = (a, b) => ({ x: a.x + b.x, y: a.y + b.y, z: a.z + b.z });
  const cross = (a, b) => ({ x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x }), dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
  const norm = a => { const l = Math.hypot(a.x, a.y, a.z) || 1; return { x: a.x / l, y: a.y / l, z: a.z / l }; };
  function facesOf(p, out) {
    if (p.xf) {
      const tmp = []; facesOf(Object.assign({}, p, { xf: null }), tmp);
      tmp.forEach(f => out.push(Object.assign(f, { pts: f.pts.map(q => xfPt(p.xf, q)), n: xfPt(p.xf, f.n, true) })));
      return;
    }
    if (p.t === 'm') {
      const T = p.tris, o = p.off;
      for (let i = 0; i < T.length; i += 9) {
        const A = { x: T[i] + o.x, y: T[i + 1] + o.y, z: T[i + 2] + o.z }, B = { x: T[i + 3] + o.x, y: T[i + 4] + o.y, z: T[i + 5] + o.z }, C = { x: T[i + 6] + o.x, y: T[i + 7] + o.y, z: T[i + 8] + o.z };
        const n = norm(cross(sub(B, A), sub(C, A)));
        const S = p.split;
        if (!S) { out.push({ pts: [A, B, C], n, c: p.c, uid: p.uid }); continue; }
        // the colour line cuts across long triangles: each side of the cut gets its own colour
        const cut = o[S.ax] + S.at, P3 = [A, B, C], side = P3.map(q => q[S.ax] > cut);
        if (side[0] === side[1] && side[1] === side[2]) { out.push({ pts: P3, n, c: side[0] ? S.c2 : p.c, uid: p.uid }); continue; }
        const lo = [], hi = [];
        for (let k = 0; k < 3; k++) {
          const q = P3[k], nq = P3[(k + 1) % 3], sq = side[k], sn = side[(k + 1) % 3];
          (sq ? hi : lo).push(q);
          if (sq !== sn) { const t = (cut - q[S.ax]) / (nq[S.ax] - q[S.ax]), x = { x: q.x + (nq.x - q.x) * t, y: q.y + (nq.y - q.y) * t, z: q.z + (nq.z - q.z) * t }; lo.push(x); hi.push(x); }
        }
        if (lo.length >= 3) out.push({ pts: lo, n, c: p.c, uid: p.uid });
        if (hi.length >= 3) out.push({ pts: hi, n, c: S.c2, uid: p.uid });
      }
      return;
    }
    if (p.t === 'p') { // prism: planar polygon `pts` extruded by vector `dir`
      const B = p.pts, dir = p.dir, T = B.map(q => addv(q, dir));
      let nb = { x: 0, y: 0, z: 0 };
      for (let i = 0; i < B.length; i++) { const a = B[i], b = B[(i + 1) % B.length]; nb.x += (a.y - b.y) * (a.z + b.z); nb.y += (a.z - b.z) * (a.x + b.x); nb.z += (a.x - b.x) * (a.y + b.y); }
      nb = norm(nb);
      const rev = dot(nb, dir) > 0; // base cap must face away from dir
      const base = rev ? B.slice().reverse() : B, top = rev ? T : T.slice().reverse();
      const nd = norm(dir);
      const sc = p.skipCap || [];
      if (!sc[0]) out.push({ pts: base, n: { x: -nd.x, y: -nd.y, z: -nd.z }, c: p.c, uid: p.uid, poly: 1 });
      if (!sc[1]) out.push({ pts: top, n: nd, c: p.c, uid: p.uid, poly: 1 });
      const ctr = B.reduce((s2, q) => addv(s2, q), { x: 0, y: 0, z: 0 }); ctr.x /= B.length; ctr.y /= B.length; ctr.z /= B.length;
      for (let i = 0; i < B.length; i++) {
        if (p.skipE && p.skipE[i]) continue;
        const a = B[i], b = B[(i + 1) % B.length];
        let n = norm(cross(sub(b, a), dir)); let q = [a, b, addv(b, dir), addv(a, dir)];
        if (dot(n, sub(a, ctr)) < 0) { n = { x: -n.x, y: -n.y, z: -n.z }; q = q.reverse(); }
        out.push({ pts: q, n, c: p.c, uid: p.uid });
      }
      return;
    }
    if (p.t === 'b') {
      const a = p.min, b = p.max;
      const V = (x, y, z) => ({ x, y, z });
      const q = [
        [[V(a.x, a.y, a.z), V(a.x, b.y, a.z), V(b.x, b.y, a.z), V(b.x, a.y, a.z)], { x: 0, y: 0, z: -1 }],
        [[V(a.x, a.y, b.z), V(b.x, a.y, b.z), V(b.x, b.y, b.z), V(a.x, b.y, b.z)], { x: 0, y: 0, z: 1 }],
        [[V(a.x, a.y, a.z), V(b.x, a.y, a.z), V(b.x, a.y, b.z), V(a.x, a.y, b.z)], { x: 0, y: -1, z: 0 }],
        [[V(a.x, b.y, a.z), V(a.x, b.y, b.z), V(b.x, b.y, b.z), V(b.x, b.y, a.z)], { x: 0, y: 1, z: 0 }],
        [[V(a.x, a.y, a.z), V(a.x, a.y, b.z), V(a.x, b.y, b.z), V(a.x, b.y, a.z)], { x: -1, y: 0, z: 0 }],
        [[V(b.x, a.y, a.z), V(b.x, b.y, a.z), V(b.x, b.y, b.z), V(b.x, a.y, b.z)], { x: 1, y: 0, z: 0 }]
      ];
      q.forEach(([pts, n]) => out.push({ pts, n, c: p.c, uid: p.uid }));
      return;
    }
    const ax = p.ax, [u, v] = AXS.filter(k => k !== ax);
    const N = segsFor(Math.max(p.r[u], p.r[v]));
    const ringAt = (s, R) => { const arr = []; for (let i = 0; i < N; i++) { const t = i / N * Math.PI * 2; const pt = {}; pt[ax] = p.ctr[ax] + s * p.l / 2; pt[u] = p.ctr[u] + Math.cos(t) * R[u]; pt[v] = p.ctr[v] + Math.sin(t) * R[v]; arr.push(pt); } return arr; };
    const ring = s => ringAt(s, p.r);
    const r0 = ring(-1), r1 = ring(1);
    if (p.t === 'r') {
      const i0 = ringAt(-1, p.ri), i1 = ringAt(1, p.ri);
      for (let i = 0; i < N; i++) {
        const j = (i + 1) % N, t = (i + 0.5) / N * Math.PI * 2;
        const n = { x: 0, y: 0, z: 0 }; n[u] = Math.cos(t); n[v] = Math.sin(t);
        const ni = { x: -n.x, y: -n.y, z: -n.z };
        const nt = { x: 0, y: 0, z: 0 }; nt[ax] = 1; const nb = { x: 0, y: 0, z: 0 }; nb[ax] = -1;
        out.push({ pts: [r0[i], r0[j], r1[j], r1[i]], n, c: p.c, uid: p.uid, side: 1 });
        out.push({ pts: [i0[j], i0[i], i1[i], i1[j]], n: ni, c: p.c, uid: p.uid, side: 1 });
        out.push({ pts: [r1[i], r1[j], i1[j], i1[i]], n: nt, c: p.c, uid: p.uid });
        out.push({ pts: [r0[j], r0[i], i0[i], i0[j]], n: nb, c: p.c, uid: p.uid });
      }
      return;
    }
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N, t = (i + 0.5) / N * Math.PI * 2;
      const n = { x: 0, y: 0, z: 0 }; n[u] = Math.cos(t) * (p.r[v] || 1); n[v] = Math.sin(t) * (p.r[u] || 1);
      const L = Math.hypot(n.x, n.y, n.z) || 1; n.x /= L; n.y /= L; n.z /= L;
      out.push({ pts: [r0[i], r0[j], r1[j], r1[i]], n, c: p.c, uid: p.uid, side: 1 });
    }
    const n0 = { x: 0, y: 0, z: 0 }; n0[ax] = -1; const n1 = { x: 0, y: 0, z: 0 }; n1[ax] = 1;
    out.push({ pts: r0.slice().reverse(), n: n0, c: p.c, uid: p.uid });
    out.push({ pts: r1, n: n1, c: p.c, uid: p.uid });
  }

  /* ── shell faces ── */
  function shellFaces(env) {
    const out = [], W = env.W, D = env.D, H = env.H;
    if (env.shape === 'cyl') { facesOf({ t: 'c', ax: 'z', ctr: { x: W / 2, y: D / 2, z: H / 2 }, r: { x: W / 2, y: D / 2, z: 0 }, l: H, c: '#ffffff' }, out); return out; }
    const r = env.shape === 'rounded' ? Math.min(env.radius || 0, W / 2, D / 2) : 0;
    const outline = [];
    if (r > 0.5) {
      const cs = [[W - r, D - r, 0], [r, D - r, Math.PI / 2], [r, r, Math.PI], [W - r, r, Math.PI * 1.5]];
      cs.forEach(([cx, cy, a0]) => { for (let i = 0; i <= 5; i++) { const a = a0 + i / 5 * Math.PI / 2; outline.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } });
    } else outline.push([W, D], [0, D], [0, 0], [W, 0]);
    // outline is counter-clockwise seen from +z
    const top = outline.map(([x, y]) => ({ x, y, z: H })), bot = outline.map(([x, y]) => ({ x, y, z: 0 })).reverse();
    out.push({ pts: top, n: { x: 0, y: 0, z: 1 }, c: '#fff' }, { pts: bot, n: { x: 0, y: 0, z: -1 }, c: '#fff' });
    for (let i = 0; i < outline.length; i++) {
      const [x0, y0] = outline[i], [x1, y1] = outline[(i + 1) % outline.length];
      const nx = y1 - y0, ny = -(x1 - x0), L = Math.hypot(nx, ny) || 1;
      out.push({ pts: [{ x: x0, y: y0, z: 0 }, { x: x1, y: y1, z: 0 }, { x: x1, y: y1, z: H }, { x: x0, y: y0, z: H }], n: { x: nx / L, y: ny / L, z: 0 }, c: '#fff', side: r > 0.5 });
    }
    return out;
  }

  /* ── camera ── */
  // edges of a triangle mesh with the two triangles that share them, and whether they are a crease (> 30°)
  const NORMC = new WeakMap(), ADJ = new WeakMap(), STLC = { key: null, back: null, front: null };
  function adjOf(T) {
    if (ADJ.has(T)) return ADJ.get(T);
    const key = i => Math.round(T[i] * 50) + ',' + Math.round(T[i + 1] * 50) + ',' + Math.round(T[i + 2] * 50), m = new Map(), N = [];
    for (let q = 0; q < T.length; q += 9) {
      const ux = T[q + 3] - T[q], uy = T[q + 4] - T[q + 1], uz = T[q + 5] - T[q + 2], vx = T[q + 6] - T[q], vy = T[q + 7] - T[q + 1], vz = T[q + 8] - T[q + 2];
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; N.push([nx / l, ny / l, nz / l]);
      for (let e = 0; e < 3; e++) { const i0 = q + e * 3, i1 = q + ((e + 1) % 3) * 3, k0 = key(i0), k1 = key(i1), k = k0 < k1 ? k0 + '|' + k1 : k1 + '|' + k0; const ex = m.get(k); if (ex) ex[1] = q / 9; else m.set(k, [q / 9, -1, i0, i1]); }
    }
    const out = [];
    m.forEach(v => { let cr = v[1] < 0; if (v[1] >= 0) { const a = N[v[0]], b = N[v[1]]; cr = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] < 0.57; } out.push([v[0], v[1], v[2], v[3], cr]); });
    ADJ.set(T, out); return out;
  }
  // +1 / -1 when the mesh is consistently wound (outward / inward), 0 when it is mixed
  const WIND = new WeakMap();
  function windingOf(T) {
    if (WIND.has(T)) return WIND.get(T);
    const key = i => Math.round(T[i] * 50) + ',' + Math.round(T[i + 1] * 50) + ',' + Math.round(T[i + 2] * 50), m = new Map();
    let vol = 0;
    for (let q = 0; q < T.length; q += 9) {
      vol += T[q] * (T[q + 4] * T[q + 8] - T[q + 5] * T[q + 7]) - T[q + 1] * (T[q + 3] * T[q + 8] - T[q + 5] * T[q + 6]) + T[q + 2] * (T[q + 3] * T[q + 7] - T[q + 4] * T[q + 6]);
      for (let e = 0; e < 3; e++) { const a = key(q + e * 3), b = key(q + ((e + 1) % 3) * 3); m.set(a + '>' + b, (m.get(a + '>' + b) || 0) + 1); }
    }
    let same = 0, tot = 0;
    m.forEach((n, k) => { const [a, b] = k.split('>'); tot += n; if (n > 1) same += n - 1; if (a === b) same++; });
    const res = tot && same / tot < 0.02 ? (vol >= 0 ? 1 : -1) : 0;
    WIND.set(T, res); return res;
  }
  // the same depth test as the loop in drawOutline, done by the graphics card (WebGL2): a heavy file of hundreds of
  // thousands of triangles costs it almost nothing, so the product can turn smoothly with all its lines.
  // Writes Z (distance along the view) and ID (triangle index) for every pixel; returns false when WebGL2 is missing.
  const GPU = { gl: null, failed: false, buf: new WeakMap() };
  function gpuRaster(T, W2, H2, Z, ID, c) {
    if (GPU.failed || T.length / 9 < 6000 || !hwGL()) return false;
    try {
      let gl = GPU.gl;
      if (!gl) {
        const cv = document.createElement('canvas'); gl = cv.getContext('webgl2', { antialias: false, depth: true, preserveDrawingBuffer: false });
        if (!gl) { GPU.failed = true; return false; }
        const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
        const pr = gl.createProgram();
        gl.attachShader(pr, sh(gl.VERTEX_SHADER, `#version 300 es
          in vec3 p; uniform vec3 P, F, R, U; uniform vec4 S; uniform vec4 K; uniform vec2 Zr, WH; flat out int tid; out float zc;
          void main() { vec3 v = p - P; float z = dot(v, F); float zz = max(z, 1.0);
            float x = (K.y + K.x * dot(v, R) / zz) * S.x + S.z, y = (K.w - K.x * dot(v, U) / zz) * S.y + S.w;
            zc = z; tid = gl_VertexID / 3;
            gl_Position = vec4(x / WH.x * 2.0 - 1.0, y / WH.y * 2.0 - 1.0, clamp((z - Zr.x) / (Zr.y - Zr.x), 0.0, 1.0) * 2.0 - 1.0, 1.0); }`));
        gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `#version 300 es
          precision highp float; precision highp int; flat in int tid; in float zc; uniform vec2 Zr;
          layout(location = 0) out vec4 o0; layout(location = 1) out vec4 o1;
          void main() { int i = tid + 1; o0 = vec4(float(i & 255), float((i >> 8) & 255), float((i >> 16) & 255), float((i >> 24) & 255)) / 255.0;
            float d = clamp((zc - Zr.x) / (Zr.y - Zr.x), 0.0, 1.0) * 16777215.0; float a = floor(d / 65536.0), b = floor((d - a * 65536.0) / 256.0), e = d - a * 65536.0 - b * 256.0;
            o1 = vec4(a, b, floor(e), 255.0) / 255.0; }`));
        gl.bindAttribLocation(pr, 0, 'p'); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
        GPU.pr = pr; GPU.u = n => gl.getUniformLocation(pr, n); GPU.gl = gl;
      }
      // the mesh goes up to the card once; only the camera changes from frame to frame
      let B = GPU.buf.get(T);
      if (!B) {
        const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, T instanceof Float32Array ? T : new Float32Array(T), gl.STATIC_DRAW);
        let mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
        for (let q = 0; q < T.length; q += 3) for (let a = 0; a < 3; a++) { const v = T[q + a]; if (v < mn[a]) mn[a] = v; if (v > mx[a]) mx[a] = v; }
        B = { vb, mn, mx }; GPU.buf.set(T, B);
      }
      if (GPU.W !== W2 || GPU.H !== H2) {
        if (GPU.fb) { gl.deleteFramebuffer(GPU.fb); GPU.tx.forEach(t => gl.deleteTexture(t)); gl.deleteRenderbuffer(GPU.rb); }
        const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
        GPU.tx = [0, 1].map(a => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, W2, H2); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + a, gl.TEXTURE_2D, t, 0); return t; });
        const rb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, W2, H2); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb);
        gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
        if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('fb');
        Object.assign(GPU, { fb, rb, W: W2, H: H2, px0: new Uint8Array(W2 * H2 * 4), px1: new Uint8Array(W2 * H2 * 4) });
      }
      // depth range: the nearest and farthest the product can be from the camera
      let zn = Infinity, zf = -Infinity;
      for (let a = 0; a < 8; a++) { const x = (a & 1 ? B.mx : B.mn)[0], y = (a & 2 ? B.mx : B.mn)[1], z = (a & 4 ? B.mx : B.mn)[2]; const d = (x - c.PX) * c.fx + (y - c.PY) * c.fy + (z - c.PZ) * c.fz; zn = Math.min(zn, d); zf = Math.max(zf, d); }
      zn = Math.max(1, zn - 1); zf = Math.max(zn + 1, zf + 1);
      gl.bindFramebuffer(gl.FRAMEBUFFER, GPU.fb); gl.viewport(0, 0, W2, H2);
      gl.useProgram(GPU.pr); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LESS); gl.disable(gl.CULL_FACE);
      gl.clearBufferfv(gl.COLOR, 0, [0, 0, 0, 0]); gl.clearBufferfv(gl.COLOR, 1, [0, 0, 0, 0]); gl.clearBufferfi(gl.DEPTH_STENCIL, 0, 1, 0);
      const u = GPU.u;
      gl.uniform3f(u('P'), c.PX, c.PY, c.PZ); gl.uniform3f(u('F'), c.fx, c.fy, c.fz); gl.uniform3f(u('R'), c.rx, c.ry, c.rz); gl.uniform3f(u('U'), c.ux, c.uy, c.uz);
      gl.uniform4f(u('S'), c.SX, c.SY, c.OX, c.OY); gl.uniform4f(u('K'), c.foc, c.w2, 0, c.h2); gl.uniform2f(u('Zr'), zn, zf); gl.uniform2f(u('WH'), W2, H2);
      gl.bindBuffer(gl.ARRAY_BUFFER, B.vb); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLES, 0, T.length / 3);
      gl.readBuffer(gl.COLOR_ATTACHMENT0); gl.readPixels(0, 0, W2, H2, gl.RGBA, gl.UNSIGNED_BYTE, GPU.px0);
      gl.readBuffer(gl.COLOR_ATTACHMENT1); gl.readPixels(0, 0, W2, H2, gl.RGBA, gl.UNSIGNED_BYTE, GPU.px1);
      const A = GPU.px0, D = GPU.px1, span = (zf - zn) / 16777215;
      for (let k = 0, i = 0; k < W2 * H2; k++, i += 4) {
        const id = (A[i] | (A[i + 1] << 8) | (A[i + 2] << 16) | (A[i + 3] << 24)) - 1;
        if (id >= 0) { ID[k] = id; Z[k] = zn + ((D[i] << 16) | (D[i + 1] << 8) | D[i + 2]) * span; }
      }
      return true;
    } catch (e) { GPU.failed = true; console.warn('GPU raster off:', e.message); return false; }
  }

  function camera(cam, w, h) {
    const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch), cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw);
    const pos = { x: cam.tx + cam.dist * cp * cy, y: cam.ty + cam.dist * cp * sy, z: cam.tz + cam.dist * sp };
    let f = { x: cam.tx - pos.x, y: cam.ty - pos.y, z: cam.tz - pos.z }; const fl = Math.hypot(f.x, f.y, f.z); f = { x: f.x / fl, y: f.y / fl, z: f.z / fl };
    let r = { x: f.y, y: -f.x, z: 0 }; const rl = Math.hypot(r.x, r.y) || 1; r = { x: r.x / rl, y: r.y / rl, z: 0 };
    const u = { x: r.y * f.z - r.z * f.y, y: r.z * f.x - r.x * f.z, z: r.x * f.y - r.y * f.x };
    const foc = h / (2 * Math.tan((cam.fov || 35) * Math.PI / 360));
    const proj = p => { const vx = p.x - pos.x, vy = p.y - pos.y, vz = p.z - pos.z; const zc = vx * f.x + vy * f.y + vz * f.z; const xc = vx * r.x + vy * r.y + vz * r.z, yc = vx * u.x + vy * u.y + vz * u.z; const z = Math.max(zc, 1); return [w / 2 + foc * xc / z, h / 2 - foc * yc / z, zc]; };
    const L = { x: -r.x * 0.35 + u.x * 0.55 - f.x * 0.75, y: -r.y * 0.35 + u.y * 0.55 - f.y * 0.75, z: -r.z * 0.35 + u.z * 0.55 - f.z * 0.75 };
    const ll = Math.hypot(L.x, L.y, L.z); L.x /= ll; L.y /= ll; L.z /= ll;
    // ray through a screen point
    const ray = (sx, sy) => { const dx = (sx - w / 2) / foc, dy = -(sy - h / 2) / foc; let d = { x: f.x + r.x * dx + u.x * dy, y: f.y + r.y * dx + u.y * dy, z: f.z + r.z * dx + u.z * dy }; const dl = Math.hypot(d.x, d.y, d.z); return { o: pos, d: { x: d.x / dl, y: d.y / dl, z: d.z / dl } }; };
    return { pos, f, r, u, foc, proj, L, ray, w2: w / 2, h2: h / 2, pxPerMm: d => foc / Math.max(1, d) };
  }

  /* ── draw the 3D scene on a canvas ── */


  // is the graphics card really doing the work? With hardware acceleration off, the browser imitates it on the processor,
  // which is slower than drawing on the page directly - then the card paths are not used
  let HW = null;
  function hwGL() {
    if (HW !== null) return HW;
    try {
      const gl = document.createElement('canvas').getContext('webgl2'); if (!gl) return (HW = false);
      const ext = gl.getExtension('WEBGL_debug_renderer_info'), name = String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
      HW = !/swiftshader|llvmpipe|software|basic render|microsoft basic/i.test(name); g.TOCHEN_GPU = name;
    } catch (e) { HW = false; }
    return HW;
  }
  /* ── parts drawn by the graphics card (WebGL2): every triangle of the part's own file, whole and smooth,
     depth-tested so nothing shows through, at any number of triangles; falls back to the canvas painter ── */
  const PG = { gl: null, failed: false, buf: new WeakMap() };
  function partsGL() {
    if (PG.failed) return null; if (PG.gl) return PG; if (!hwGL()) { PG.failed = true; return null; }
    try {
      const cv = document.createElement('canvas'), gl = cv.getContext('webgl2', { antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: false, alpha: true });
      if (!gl) { PG.failed = true; return null; }
      const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
      const pr = gl.createProgram();
      gl.attachShader(pr, sh(gl.VERTEX_SHADER, `#version 300 es
        in vec3 p; in vec4 col; uniform vec3 off, P, F, R, U, rc; uniform mat3 rot; uniform vec4 K; uniform vec2 Zr;
        out vec3 wp; out vec3 lp; out vec4 vc;
        void main() { vec3 w = rc + rot * (p + off - rc); wp = w; lp = p; vc = col;
          vec3 v = w - P; float z = max(dot(v, F), 0.5);
          float x = (K.y + K.x * dot(v, R) / z) / (K.y * 2.0) * 2.0 - 1.0, y = 1.0 - (K.w - K.x * dot(v, U) / z) / (K.w * 2.0) * 2.0;
          float d = clamp((z - Zr.x) / (Zr.y - Zr.x), 0.0, 1.0) * 2.0 - 1.0;
          gl_Position = vec4(x * z, y * z, d * z, z); }`));
      gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `#version 300 es
        precision highp float; in vec3 wp; in vec3 lp; in vec4 vc; uniform vec3 Lt; uniform vec4 tint; uniform vec4 split; uniform vec3 c2; uniform int useSplit;
        out vec4 o;
        void main() { vec3 n = normalize(cross(dFdx(wp), dFdy(wp))); float lam = abs(dot(n, Lt));
          vec3 base = vc.rgb; if (useSplit == 1) { float a = split.x < 0.5 ? lp.x : split.x < 1.5 ? lp.y : lp.z; if (a > split.y) base = c2; }
          vec3 c = min(base * (0.45 + 0.62 * lam), vec3(1.0)); c = mix(c, tint.rgb, tint.a); o = vec4(c, 1.0); }`));
      gl.bindAttribLocation(pr, 0, 'p'); gl.bindAttribLocation(pr, 1, 'col'); gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
      const U = {}; ['off', 'P', 'F', 'R', 'U', 'rc', 'rot', 'K', 'Zr', 'Lt', 'tint', 'split', 'c2', 'useSplit'].forEach(n => { U[n] = gl.getUniformLocation(pr, n); });
      Object.assign(PG, { gl, cv, pr, U, dyn: gl.createBuffer(), dynC: gl.createBuffer() });
      cv.addEventListener('webglcontextlost', () => { PG.failed = true; });
      return PG;
    } catch (e) { PG.failed = true; console.warn('parts GL off:', e.message); return null; }
  }
  const rgbF = h => rgb(h).map(v => v / 255);
  function rotMat(xf) {
    if (!xf) return [1, 0, 0, 0, 1, 0, 0, 0, 1];
    const [u, v] = PLANE[xf.ax], iu = LIX[u], iv = LIX[v], co = Math.cos(xf.a), si = Math.sin(xf.a), m = [1, 0, 0, 0, 1, 0, 0, 0, 1];
    // column-major 3x3: column j is the image of axis j
    m[iu * 3 + iu] = co; m[iu * 3 + iv] = si; m[iv * 3 + iu] = -si; m[iv * 3 + iv] = co;
    return m;
  }
  // draws mesh prims (from their cached buffers) and the few faces of simple prims; returns the GL canvas, or null
  function drawPartsGL(C, w, h, cvW, cvH, meshes, faces, opt) {
    const G = partsGL(); if (!G) return null;
    const gl = G.gl; if (G.cv.width !== cvW || G.cv.height !== cvH) { G.cv.width = cvW; G.cv.height = cvH; }
    gl.viewport(0, 0, cvW, cvH); gl.clearColor(0, 0, 0, 0); gl.clearDepth(1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.CULL_FACE); gl.useProgram(G.pr);
    // depth range from everything drawn
    let zn = Infinity, zf = -Infinity; const dz = q => { const d = (q.x - C.pos.x) * C.f.x + (q.y - C.pos.y) * C.f.y + (q.z - C.pos.z) * C.f.z; if (d < zn) zn = d; if (d > zf) zf = d; };
    meshes.forEach(p => { for (let a = 0; a < 8; a++) dz({ x: p.off.x + (a & 1 ? p.size.x : 0), y: p.off.y + (a & 2 ? p.size.y : 0), z: p.off.z + (a & 4 ? p.size.z : 0) }); });
    faces.forEach(f => f.pts.forEach(dz));
    if (!isFinite(zn)) return G.cv;
    const pad = Math.max(10, (zf - zn) * 0.6); zn = Math.max(0.5, zn - pad); zf = zf + pad;
    const U = G.U;
    gl.uniform3f(U.P, C.pos.x, C.pos.y, C.pos.z); gl.uniform3f(U.F, C.f.x, C.f.y, C.f.z); gl.uniform3f(U.R, C.r.x, C.r.y, C.r.z); gl.uniform3f(U.U, C.u.x, C.u.y, C.u.z);
    gl.uniform4f(U.K, C.foc, w / 2, 0, h / 2); gl.uniform2f(U.Zr, zn, zf); gl.uniform3f(U.Lt, C.L.x, C.L.y, C.L.z);
    const hl = opt.hl || [], tintOf = uid => opt.sevMap && opt.sevMap[uid] === 3 ? [215 / 255, 38 / 255, 61 / 255, 0.2] : (uid === opt.sel || hl.includes(uid)) ? [1, 107 / 255, 53 / 255, 0.17] : [0, 0, 0, 0];
    // simple prims: one buffer of triangles with their colours, made every frame (a few hundred at most)
    if (faces.length) {
      const pos = [], col = [];
      faces.forEach(f => { const c = rgbF(f.c), t = tintOf(f.uid), cc = [c[0] + (t[0] - c[0]) * t[3], c[1] + (t[1] - c[1]) * t[3], c[2] + (t[2] - c[2]) * t[3]]; for (let k = 1; k < f.pts.length - 1; k++) [f.pts[0], f.pts[k], f.pts[k + 1]].forEach(q => { pos.push(q.x, q.y, q.z); col.push(cc[0], cc[1], cc[2], 1); }); });
      gl.bindBuffer(gl.ARRAY_BUFFER, G.dyn); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pos), gl.STREAM_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, G.dynC); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(col), gl.STREAM_DRAW); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 0, 0);
      gl.uniform3f(U.off, 0, 0, 0); gl.uniform3f(U.rc, 0, 0, 0); gl.uniformMatrix3fv(U.rot, false, [1, 0, 0, 0, 1, 0, 0, 0, 1]); gl.uniform4f(U.tint, 0, 0, 0, 0); gl.uniform1i(U.useSplit, 0);
      gl.drawArrays(gl.TRIANGLES, 0, pos.length / 3);
    }
    // mesh prims: the part's own triangles go up to the card once and stay there
    gl.disableVertexAttribArray(1);
    meshes.forEach(p => {
      let b = G.buf.get(p.tris); if (!b) { b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, p.tris, gl.STATIC_DRAW); G.buf.set(p.tris, b); }
      gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
      const c = rgbF(p.c); gl.vertexAttrib4f(1, c[0], c[1], c[2], 1);
      const t = tintOf(p.uid); gl.uniform4f(U.tint, t[0], t[1], t[2], t[3]);
      gl.uniform3f(U.off, p.off.x, p.off.y, p.off.z);
      if (p.xf) { gl.uniform3f(U.rc, p.xf.c.x, p.xf.c.y, p.xf.c.z); gl.uniformMatrix3fv(U.rot, false, rotMat(p.xf)); } else { gl.uniform3f(U.rc, 0, 0, 0); gl.uniformMatrix3fv(U.rot, false, [1, 0, 0, 0, 1, 0, 0, 0, 1]); }
      if (p.split) { const c2 = rgbF(p.split.c2); gl.uniform1i(U.useSplit, 1); gl.uniform4f(U.split, LIX[p.split.ax], p.split.at, 0, 0); gl.uniform3f(U.c2, c2[0], c2[1], c2[2]); } else gl.uniform1i(U.useSplit, 0);
      gl.drawArrays(gl.TRIANGLES, 0, p.tris.length / 3);
    });
    return G.cv;
  }
  // a part drawn by the card is picked by its outline on screen: the hull of its box corners
  function hullOf(pts) {
    const P2 = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], up = []; P2.forEach(p => { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); });
    for (let i = P2.length - 1; i >= 0; i--) { const p = P2[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
    return lo.slice(0, -1).concat(up.slice(0, -1));
  }

  /* ── the product drawn entirely on the graphics card: pass 1 keeps, per pixel, the seen surface's direction and depth;
     pass 2 turns them into the picture - the light glass tint, the fine edges and the bold outer contour - with no read-back
     to the page, so turning the product costs almost nothing however heavy the file ── */
  const PR = { gl: null, failed: false, buf: new WeakMap() };
  function prodGL() {
    if (PR.failed) return null; if (PR.gl) return PR; if (!hwGL()) { PR.failed = true; return null; }
    try {
      const cv = document.createElement('canvas'), gl = cv.getContext('webgl2', { antialias: false, premultipliedAlpha: true, alpha: true, preserveDrawingBuffer: false });
      if (!gl) { PR.failed = true; return null; }
      const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
      const prog = (vs, fs, attrs) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); attrs.forEach((a, i) => gl.bindAttribLocation(p, i, a)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); return p; };
      const p1 = prog(`#version 300 es
        in vec3 p; uniform vec3 P, F, R, U; uniform vec4 K; uniform vec2 Zr; out vec3 wp; out float zc;
        void main() { vec3 v = p - P; float z = max(dot(v, F), 0.5); wp = p; zc = z;
          float x = (K.y + K.x * dot(v, R) / z) / (K.y * 2.0) * 2.0 - 1.0, y = 1.0 - (K.w - K.x * dot(v, U) / z) / (K.w * 2.0) * 2.0;
          float d = clamp((z - Zr.x) / (Zr.y - Zr.x), 0.0, 1.0) * 2.0 - 1.0; gl_Position = vec4(x * z, y * z, d * z, z); }`, `#version 300 es
        precision highp float; in vec3 wp; in float zc; uniform vec3 P; uniform vec2 Zr;
        layout(location = 0) out vec4 o0; layout(location = 1) out vec4 o1;
        void main() { vec3 n = normalize(cross(dFdx(wp), dFdy(wp))); if (dot(n, P - wp) < 0.0) n = -n;
          o0 = vec4(n * 0.5 + 0.5, 1.0);
          float d = clamp((zc - Zr.x) / (Zr.y - Zr.x), 0.0, 1.0) * 16777215.0; float a = floor(d / 65536.0), b = floor((d - a * 65536.0) / 256.0), e = floor(d - a * 65536.0 - b * 256.0);
          o1 = vec4(a, b, e, 255.0) / 255.0; }`, ['p']);
      const p2 = prog(`#version 300 es
        in vec2 q; void main() { gl_Position = vec4(q, 0.0, 1.0); }`, `#version 300 es
        precision highp float; uniform sampler2D tN, tD; uniform vec2 px; uniform float lw, rr, zj, span; out vec4 o;
        bool cov(vec2 c) { return texture(tN, c).a > 0.5; }
        float dep(vec2 c) { vec4 v = texture(tD, c) * 255.0; return (v.r * 65536.0 + v.g * 256.0 + v.b) * span; }
        vec3 nrm(vec2 c) { return texture(tN, c).rgb * 2.0 - 1.0; }
        void main() {
          vec2 uv = gl_FragCoord.xy * px;
          if (cov(uv)) {
            vec4 tint = vec4(vec3(251.0, 250.0, 246.0) / 255.0, 1.0) * 0.45; float line = 0.0;
            vec3 n0 = nrm(uv); float z0 = dep(uv);
            for (int i = 0; i < 4; i++) {
              vec2 d = (i == 0 ? vec2(1.0, 0.0) : i == 1 ? vec2(0.0, 1.0) : i == 2 ? vec2(-1.0, 0.0) : vec2(0.0, -1.0)) * lw * px;
              if (!cov(uv + d)) { line = 1.0; break; }
              if (dot(n0, nrm(uv + d)) < 0.8) { line = max(line, 0.9); }
              if (cov(uv - d)) { float a = dep(uv + d) - z0, b = z0 - dep(uv - d); if (abs(a - b) > zj && abs(a) > zj && a > 0.0) line = max(line, 0.9); }
            }
            vec4 lc = vec4(38.0 / 255.0, 37.0 / 255.0, 31.0 / 255.0, 1.0) * (0.92 * line);
            o = lc + tint * (1.0 - lc.a);
          } else {
            // the bold contour: the nearest covered pixel within reach, looked for along 16 directions at 3 distances
            float best = 99.0;
            for (int s = 1; s <= 3; s++) { float d = rr * float(s) / 3.0; if (d >= best) break;
              for (int k = 0; k < 16; k++) { float an = float(k) * 0.3926991; if (cov(uv + vec2(cos(an), sin(an)) * d * px)) { best = d; break; } } }
            if (best > 50.0) discard;
            float a = clamp(rr + 0.5 - best + rr / 3.0 - 0.5, 0.0, 1.0) * 0.95; o = vec4(vec3(30.0, 29.0, 24.0) / 255.0 * a, a);
          }
        }`, ['q']);
      const quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
      const U1 = {}, U2 = {}; ['P', 'F', 'R', 'U', 'K', 'Zr'].forEach(n => { U1[n] = gl.getUniformLocation(p1, n); }); ['tN', 'tD', 'px', 'lw', 'rr', 'zj', 'span'].forEach(n => { U2[n] = gl.getUniformLocation(p2, n); });
      Object.assign(PR, { gl, cv, p1, p2, U1, U2, quad });
      cv.addEventListener('webglcontextlost', () => { PR.failed = true; });
      return PR;
    } catch (e) { PR.failed = true; console.warn('product GL off:', e.message); return null; }
  }
  function drawProductGL(T, C, w, h, W, H, dpr) {
    const G = prodGL(); if (!G) return null; const gl = G.gl;
    try {
      if (G.cv.width !== W || G.cv.height !== H) { G.cv.width = W; G.cv.height = H; }
      if (G.W !== W || G.H !== H) {
        if (G.fb) { gl.deleteFramebuffer(G.fb); G.tx.forEach(t => gl.deleteTexture(t)); gl.deleteRenderbuffer(G.rb); }
        const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
        G.tx = [0, 1].map(a => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, W, H); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + a, gl.TEXTURE_2D, t, 0); return t; });
        const rb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, W, H); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb);
        gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
        if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('fb');
        Object.assign(G, { fb, rb, W, H });
      }
      let B = G.buf.get(T);
      if (!B) {
        const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, T instanceof Float32Array ? T : new Float32Array(T), gl.STATIC_DRAW);
        const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
        for (let q = 0; q < T.length; q += 3) for (let a = 0; a < 3; a++) { const v = T[q + a]; if (v < mn[a]) mn[a] = v; if (v > mx[a]) mx[a] = v; }
        B = { vb, mn, mx }; G.buf.set(T, B);
      }
      let zn = Infinity, zf = -Infinity;
      for (let a = 0; a < 8; a++) { const x = (a & 1 ? B.mx : B.mn)[0], y = (a & 2 ? B.mx : B.mn)[1], z = (a & 4 ? B.mx : B.mn)[2]; const d = (x - C.pos.x) * C.f.x + (y - C.pos.y) * C.f.y + (z - C.pos.z) * C.f.z; zn = Math.min(zn, d); zf = Math.max(zf, d); }
      zn = Math.max(0.5, zn - 1); zf = Math.max(zn + 1, zf + 1);
      // pass 1: the seen surface
      gl.bindFramebuffer(gl.FRAMEBUFFER, G.fb); gl.viewport(0, 0, W, H);
      gl.clearBufferfv(gl.COLOR, 0, [0, 0, 0, 0]); gl.clearBufferfv(gl.COLOR, 1, [0, 0, 0, 0]); gl.clearBufferfi(gl.DEPTH_STENCIL, 0, 1, 0);
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LESS); gl.disable(gl.CULL_FACE); gl.useProgram(G.p1);
      const U = G.U1; gl.uniform3f(U.P, C.pos.x, C.pos.y, C.pos.z); gl.uniform3f(U.F, C.f.x, C.f.y, C.f.z); gl.uniform3f(U.R, C.r.x, C.r.y, C.r.z); gl.uniform3f(U.U, C.u.x, C.u.y, C.u.z);
      gl.uniform4f(U.K, C.foc, w / 2, 0, h / 2); gl.uniform2f(U.Zr, zn, zf);
      gl.bindBuffer(gl.ARRAY_BUFFER, B.vb); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLES, 0, T.length / 3);
      // pass 2: the picture
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.disable(gl.DEPTH_TEST);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.useProgram(G.p2);
      { // only the part of the screen where the product (and its contour) is
        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        for (let a = 0; a < 8; a++) { const q = C.proj({ x: (a & 1 ? B.mx : B.mn)[0], y: (a & 2 ? B.mx : B.mn)[1], z: (a & 4 ? B.mx : B.mn)[2] }); x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
        const k = W / w, m = 12 * k; const sx = Math.max(0, Math.floor(x0 * k - m)), sy = Math.max(0, Math.floor(H - y1 * k - m)), sw = Math.min(W, Math.ceil(x1 * k + m)) - sx, sh = Math.min(H, Math.ceil(H - y0 * k + m)) - sy;
        if (sw > 0 && sh > 0) { gl.enable(gl.SCISSOR_TEST); gl.scissor(sx, sy, sw, sh); }
      }
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, G.tx[0]); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, G.tx[1]);
      const V = G.U2; gl.uniform1i(V.tN, 0); gl.uniform1i(V.tD, 1); gl.uniform2f(V.px, 1 / W, 1 / H);
      gl.uniform1f(V.lw, Math.max(1, Math.round(dpr * 0.75))); gl.uniform1f(V.rr, Math.min(8, 2.6 * dpr)); gl.uniform1f(V.span, (zf - zn) / 16777215);
      gl.uniform1f(V.zj, Math.max(1, (zf - zn) * 0.04));
      gl.bindBuffer(gl.ARRAY_BUFFER, G.quad); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 6); gl.disable(gl.SCISSOR_TEST);
      return G.cv;
    } catch (e) { PR.failed = true; console.warn('product GL off:', e.message); return null; }
  }
  function draw3D(ctx, w, h, P, cam, opt) {
    const C = camera(cam, w, h);
    const dpr = opt.dpr || 1;
    ctx.save(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const env = P.env;
    // floor grid + shadow (the floor can sink below the product: the finished product 'lifts off its tray')
    const FZ = opt.floorZ || 0, SA = 1 / (1 + Math.abs(FZ) / 30);
    const ext = Math.max(env.W, env.D) * 0.6 + 20, step = ext > 200 ? 20 : 10;
    ctx.lineWidth = 1;
    if (!opt.noFloor) for (let v = -ext; v <= ext + Math.max(env.W, env.D); v += step) {
      const a = C.proj({ x: v, y: -ext, z: FZ }), b = C.proj({ x: v, y: env.D + ext, z: FZ });
      const c2 = C.proj({ x: -ext, y: v, z: FZ }), d2 = C.proj({ x: env.W + ext, y: v, z: FZ });
      ctx.strokeStyle = 'rgba(40,38,30,0.06)';
      if (a[2] > 1 && b[2] > 1) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
      if (c2[2] > 1 && d2[2] > 1) { ctx.beginPath(); ctx.moveTo(c2[0], c2[1]); ctx.lineTo(d2[0], d2[1]); ctx.stroke(); }
    }
    const stlT = env.shape === 'stl' && opt.stl ? opt.stl : null;
    const sh = stlT || opt.noShell ? [] : shellFaces(env);
    if (opt.noShell && !stlT && !opt.noFloor) { const sp2 = [[3, 3], [env.W + 3, 3], [env.W + 3, env.D + 3], [3, env.D + 3]]; ctx.beginPath(); sp2.forEach(([x, y], i) => { const q = C.proj({ x, y, z: 0 }); if (i) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }); ctx.closePath(); ctx.fillStyle = 'rgba(0,0,0,0.06)'; ctx.fill(); }
    const facing = fc => { const p0 = fc.pts[0]; return (fc.n.x * (C.pos.x - p0.x) + fc.n.y * (C.pos.y - p0.y) + fc.n.z * (C.pos.z - p0.z)) > 0; };
    const poly = (pts, fill, stroke, lw) => { ctx.beginPath(); pts.forEach((p, i) => { const s = C.proj(p); if (i) ctx.lineTo(s[0], s[1]); else ctx.moveTo(s[0], s[1]); }); ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1; ctx.stroke(); } };
    // shadow of the product on the floor
    const shadow = sh.find(f => f.n.z < -0.5) || null;
    if (shadow && !opt.noFloor) poly(shadow.pts.map(p => ({ x: p.x + 3, y: p.y + 3, z: FZ })), `rgba(0,0,0,${0.07 * SA})`);
    let stlFront = null, stlEdgeFR = null, stlBack = null;
    const stlKey = stlT ? [JSON.stringify(cam), w, h, ctx.canvas.width, stlT.length, stlT[0], stlT[stlT.length - 1]].join('|') : null;
    const stlHit = stlT && STLC.key === stlKey;
    if (stlT && stlHit) { if (opt.noFloor) {} else if (STLC.shadowPts && FZ) { poly(STLC.shadowPts.map(p => ({ x: p.x, y: p.y, z: FZ })), `rgba(31,58,43,${0.1 * SA})`); } else poly([{ x: 3, y: 3, z: FZ }, { x: env.W + 3, y: 3, z: FZ }, { x: env.W + 3, y: env.D + 3, z: FZ }, { x: 3, y: env.D + 3, z: FZ }], `rgba(0,0,0,${0.05 * SA})`); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(STLC.back, 0, 0); ctx.restore(); }
    if (stlT && !stlHit) {
      // uploaded STL shell: back faces as a soft inner surface, front faces as tinted glass drawn after the parts
      if (opt.noFloor) {} else if (STLC.shadowPts && FZ) { poly(STLC.shadowPts.map(p => ({ x: p.x, y: p.y, z: FZ })), `rgba(31,58,43,${0.1 * SA})`); } else poly([{ x: 3, y: 3, z: FZ }, { x: env.W + 3, y: 3, z: FZ }, { x: env.W + 3, y: env.D + 3, z: FZ }, { x: 3, y: env.D + 3, z: FZ }], `rgba(0,0,0,${0.05 * SA})`);
      // the product itself is drawn later from its depth-buffer silhouette (drawOutline)
      stlFront = []; const back = null, FR = null;
      const bc = document.createElement('canvas'); bc.width = bc.height = 1;
      STLC.key = stlKey; STLC.back = bc; STLC.front = null;
      stlEdgeFR = FR; stlBack = back;
    }
    // back walls of the shell (inside surfaces), drawn first
    const back = sh.filter(f => !facing(f)).map(f => ({ f, z: f.pts.reduce((s, p) => s + C.proj(p)[2], 0) / f.pts.length })).sort((a, b) => b.z - a.z);
    back.forEach(({ f }) => poly(f.pts, f.n.z < -0.5 ? 'rgba(232,229,220,0.55)' : 'rgba(244,242,236,0.55)', f.side ? null : 'rgba(60,58,50,0.18)', 1));
    // parts: on the graphics card when it is there (mesh parts whole, from their own triangles), else painted here
    const useGL = !opt.noGL && !!partsGL();
    const meshPs = useGL ? (opt.prims || []).filter(p => p.t === 'm') : [];
    const faces0 = [];
    (opt.prims || []).forEach(p => { if (!(useGL && p.t === 'm')) facesOf(p, faces0); });
    // big quads are cut into ~10 mm pieces so the depth sort draws parts and walls in the right order
    const faces = [];
    const lerp = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t });
    const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
    faces0.forEach(fc => {
      if (fc.pts.length !== 4) { faces.push(fc); return; }
      const [p0, p1, p2, p3] = fc.pts, n = Math.min(12, Math.ceil(Math.max(dist(p0, p1), dist(p3, p2)) / 10)), m = Math.min(12, Math.ceil(Math.max(dist(p0, p3), dist(p1, p2)) / 10));
      if (n <= 1 && m <= 1) { faces.push(fc); return; }
      for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
        const q = (a, b) => lerp(lerp(p0, p1, a), lerp(p3, p2, a), b);
        faces.push({ pts: [q(i / n, j / m), q((i + 1) / n, j / m), q((i + 1) / n, (j + 1) / m), q(i / n, (j + 1) / m)], n: fc.n, c: fc.c, uid: fc.uid });
      }
    });
    const vis = [];
    faces.forEach(fc => {
      if (!facing(fc)) return;
      const sp = fc.pts.map(C.proj);
      if (sp.some(s => s[2] < 2)) return;
      const z = sp.reduce((s, q) => s + q[2], 0) / sp.length;
      const lam = Math.max(0, fc.n.x * C.L.x + fc.n.y * C.L.y + fc.n.z * C.L.z);
      vis.push({ sp, z, col: shade(fc.c, 0.45 + 0.62 * lam), uid: fc.uid });
    });
    let glDone = false;
    if (useGL) {
      // pick shapes for the card-drawn parts: the screen outline of each part's box
      meshPs.forEach(p => {
        const cs = []; for (let a = 0; a < 8; a++) { let q = { x: p.off.x + (a & 1 ? p.size.x : 0), y: p.off.y + (a & 2 ? p.size.y : 0), z: p.off.z + (a & 4 ? p.size.z : 0) }; if (p.xf) q = xfPt(p.xf, q); cs.push(C.proj(q)); }
        if (cs.some(s => s[2] < 2)) return;
        vis.push({ sp: hullOf(cs.map(s => [s[0], s[1]])), z: cs.reduce((s, q) => s + q[2], 0) / 8, uid: p.uid, pick: true });
      });
      const glc = drawPartsGL(C, w, h, ctx.canvas.width, ctx.canvas.height, meshPs, faces.filter(facing), opt);
      if (glc) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(glc, 0, 0); ctx.restore(); glDone = true; }
    }
    vis.sort((a, b) => b.z - a.z);
    const hl = opt.hl || [];
    if (!glDone) vis.forEach(v => {
      if (v.pick) return;
      ctx.beginPath(); v.sp.forEach((s, i) => i ? ctx.lineTo(s[0], s[1]) : ctx.moveTo(s[0], s[1])); ctx.closePath();
      ctx.fillStyle = v.col; ctx.fill(); ctx.strokeStyle = v.col; ctx.lineWidth = 0.6; ctx.stroke();
      if (opt.sevMap && opt.sevMap[v.uid] === 3) { ctx.fillStyle = 'rgba(215,38,61,0.18)'; ctx.fill(); }
      if (v.uid === opt.sel || hl.includes(v.uid)) { ctx.fillStyle = 'rgba(255,107,53,0.16)'; ctx.fill(); }
    });
    // front shell: soft glass + outlines
    if (stlT && stlHit && STLC.front) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(STLC.front, 0, 0); ctx.restore(); }
    if (stlT && stlFront) {
      // on the graphics card when it can: the whole product picture in two passes, nothing read back
      const glc = !opt.noGL ? drawProductGL(opt.stlEdge || stlT, C, w, h, ctx.canvas.width, ctx.canvas.height, ctx.getTransform().a) : null;
      if (glc) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(glc, 0, 0); ctx.restore(); STLC.front = null; STLC.key = null; }
      else {
      const fc = document.createElement('canvas'); fc.width = ctx.canvas.width; fc.height = ctx.canvas.height; const fx = fc.getContext('2d'); fx.setTransform(ctx.getTransform());
      // The product is drawn from a silhouette computed here, pixel by pixel (a software depth buffer), not from the
      // browser's triangle fill: on graphics-card rendering, thousands of thin triangles leave hairline gaps that show as streaks.
      const now = performance.now(), moving = !opt.still && (!!opt.fast || now - (STLC.t || 0) < 140); STLC.t = now;
      if (moving && STLC.mask && !opt.fast) { STLC.full = false; clearTimeout(STLC.timer); const key = stlKey; STLC.timer = setTimeout(() => { if (STLC.key === key && !STLC.full) { STLC.key = null; STLC.t = 0; if (g.TOCHEN_R3D.redraw) g.TOCHEN_R3D.redraw(); } }, 160); }
      const mk = drawOutline(fx, moving);   // fine edges (skipped while moving) + the silhouette mask
      { // even light tint
        const tc = document.createElement('canvas'); tc.width = fc.width; tc.height = fc.height; const tx = tc.getContext('2d');
        tx.imageSmoothingEnabled = true; tx.drawImage(mk, 0, 0, tc.width, tc.height); tx.globalCompositeOperation = 'source-in'; tx.fillStyle = '#fbfaf6'; tx.fillRect(0, 0, tc.width, tc.height);
        fx.save(); fx.setTransform(1, 0, 0, 1, 0, 0); fx.globalCompositeOperation = 'destination-over'; fx.globalAlpha = 0.45; fx.drawImage(tc, 0, 0); fx.restore();
      }
      ringFromMask(fx, mk, 2.6);
      if (!moving) STLC.full = true; STLC.mask = mk;
      STLC.front = fc;
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(fc, 0, 0); ctx.restore();
      }
    }
    // the product drawn like a wireframe box: a clean outer outline (from its screen silhouette), plus only its sharp edges
    function quickOutline(ctx) {
      const cv = ctx.canvas, oc = document.createElement('canvas'); oc.width = cv.width; oc.height = cv.height;
      const o = oc.getContext('2d'); o.setTransform(ctx.getTransform()); o.fillStyle = '#000';
      stlFront.forEach(p => o.fill(p)); if (stlBack) o.fill(stlBack);
      const ring = document.createElement('canvas'); ring.width = cv.width; ring.height = cv.height;
      const r2 = ring.getContext('2d'), k = Math.max(1, cv.width / (cv.clientWidth || cv.width));
      for (let a = 0; a < 8; a++) r2.drawImage(oc, Math.round(Math.cos(a * Math.PI / 4) * k), Math.round(Math.sin(a * Math.PI / 4) * k));
      r2.globalCompositeOperation = 'destination-out'; r2.drawImage(oc, 0, 0);
      r2.globalCompositeOperation = 'source-in'; r2.fillStyle = 'rgba(38,37,31,0.9)'; r2.fillRect(0, 0, ring.width, ring.height);
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(ring, 0, 0); ctx.restore();
    }
    // a bold outer contour around the whole product, to set it apart from the background
    function thickRing(ctx, wpx) {
      const cv = ctx.canvas, k = Math.max(1, cv.width / (cv.clientWidth || cv.width)), R = wpx * k;
      const oc = document.createElement('canvas'); oc.width = cv.width; oc.height = cv.height;
      const o = oc.getContext('2d'); o.setTransform(ctx.getTransform()); o.fillStyle = '#000';
      stlFront.forEach(p => o.fill(p)); if (stlBack) o.fill(stlBack);
      const ring = document.createElement('canvas'); ring.width = cv.width; ring.height = cv.height;
      const r2 = ring.getContext('2d');
      for (let a = 0; a < 16; a++) for (const f of [0.5, 1]) r2.drawImage(oc, Math.cos(a * Math.PI / 8) * R * f, Math.sin(a * Math.PI / 8) * R * f);
      r2.globalCompositeOperation = 'destination-out'; r2.drawImage(oc, 0, 0);
      r2.globalCompositeOperation = 'source-in'; r2.fillStyle = 'rgba(30,29,24,0.95)'; r2.fillRect(0, 0, ring.width, ring.height);
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(ring, 0, 0); ctx.restore();
    }
    function drawOutline(ctx, fast) {
      // a line drawing of the product, like a CAD "hidden lines removed" view. The surface is rasterised off-screen with a
      // real depth test, so only what is seen from outside counts - the inside of a hollow file never shows. Lines go
      // where the seen surface turns sharply, where one part of it passes in front of another, and along the outline.
      const T = (fast && opt.stlEdgeLite) || opt.stlEdge || stlT, cv = ctx.canvas, tr = ctx.getTransform();
      const sc = Math.min(1, Math.sqrt((fast ? 2.5e5 : opt.moving ? 2.2e5 : opt.still ? 7e5 : 1.1e6) / (cv.width * cv.height))), W2 = Math.max(2, Math.round(cv.width * sc)), H2 = Math.max(2, Math.round(cv.height * sc));
      const Z = new Float32Array(W2 * H2).fill(Infinity), ID = new Int32Array(W2 * H2).fill(-1), NT = T.length / 9, NRM = new Float32Array(NT * 3);
      // unit normals depend only on the mesh: worked out once per mesh and kept
      let N0 = NORMC.get(T);
      if (!N0) { N0 = new Float32Array(NT * 3); for (let q = 0, t = 0; t < NT; q += 9, t++) { const ux = T[q + 3] - T[q], uy = T[q + 4] - T[q + 1], uz = T[q + 5] - T[q + 2], vx = T[q + 6] - T[q], vy = T[q + 7] - T[q + 1], vz = T[q + 8] - T[q + 2]; const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const L = Math.hypot(nx, ny, nz); if (L) { N0[t * 3] = nx / L; N0[t * 3 + 1] = ny / L; N0[t * 3 + 2] = nz / L; } } NORMC.set(T, N0); }
      // every vertex projected straight into the small raster's pixels, with plain numbers (no objects) - the hot loop of the render
      const PX = C.pos.x, PY = C.pos.y, PZ = C.pos.z, fx = C.f.x, fy = C.f.y, fz = C.f.z, rx = C.r.x, ry = C.r.y, rz = C.r.z, ux2 = C.u.x, uy2 = C.u.y, uz2 = C.u.z, foc = C.foc;
      const SX = tr.a * sc, SY = tr.d * sc, OX = tr.e * sc, OY = tr.f * sc;
      for (let q = 0, t = 0; t < NT; q += 9, t++) {
        let nx = N0[t * 3], ny = N0[t * 3 + 1], nz = N0[t * 3 + 2]; if (!nx && !ny && !nz) continue;
        if (nx * (PX - T[q]) + ny * (PY - T[q + 1]) + nz * (PZ - T[q + 2]) < 0) { nx = -nx; ny = -ny; nz = -nz; }
        NRM[t * 3] = nx; NRM[t * 3 + 1] = ny; NRM[t * 3 + 2] = nz;
      }
      const onGPU = gpuRaster(T, W2, H2, Z, ID, { PX, PY, PZ, fx, fy, fz, rx, ry, rz, ux: ux2, uy: uy2, uz: uz2, foc, w2: C.w2, h2: C.h2, SX, SY, OX, OY });
      if (!onGPU) {
      const V = new Float32Array(T.length);
      for (let q = 0; q < T.length; q += 3) {
        const vx = T[q] - PX, vy = T[q + 1] - PY, vz = T[q + 2] - PZ, zc = vx * fx + vy * fy + vz * fz, z = zc > 1 ? zc : 1;
        V[q] = (C.w2 + foc * (vx * rx + vy * ry + vz * rz) / z) * SX + OX; V[q + 1] = (C.h2 - foc * (vx * ux2 + vy * uy2 + vz * uz2) / z) * SY + OY; V[q + 2] = zc;
      }
      for (let q = 0, t = 0; t < NT; q += 9, t++) {
        const z0 = V[q + 2], z1 = V[q + 5], z2 = V[q + 8]; if (z0 < 2 || z1 < 2 || z2 < 2) continue;
        const x0 = V[q], y0 = V[q + 1], x1 = V[q + 3], y1 = V[q + 4], x2 = V[q + 6], y2 = V[q + 7];
        const area = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0); if (Math.abs(area) < 1e-9) continue;
        const minX = Math.max(0, Math.floor(Math.min(x0, x1, x2))), maxX = Math.min(W2 - 1, Math.ceil(Math.max(x0, x1, x2)));
        const minY = Math.max(0, Math.floor(Math.min(y0, y1, y2))), maxY = Math.min(H2 - 1, Math.ceil(Math.max(y0, y1, y2)));
        // barycentric weights are linear in x and y: step them along each row instead of recomputing
        const ia = 1 / area, ax = (y1 - y2) * ia, ay = (x2 - x1) * ia, ac = (x1 * y2 - x2 * y1) * ia, bx = (y2 - y0) * ia, by = (x0 - x2) * ia, bc = (x2 * y0 - x0 * y2) * ia;
        for (let y = minY; y <= maxY; y++) {
          const Y = y + 0.5; let X = minX + 0.5, w0 = ax * X + ay * Y + ac, w1 = bx * X + by * Y + bc, k = y * W2 + minX;
          for (let x = minX; x <= maxX; x++, k++, w0 += ax, w1 += bx) {
            const w2 = 1 - w0 - w1;
            if (w0 < -1e-4 || w1 < -1e-4 || w2 < -1e-4) continue;
            const z = w0 * z0 + w1 * z1 + w2 * z2;
            if (z < Z[k]) { Z[k] = z; ID[k] = t; }
          }
        }
      }
      }
      // the silhouette: every pixel the product covers
      const mimg = new ImageData(W2, H2), MD = mimg.data; for (let k = 0; k < ID.length; k++) if (ID[k] >= 0) { MD[k * 4] = MD[k * 4 + 1] = MD[k * 4 + 2] = 0; MD[k * 4 + 3] = 255; }
      const mcv = document.createElement('canvas'); mcv.width = W2; mcv.height = H2; mcv.getContext('2d').putImageData(mimg, 0, 0); mcv._id = ID;
      if (fast) return mcv;
      let zmin = Infinity, zmax = -Infinity; for (let k = 0; k < Z.length; k++) if (ID[k] >= 0) { if (Z[k] < zmin) zmin = Z[k]; if (Z[k] > zmax) zmax = Z[k]; }
      const zj = Math.max(1, (zmax - zmin) * 0.04);
      const out = new ImageData(W2, H2), O = out.data;
      const mark = k => { const i = k * 4; O[i] = 38; O[i + 1] = 37; O[i + 2] = 31; O[i + 3] = 235; };
      for (let y = 1; y < H2 - 1; y++) for (let x = 1; x < W2 - 1; x++) {
        const k = y * W2 + x, t0 = ID[k];
        if (t0 < 0 && ID[k + 1] < 0 && ID[k + W2] < 0) continue;   // empty background: nothing to check
        for (let di = 0; di < 2; di++) { const d = di ? W2 : 1;
          const t1 = ID[k + d];
          if ((t0 < 0) !== (t1 < 0)) { mark(t0 >= 0 ? k : k + d); break; }                                   // the outline
          if (t0 < 0 || t0 === t1) continue;
          if (NRM[t0 * 3] * NRM[t1 * 3] + NRM[t0 * 3 + 1] * NRM[t1 * 3 + 1] + NRM[t0 * 3 + 2] * NRM[t1 * 3 + 2] < 0.8) { mark(k); break; }   // a sharp edge (> ~37°)
          const tb = ID[k - d]; if (tb < 0) continue;
          if (Math.abs((Z[k + d] - Z[k]) - (Z[k] - Z[k - d])) > zj && Math.abs(Z[k + d] - Z[k]) > zj) { mark(Z[k] < Z[k + d] ? k : k + d); break; }   // one part in front of another
        }
      }
      const lc = document.createElement('canvas'); lc.width = W2; lc.height = H2; lc.getContext('2d').putImageData(out, 0, 0);
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = true; ctx.drawImage(lc, 0, 0, cv.width, cv.height); ctx.restore();
      return mcv;
    }
    // the bold outer contour, grown outward from the silhouette mask
    function ringFromMask(ctx, mk, wpx) {
      // the outer contour, worked out on the small silhouette grid (a distance transform) and scaled up once - cheap enough to redraw every frame
      const cv = ctx.canvas, k = Math.max(1, cv.width / (cv.clientWidth || cv.width)), W2 = mk.width, H2 = mk.height, ID = mk._id;
      const r = wpx * k * W2 / cv.width, N = W2 * H2, INF = 1e9, D = new Float32Array(N);
      for (let p = 0; p < N; p++) D[p] = ID[p] >= 0 ? 0 : INF;
      const S2 = Math.SQRT2;
      for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) { const p = y * W2 + x; let d = D[p]; if (!d) continue;
        if (x > 0) d = Math.min(d, D[p - 1] + 1); if (y > 0) { d = Math.min(d, D[p - W2] + 1); if (x > 0) d = Math.min(d, D[p - W2 - 1] + S2); if (x < W2 - 1) d = Math.min(d, D[p - W2 + 1] + S2); } D[p] = d; }
      for (let y = H2 - 1; y >= 0; y--) for (let x = W2 - 1; x >= 0; x--) { const p = y * W2 + x; let d = D[p]; if (!d) continue;
        if (x < W2 - 1) d = Math.min(d, D[p + 1] + 1); if (y < H2 - 1) { d = Math.min(d, D[p + W2] + 1); if (x < W2 - 1) d = Math.min(d, D[p + W2 + 1] + S2); if (x > 0) d = Math.min(d, D[p + W2 - 1] + S2); } D[p] = d; }
      const img = new ImageData(W2, H2), O = img.data;
      for (let p = 0; p < N; p++) { const d = D[p]; if (!d || d > r + 1) continue; const a = Math.min(1, r + 0.5 - d + 0.5); if (a <= 0) continue; O[p * 4] = 30; O[p * 4 + 1] = 29; O[p * 4 + 2] = 24; O[p * 4 + 3] = Math.round(242 * a); }
      const rc = document.createElement('canvas'); rc.width = W2; rc.height = H2; rc.getContext('2d').putImageData(img, 0, 0);
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(rc, 0, 0, cv.width, cv.height); ctx.restore();
    }
    // tinted glass bodies (the two halves of the product, optionally pulled apart)
    (opt.glass || []).forEach(G => {
      const T = G.tris, off = G.off || { x: 0, y: 0, z: 0 }, paths = [0, 1, 2, 3].map(() => new Path2D());
      for (let q = 0; q < T.length; q += 9) {
        const a = { x: T[q] + off.x, y: T[q + 1] + off.y, z: T[q + 2] + off.z }, b = { x: T[q + 3] + off.x, y: T[q + 4] + off.y, z: T[q + 5] + off.z }, c = { x: T[q + 6] + off.x, y: T[q + 7] + off.y, z: T[q + 8] + off.z };
        let nx = (b.y - a.y) * (c.z - a.z) - (b.z - a.z) * (c.y - a.y), ny = (b.z - a.z) * (c.x - a.x) - (b.x - a.x) * (c.z - a.z), nz = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
        const L = Math.hypot(nx, ny, nz) || 1; nx /= L; ny /= L; nz /= L;
        const pa = C.proj(a), pb = C.proj(b), pc = C.proj(c);
        if ((pb[0] - pa[0]) * (pc[1] - pa[1]) - (pb[1] - pa[1]) * (pc[0] - pa[0]) > 0) continue;
        const k = Math.min(3, Math.floor(Math.max(0, nx * C.L.x + ny * C.L.y + nz * C.L.z) * 4));
        const pp = paths[k]; pp.moveTo(pa[0], pa[1]); pp.lineTo(pb[0], pb[1]); pp.lineTo(pc[0], pc[1]); pp.closePath();
      }
      paths.forEach((pp, i) => { const [r, g2, b2] = G.rgb, l = 0.75 + i * 0.12; ctx.fillStyle = `rgba(${Math.min(255, r * l) | 0},${Math.min(255, g2 * l) | 0},${Math.min(255, b2 * l) | 0},${G.alpha || 0.35})`; ctx.fill(pp); });
    });
    // lines drawn over the model (the parting line)
    (opt.lines || []).forEach(Ln => {
      const off = Ln.off || { x: 0, y: 0, z: 0 };
      ctx.strokeStyle = Ln.color || '#d7263d'; ctx.lineWidth = Ln.width || 2.4; ctx.setLineDash(Ln.dash || []);
      Ln.loops.forEach(loop => { ctx.beginPath(); loop.forEach((p, i) => { const q = C.proj({ x: p.x + off.x, y: p.y + off.y, z: p.z + off.z }); if (i) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }); if (Ln.closed !== false) ctx.closePath(); ctx.stroke(); });
      ctx.setLineDash([]);
    });
    sh.filter(facing).forEach(f => poly(f.pts, 'rgba(255,255,255,0.05)', null));
    ctx.strokeStyle = 'rgba(38,37,31,0.55)'; ctx.lineWidth = 1.2;
    sh.forEach(f => {
      if (!f.side) { poly(f.pts, null, facing(f) ? 'rgba(38,37,31,0.55)' : null, 1.2); return; }
    });
    // silhouettes of curved sides
    const sides = sh.filter(f => f.side);
    for (let i = 0; i < sides.length; i++) {
      const a = sides[i], b = sides[(i + 1) % sides.length];
      if (facing(a) !== facing(b)) { const p0 = C.proj(a.pts[1]), p1 = C.proj(a.pts[2]); ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.strokeStyle = 'rgba(38,37,31,0.55)'; ctx.lineWidth = 1.2; ctx.stroke(); }
    }
    if (env.shape !== 'box') {
      sh.filter(f => !f.side && Math.abs(f.n.z) > 0.5).forEach(f => poly(f.pts, null, 'rgba(38,37,31,0.55)', 1.2));
    }
    // selection box
    const sel = (P.comps || []).find(c => c.uid === opt.sel);
    if (sel) {
      const a = { x: sel.x, y: sel.y, z: sel.z }, b = { x: sel.x + sel.w, y: sel.y + sel.d, z: sel.z + sel.h };
      const E = [[0, 0, 0, 1, 0, 0], [0, 1, 0, 1, 1, 0], [0, 0, 1, 1, 0, 1], [0, 1, 1, 1, 1, 1], [0, 0, 0, 0, 1, 0], [1, 0, 0, 1, 1, 0], [0, 0, 1, 0, 1, 1], [1, 0, 1, 1, 1, 1], [0, 0, 0, 0, 0, 1], [1, 0, 0, 1, 0, 1], [0, 1, 0, 0, 1, 1], [1, 1, 0, 1, 1, 1]];
      ctx.strokeStyle = '#ff6b35'; ctx.lineWidth = 1.6; ctx.setLineDash([5, 3]);
      E.forEach(([x0, y0, z0, x1, y1, z1]) => { const p0 = C.proj({ x: x0 ? b.x : a.x, y: y0 ? b.y : a.y, z: z0 ? b.z : a.z }), p1 = C.proj({ x: x1 ? b.x : a.x, y: y1 ? b.y : a.y, z: z1 ? b.z : a.z }); ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke(); });
      ctx.setLineDash([]);
    }
    // misplaced parts: a red frame around each, so the designer sees at once which part the note is about
    if (opt.sevMap && !opt.noFloor) (P.comps || []).forEach(c => {
      if (opt.sevMap[c.uid] !== 3) return;
      const g = 1.6, a = { x: c.x - g, y: c.y - g, z: c.z - g }, b = { x: c.x + c.w + g, y: c.y + c.d + g, z: c.z + c.h + g };
      const E2 = [[0, 0, 0, 1, 0, 0], [0, 1, 0, 1, 1, 0], [0, 0, 1, 1, 0, 1], [0, 1, 1, 1, 1, 1], [0, 0, 0, 0, 1, 0], [1, 0, 0, 1, 1, 0], [0, 0, 1, 0, 1, 1], [1, 0, 1, 1, 1, 1], [0, 0, 0, 0, 0, 1], [1, 0, 0, 1, 0, 1], [0, 1, 0, 0, 1, 1], [1, 1, 0, 1, 1, 1]];
      ctx.save(); ctx.strokeStyle = '#d7263d'; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.shadowColor = 'rgba(215,38,61,.35)'; ctx.shadowBlur = 6;
      E2.forEach(([x0, y0, z0, x1, y1, z1]) => { const p0 = C.proj({ x: x0 ? b.x : a.x, y: y0 ? b.y : a.y, z: z0 ? b.z : a.z }), p1 = C.proj({ x: x1 ? b.x : a.x, y: y1 ? b.y : a.y, z: z1 ? b.z : a.z }); ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke(); });
      ctx.restore();
    });
    // axis gizmo
    if (opt.gizmo !== false) {
      const o = { x: 0, y: 0, z: 0 }, gx = 38, gy = h - 38, s0 = C.proj(o);
      [['x', '#d7263d'], ['y', '#2f9e6b'], ['z', '#2a5bd7']].forEach(([a, col]) => {
        const p = { x: 0, y: 0, z: 0 }; p[a] = 10; const s1 = C.proj(p); let dx = s1[0] - s0[0], dy = s1[1] - s0[1]; const L = Math.hypot(dx, dy) || 1; dx = dx / L * 20; dy = dy / L * 20;
        ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + dx, gy + dy); ctx.stroke();
        ctx.fillStyle = col; ctx.font = '600 10px sans-serif'; ctx.fillText(a.toUpperCase(), gx + dx * 1.25 - 3, gy + dy * 1.25 + 3);
      });
    }
    ctx.restore();
    return { C, vis };
  }

  // Which part is under a screen point (uses the faces from the last draw)
  function pick3D(vis, x, y) {
    for (let i = vis.length - 1; i >= 0; i--) {
      const sp = vis[i].sp; let inside = false;
      for (let a = 0, b = sp.length - 1; a < sp.length; b = a++) { const xi = sp[a][0], yi = sp[a][1], xj = sp[b][0], yj = sp[b][1]; if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside; }
      if (inside) return vis[i].uid;
    }
    return null;
  }

  /* ── thumbnails (small SVG, fixed angle, orthographic) ── */
  const thumbCache = {};
  function thumbSVG(catId, size = 40) {
    const key = catId + ':' + size;
    if (thumbCache[key]) return thumbCache[key];
    const c = CAT.BY_ID[catId];
    const comp = { uid: 't', catId, w: c.w, d: c.d, h: c.h, x: 0, y: 0, z: 0, out: 'z', perm: { x: 'w', y: 'd', z: 'h' } };
    return (thumbCache[key] = thumbFromComp(comp, size));
  }
  function thumbFromComp(comp, size) {
    const faces = [];
    worldPrims(comp, false).forEach(p => facesOf(p, faces));
    const yaw = -0.7, pitch = 0.55, cyw = Math.cos(yaw), syw = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const P2 = p => { const x = p.x * cyw - p.y * syw, y = p.x * syw + p.y * cyw; return [x, -(p.z * cp - y * sp), y * cp - p.z * sp]; };
    const view = { x: Math.sin(yaw) * -cp, y: -Math.cos(yaw) * cp, z: sp };
    const L = { x: -0.3, y: -0.5, z: 0.8 };
    const items = [];
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    faces.forEach(f => {
      if (f.n.x * view.x + f.n.y * view.y + f.n.z * view.z <= 0.001) return;
      const pts = f.pts.map(P2);
      pts.forEach(([x, y]) => { minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y); });
      const lam = Math.max(0, (f.n.x * L.x + f.n.y * L.y + f.n.z * L.z) / Math.hypot(L.x, L.y, L.z));
      items.push({ pts, z: pts.reduce((s, q) => s + q[2], 0) / pts.length, col: shade(f.c, 0.5 + 0.6 * lam) });
    });
    items.sort((a, b) => b.z - a.z);
    const sc = (size - 4) / Math.max(maxX - minX, maxY - minY, 1);
    const ox = (size - (maxX - minX) * sc) / 2 - minX * sc, oy = (size - (maxY - minY) * sc) / 2 - minY * sc;
    const body = items.map(it => `<polygon points="${it.pts.map(([x, y]) => (ox + x * sc).toFixed(1) + ',' + (oy + y * sc).toFixed(1)).join(' ')}" fill="${it.col}" stroke="${it.col}" stroke-width=".4"/>`).join('');
    return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" aria-hidden="true">${body}</svg>`;
  }

  // thumbnail for any part object (custom shapes)
  function thumbComp(comp, size = 40) {
    const key = 'c:' + (comp.m || '') + ':' + comp.w + ':' + comp.d + ':' + comp.h + ':' + size;
    if (thumbCache[key]) return thumbCache[key];
    const c = Object.assign({}, comp, { uid: 't', x: 0, y: 0, z: 0, out: 'z', perm: { x: 'w', y: 'd', z: 'h' }, base: comp.base || { w: comp.w, d: comp.d, h: comp.h } });
    const html = thumbFromComp(c, size);
    return (thumbCache[key] = html);
  }
  const slowMesh = n => n > 60000 && (GPU.failed || !(typeof WebGL2RenderingContext !== 'undefined'));
  g.TOCHEN_R3D = { hwGL, partsGL, slowMesh, PALETTE, xfPt, meshPrim, meshRel, thumbComp, worldPrims, primBounds, facesOf, shellFaces, camera, draw3D, pick3D, thumbSVG, shade };
})(typeof window !== 'undefined' ? window : globalThis);
