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
    if (g.TOCHEN_FORCE_GL) return true;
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
  /* ── the product's real edges, like a CAD drawing: worked out once per mesh from its own triangles ──
     An edge is drawn where the two faces that share it meet at a clear angle (or where only one face has it - an open
     rim). Flat faces split into triangles, and the facets of a round surface, meet at small angles and are not drawn.
     Done once in the background; until then the picture uses the per-pixel lines. */
  // while the view turns without a graphics card: dense parts are painted here from their whole, unchanged triangles into a
  // small picture with a depth test (each pixel the nearest surface, lit by its facing) - fast for any number of triangles
  function rasterParts(ps, C, ctx, opt) {
    const cv = ctx.canvas, tr = ctx.getTransform(), sc = Math.min(1, Math.sqrt(4.5e5 / (cv.width * cv.height))), W2 = Math.max(2, Math.round(cv.width * sc)), H2 = Math.max(2, Math.round(cv.height * sc));
    const Z = new Float32Array(W2 * H2).fill(Infinity), img = new ImageData(W2, H2), O = img.data;
    const PX = C.pos.x, PY = C.pos.y, PZ = C.pos.z, fx = C.f.x, fy = C.f.y, fz = C.f.z, rx = C.r.x, ry = C.r.y, rz = C.r.z, ux = C.u.x, uy = C.u.y, uz = C.u.z, foc = C.foc;
    const SX = tr.a * sc, SY = tr.d * sc, OX = tr.e * sc, OY = tr.f * sc, L = C.L;
    const V = new Float32Array(9), W = new Float32Array(9);
    ps.forEach(p => {
      const T = p.tris, o = p.off, base = rgb(p.c), S = p.split, c2 = S ? rgb(S.c2) : null, hot = opt.sevMap && opt.sevMap[p.uid] === 3, sel = p.uid === opt.sel || (opt.hl || []).includes(p.uid);
      let co = 1, si = 0, u = null, v = null; if (p.xf) { [u, v] = PLANE[p.xf.ax]; co = Math.cos(p.xf.a); si = Math.sin(p.xf.a); }
      for (let q = 0; q < T.length; q += 9) {
        for (let k = 0; k < 3; k++) {
          let x = T[q + k * 3] + o.x, y = T[q + k * 3 + 1] + o.y, z = T[q + k * 3 + 2] + o.z;
          if (p.xf) { const P0 = { x, y, z }, a0 = P0[u] - p.xf.c[u], b0 = P0[v] - p.xf.c[v]; P0[u] = p.xf.c[u] + a0 * co - b0 * si; P0[v] = p.xf.c[v] + a0 * si + b0 * co; x = P0.x; y = P0.y; z = P0.z; }
          W[k * 3] = x; W[k * 3 + 1] = y; W[k * 3 + 2] = z;
          const vx = x - PX, vy = y - PY, vz = z - PZ, zc = vx * fx + vy * fy + vz * fz, zz = zc > 1 ? zc : 1;
          V[k * 3] = (C.w2 + foc * (vx * rx + vy * ry + vz * rz) / zz) * SX + OX; V[k * 3 + 1] = (C.h2 - foc * (vx * ux + vy * uy + vz * uz) / zz) * SY + OY; V[k * 3 + 2] = zc;
        }
        if (V[2] < 2 || V[5] < 2 || V[8] < 2) continue;
        const x0 = V[0], y0 = V[1], x1 = V[3], y1 = V[4], x2 = V[6], y2 = V[7];
        const area = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0); if (Math.abs(area) < 1e-9) continue;
        // the light on this face (either side, as seen)
        const e1x = W[3] - W[0], e1y = W[4] - W[1], e1z = W[5] - W[2], e2x = W[6] - W[0], e2y = W[7] - W[1], e2z = W[8] - W[2];
        let nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x; const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
        if (nx * (PX - W[0]) + ny * (PY - W[1]) + nz * (PZ - W[2]) < 0) { nx = -nx; ny = -ny; nz = -nz; }
        const lam = Math.max(0, nx * L.x + ny * L.y + nz * L.z), k = 0.45 + 0.62 * lam;
        const col = S && (W[S.ax === 'x' ? 0 : S.ax === 'y' ? 1 : 2] + W[S.ax === 'x' ? 3 : S.ax === 'y' ? 4 : 5] + W[S.ax === 'x' ? 6 : S.ax === 'y' ? 7 : 8]) / 3 > o[S.ax] + S.at ? c2 : base;
        let R = col[0] * k, G = col[1] * k, B = col[2] * k;
        if (hot) { R = R * 0.82 + 215 * 0.18; G = G * 0.82 + 38 * 0.18; B = B * 0.82 + 61 * 0.18; } else if (sel) { R = R * 0.84 + 255 * 0.16; G = G * 0.84 + 107 * 0.16; B = B * 0.84 + 53 * 0.16; }
        R = R > 255 ? 255 : R | 0; G = G > 255 ? 255 : G | 0; B = B > 255 ? 255 : B | 0;
        const minX = Math.max(0, Math.floor(Math.min(x0, x1, x2))), maxX = Math.min(W2 - 1, Math.ceil(Math.max(x0, x1, x2))), minY = Math.max(0, Math.floor(Math.min(y0, y1, y2))), maxY = Math.min(H2 - 1, Math.ceil(Math.max(y0, y1, y2)));
        if (minX > maxX || minY > maxY) continue;
        const z0 = V[2], z1 = V[5], z2 = V[8], ia = 1 / area, ax = (y1 - y2) * ia, ay = (x2 - x1) * ia, ac = (x1 * y2 - x2 * y1) * ia, bx = (y2 - y0) * ia, by = (x0 - x2) * ia, bc = (x2 * y0 - x0 * y2) * ia;
        if (maxX === minX && maxY === minY) { const kk = minY * W2 + minX, zz = (z0 + z1 + z2) / 3; if (zz < Z[kk]) { Z[kk] = zz; const i = kk * 4; O[i] = R; O[i + 1] = G; O[i + 2] = B; O[i + 3] = 255; } continue; }
        for (let y = minY; y <= maxY; y++) {
          const Yc = y + 0.5; let X = minX + 0.5, w0 = ax * X + ay * Yc + ac, w1 = bx * X + by * Yc + bc, kk = y * W2 + minX;
          for (let x = minX; x <= maxX; x++, kk++, w0 += ax, w1 += bx) {
            const w2 = 1 - w0 - w1; if (w0 < -0.02 || w1 < -0.02 || w2 < -0.02) continue;
            const zz = w0 * z0 + w1 * z1 + w2 * z2; if (zz < Z[kk]) { Z[kk] = zz; const i = kk * 4; O[i] = R; O[i + 1] = G; O[i + 2] = B; O[i + 3] = 255; }
          }
        }
      }
    });
    const c = document.createElement('canvas'); c.width = W2; c.height = H2; c.getContext('2d').putImageData(img, 0, 0); return c;
  }
  const LITEP = new WeakMap();
  function litePart(t) {
    let l = LITEP.get(t); if (l) return l;
    const S = g.TOCHEN_STL; l = S && S.decimate ? Float32Array.from(S.decimate(t, 70, 6000)) : t;
    if (l !== t) { // the light copy keeps every face turned outward (from the part's middle), so none of it is skipped as a back face
      let cx = 0, cy = 0, cz = 0; const n = l.length / 3; for (let i = 0; i < l.length; i += 3) { cx += l[i]; cy += l[i + 1]; cz += l[i + 2]; } cx /= n; cy /= n; cz /= n;
      for (let q = 0; q < l.length; q += 9) {
        const ux = l[q + 3] - l[q], uy = l[q + 4] - l[q + 1], uz = l[q + 5] - l[q + 2], vx = l[q + 6] - l[q], vy = l[q + 7] - l[q + 1], vz = l[q + 8] - l[q + 2];
        const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, mx = (l[q] + l[q + 3] + l[q + 6]) / 3 - cx, my = (l[q + 1] + l[q + 4] + l[q + 7]) / 3 - cy, mz = (l[q + 2] + l[q + 5] + l[q + 8]) / 3 - cz;
        if (nx * mx + ny * my + nz * mz < 0) for (let k = 0; k < 3; k++) { const a = l[q + 3 + k]; l[q + 3 + k] = l[q + 6 + k]; l[q + 6 + k] = a; }
      }
    }
    LITEP.set(t, l); return l;
  }
  const FEAT = new WeakMap();
  function featEdges(T) {
    const nT = (T.length / 9) | 0; if (!nT) return new Float32Array(0);
    const F = T instanceof Float32Array ? T : new Float32Array(T), U = new Uint32Array(F.buffer, F.byteOffset, F.length);
    // shared corners: the same three numbers, bit for bit
    let cap = 1; while (cap < nT * 3 * 1.6) cap <<= 1; const mask = cap - 1, vt = new Int32Array(cap).fill(-1), vid = new Int32Array(nT * 3); let nV = 0;
    for (let v = 0; v < nT * 3; v++) {
      const a = U[v * 3], b = U[v * 3 + 1], c = U[v * 3 + 2]; let h = (Math.imul(a, 73856093) ^ Math.imul(b, 19349663) ^ Math.imul(c, 83492791)) & mask;
      for (;;) { const s = vt[h]; if (s < 0) { vt[h] = v; vid[v] = nV++; break; } if (U[s * 3] === a && U[s * 3 + 1] === b && U[s * 3 + 2] === c) { vid[v] = vid[s]; break; } h = (h + 1) & mask; }
    }
    const N = new Float32Array(nT * 3);
    for (let t = 0, q = 0; t < nT; t++, q += 9) { const ux = F[q + 3] - F[q], uy = F[q + 4] - F[q + 1], uz = F[q + 5] - F[q + 2], wx = F[q + 6] - F[q], wy = F[q + 7] - F[q + 1], wz = F[q + 8] - F[q + 2]; const nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx, L = Math.hypot(nx, ny, nz); if (L > 1e-12) { N[t * 3] = nx / L; N[t * 3 + 1] = ny / L; N[t * 3 + 2] = nz / L; } }
    // the edge table (two whole numbers per key - lighter than one long one)
    let ec = 1; while (ec < nT * 1.5 * 1.4) ec <<= 1; const em = ec - 1, EA = new Int32Array(ec).fill(-1), EB = new Int32Array(ec), E1 = new Int32Array(ec), E2 = new Int32Array(ec).fill(-1), EC = new Uint8Array(ec), EV = new Int32Array(ec);
    for (let t = 0; t < nT; t++) for (let e = 0; e < 3; e++) {
      const va = vid[t * 3 + e], vb = vid[t * 3 + (e + 1) % 3]; if (va === vb) continue;
      const lo = va < vb ? va : vb, hi = va < vb ? vb : va; let h = (Math.imul(lo, 2654435761) ^ Math.imul(hi, 40503)) & em;
      for (;;) { if (EA[h] < 0) { EA[h] = lo; EB[h] = hi; E1[h] = t; EC[h] = 1; EV[h] = t * 3 + e; break; } if (EA[h] === lo && EB[h] === hi) { if (EC[h] < 3) EC[h]++; if (EC[h] === 2) E2[h] = t; break; } h = (h + 1) & em; }
    }
    const dotOf = h => { if (EC[h] !== 2) return -2; const a = E1[h] * 3, b = E2[h] * 3; if (!(N[a] || N[a + 1] || N[a + 2]) || !(N[b] || N[b + 1] || N[b + 2])) return 1; return N[a] * N[b] + N[a + 1] * N[b + 1] + N[a + 2] * N[b + 2]; };
    // an edge where the faces meet at more than ~37°. Only a mesh that is mostly bumps (a scan, a voxel model) gets a higher bar,
    // and never above ~53°, so the real corners of a shape (a dodecahedron's ~63°) always stay
    let nE = 0, nB = 0, nF = 0; for (let h = 0; h < ec; h++) { if (EA[h] < 0) continue; nE++; const d = dotOf(h); if (d === -2) nB++; if (d < 0.8) nF++; }
    // most edges open (the file's faces do not share their corners): the edges cannot be read from it - use the per-pixel lines
    if (nB > nE * 0.3) return null;
    const thr = nF > nE * 0.35 ? 0.6 : 0.8;
    // a rounded edge (a fillet): a band of narrow faces between two wide ones. Each step across it is small, so the band's two
    // borders - where a wide face meets the first narrow one - are drawn, the way CAD drawings show tangent edges
    let mn0 = Infinity, mx0 = -Infinity; for (let i = 0; i < F.length; i += 3) { mn0 = Math.min(mn0, F[i], F[i + 1], F[i + 2]); mx0 = Math.max(mx0, F[i], F[i + 1], F[i + 2]); }
    const narrowT = Math.min(4, Math.max(0.6, (mx0 - mn0) * 0.02));
    const hOf = (t, lo, hi) => { // the triangle's height over the edge (lo, hi): how wide it is across it
      const q = t * 9; let a = -1, b = -1, c = -1; for (let k = 0; k < 3; k++) { const v = vid[t * 3 + k]; if (v === lo && a < 0) a = q + k * 3; else if (v === hi && b < 0) b = q + k * 3; else c = q + k * 3; }
      if (a < 0 || b < 0 || c < 0) return 0; const ex = F[b] - F[a], ey = F[b + 1] - F[a + 1], ez = F[b + 2] - F[a + 2], cx = F[c] - F[a], cy = F[c + 1] - F[a + 1], cz = F[c + 2] - F[a + 2];
      return Math.hypot(ey * cz - ez * cy, ez * cx - ex * cz, ex * cy - ey * cx) / (Math.hypot(ex, ey, ez) || 1); };
    const band = h => { const d = dotOf(h); if (d >= 0.9976 || d < thr) return false; const h1 = hOf(E1[h], EA[h], EB[h]), h2 = hOf(E2[h], EA[h], EB[h]), lo = Math.min(h1, h2), hi = Math.max(h1, h2); return lo > 0 && lo < narrowT && hi > lo * 3; };
    const out = []; for (let h = 0; h < ec; h++) { if (EA[h] < 0 || (dotOf(h) >= thr && !band(h))) continue; const v = EV[h], t = (v / 3) | 0, e = v % 3, q = t * 9; const a = q + e * 3, b = q + ((e + 1) % 3) * 3; out.push(F[a], F[a + 1], F[a + 2], F[b], F[b + 1], F[b + 2]); }
    return new Float32Array(out);
  }
  function featFor(T) {
    if (!T || !T.length) return null; const got = FEAT.get(T); if (got && got.e && got.e.length) return got.e; if (got) return null;
    const job = { e: null }; FEAT.set(T, job);
    setTimeout(() => { try { job.e = featEdges(T) || new Float32Array(0); } catch (err) { job.e = new Float32Array(0); console.warn('edges:', err.message); } if (g.TOCHEN_R3D && g.TOCHEN_R3D.redraw) g.TOCHEN_R3D.redraw(); }, 30);
    return null;
  }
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
        layout(location = 0) out vec4 o0; layout(location = 1) out vec4 o1; layout(location = 2) out vec4 o2; uniform float PL;
        void main() { vec3 n = normalize(cross(dFdx(wp), dFdy(wp))); if (dot(n, P - wp) < 0.0) n = -n;
          o0 = vec4(n * 0.5 + 0.5, 1.0);
          float pc = clamp(dot(n, wp) / PL * 0.5 + 0.5, 0.0, 1.0) * 16777215.0; float pa = floor(pc / 65536.0), pb = floor((pc - pa * 65536.0) / 256.0), pe = floor(pc - pa * 65536.0 - pb * 256.0); o2 = vec4(pa, pb, pe, 255.0) / 255.0;
          float d = clamp((zc - Zr.x) / (Zr.y - Zr.x), 0.0, 1.0) * 16777215.0; float a = floor(d / 65536.0), b = floor((d - a * 65536.0) / 256.0), e = floor(d - a * 65536.0 - b * 256.0);
          o1 = vec4(a, b, e, 255.0) / 255.0; }`, ['p']);
      const p2 = prog(`#version 300 es
        in vec2 q; void main() { gl_Position = vec4(q, 0.0, 1.0); }`, `#version 300 es
        precision highp float; uniform sampler2D tN, tD, tP; uniform vec2 px; uniform float lw, rr, zj, span, PL, FE; out vec4 o;
        float pln(vec2 c) { vec4 v = texture(tP, c) * 255.0; return ((v.r * 65536.0 + v.g * 256.0 + v.b) / 16777215.0 * 2.0 - 1.0) * PL; }
        bool cov(vec2 c) { return texture(tN, c).a > 0.5; }
        float dep(vec2 c) { vec4 v = texture(tD, c) * 255.0; return (v.r * 65536.0 + v.g * 256.0 + v.b) * span; }
        vec3 nrm(vec2 c) { return normalize(texture(tN, c).rgb * 2.0 - 1.0); }
        void main() {
          vec2 uv = gl_FragCoord.xy * px;
          if (cov(uv)) {
            vec4 tint = vec4(vec3(251.0, 250.0, 246.0) / 255.0, 1.0) * 0.45; float line = 0.0;
            vec3 n0 = nrm(uv); float z0 = dep(uv);
            for (int i = 0; i < 8; i++) {
              float an = float(i) * 0.7853982; vec2 d = vec2(cos(an), sin(an)) * lw * px;
              if (!cov(uv + d)) { line = 1.0; break; }
              if (FE < 0.5) { float nd = dot(n0, nrm(uv + d)); if (nd < 0.8) { line = max(line, 1.0); }
              else if (nd > 0.999 && abs(pln(uv + d) - pln(uv)) > 0.25) { line = max(line, 1.0); } }
              if (cov(uv - d)) { float a = dep(uv + d) - z0, b = z0 - dep(uv - d); if (abs(a - b) > zj && abs(a) > (FE > 0.5 ? zj * 2.5 : zj) && a > 0.0) line = max(line, 0.9); }
            }
            vec4 lc = vec4(38.0 / 255.0, 37.0 / 255.0, 31.0 / 255.0, 1.0) * (0.95 * line);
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
      // the real edges: each a thin screen-space strip, hidden where the surface in front covers it, soft at its sides
      const p3 = prog(`#version 300 es
        in vec2 cr; in vec3 a; in vec3 b; uniform vec3 P, F, R, U; uniform vec4 K; uniform vec2 VP; uniform float S, hw;
        out float dd; out float iz;
        vec3 scr(vec3 p) { vec3 v = p - P; float z = max(dot(v, F), 0.5); return vec3((K.y + K.x * dot(v, R) / z) * S, (K.w - K.x * dot(v, U) / z) * S, z); }
        void main() { vec3 A = scr(a), B = scr(b); vec2 dv = B.xy - A.xy; float L = length(dv); vec2 dir = L > 1e-4 ? dv / L : vec2(1.0, 0.0), nr = vec2(-dir.y, dir.x);
          float w = hw + 1.0; vec2 s = mix(A.xy, B.xy, cr.x) + nr * cr.y * w + dir * (cr.x * 2.0 - 1.0) * w * 0.5;
          dd = cr.y * w; iz = mix(1.0 / A.z, 1.0 / B.z, cr.x);
          if (dot(a - P, F) < 0.6 || dot(b - P, F) < 0.6) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
          gl_Position = vec4(s.x / VP.x * 2.0 - 1.0, 1.0 - s.y / VP.y * 2.0, 0.0, 1.0); }`, `#version 300 es
        precision highp float; in float dd; in float iz; uniform sampler2D tN, tD; uniform float hw, span; uniform vec2 Zr; out vec4 o;
        float dep(ivec2 c) { vec4 v = texelFetch(tD, c, 0) * 255.0; return Zr.x + (v.r * 65536.0 + v.g * 256.0 + v.b) * span; }
        void main() { float zl = 1.0 / iz; ivec2 c = ivec2(gl_FragCoord.xy); float tol = 0.2 + zl * 0.0015; bool seen = texelFetch(tN, c, 0).a < 0.5 || zl <= dep(c) + tol; int n = 0;
          for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { ivec2 q = c + ivec2(i, j); if (texelFetch(tN, q, 0).a < 0.5 || zl <= dep(q) + tol) n++; }
          if (!seen && n < 4) discard;
          float al = clamp(hw + 0.5 - abs(dd), 0.0, 1.0) * 0.92; if (al <= 0.0) discard; o = vec4(vec3(36.0, 35.0, 30.0) / 255.0 * al, al); }`, ['cr', 'a', 'b']);
      const p4 = prog(`#version 300 es
        in vec2 q; out vec2 uv; void main() { uv = q * 0.5 + 0.5; gl_Position = vec4(q, 0.0, 1.0); }`, `#version 300 es
        precision highp float; in vec2 uv; uniform sampler2D tC; out vec4 o; void main() { o = texture(tC, uv); }`, ['q']);
      const corner = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, corner); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, -1, 0, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
      const U3 = {}, U4 = {}; ['P', 'F', 'R', 'U', 'K', 'VP', 'S', 'hw', 'tN', 'tD', 'span', 'Zr'].forEach(n => { U3[n] = gl.getUniformLocation(p3, n); }); U4.tC = gl.getUniformLocation(p4, 'tC');
      Object.assign(PR, { p3, p4, U3, U4, corner, ebuf: new WeakMap() });
      const quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
      const U1 = {}, U2 = {}; ['P', 'F', 'R', 'U', 'K', 'Zr', 'PL'].forEach(n => { U1[n] = gl.getUniformLocation(p1, n); }); ['tN', 'tD', 'tP', 'px', 'lw', 'rr', 'zj', 'span', 'PL', 'FE'].forEach(n => { U2[n] = gl.getUniformLocation(p2, n); });
      Object.assign(PR, { gl, cv, p1, p2, U1, U2, quad });
      cv.addEventListener('webglcontextlost', () => { PR.failed = true; });
      return PR;
    } catch (e) { PR.failed = true; console.warn('product GL off:', e.message); return null; }
  }
  function drawProductGL(T, C, w, h, W, H, dpr, still) {
    const G = prodGL(); if (!G) return null; const gl = G.gl;
    try {
      // still: drawn at twice the size and scaled down (smooth lines, no stair steps); while turning: at screen size
      const mxT = gl.getParameter(gl.MAX_TEXTURE_SIZE), S = still && W * H * 4 <= 12e6 && W * 2 <= mxT && H * 2 <= mxT ? 2 : 1, SW = W * S, SH = H * S;
      if (G.cv.width !== W || G.cv.height !== H) { G.cv.width = W; G.cv.height = H; }
      if (G.W !== SW || G.H !== SH) {
        if (G.fb) { gl.deleteFramebuffer(G.fb); G.tx.forEach(t => gl.deleteTexture(t)); gl.deleteRenderbuffer(G.rb); gl.deleteFramebuffer(G.fb2); gl.deleteTexture(G.tc); }
        const mk = (filt) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, SW, SH); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filt); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filt); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
        const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
        G.tx = [0, 1, 2].map(a => { const t = mk(gl.NEAREST); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + a, gl.TEXTURE_2D, t, 0); return t; });
        const rb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, SW, SH); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb);
        gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1, gl.COLOR_ATTACHMENT2]);
        if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('fb');
        const fb2 = gl.createFramebuffer(), tc = mk(gl.LINEAR); gl.bindFramebuffer(gl.FRAMEBUFFER, fb2); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tc, 0);
        if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('fb2');
        Object.assign(G, { fb, rb, fb2, tc, W: SW, H: SH });
      }
      let B = G.buf.get(T);
      if (!B) {
        const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, T instanceof Float32Array ? T : new Float32Array(T), gl.STATIC_DRAW);
        const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
        for (let q = 0; q < T.length; q += 3) for (let a = 0; a < 3; a++) { const v = T[q + a]; if (v < mn[a]) mn[a] = v; if (v > mx[a]) mx[a] = v; }
        B = { vb, mn, mx }; G.buf.set(T, B);
      }
      const FEd = featFor(T);
      let EB = FEd && FEd.length ? G.ebuf.get(FEd) : null;
      if (FEd && FEd.length && !EB) { const eb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, eb); gl.bufferData(gl.ARRAY_BUFFER, FEd, gl.STATIC_DRAW); EB = { eb, n: FEd.length / 6 }; G.ebuf.set(FEd, EB); }
      let zn = Infinity, zf = -Infinity;
      for (let a = 0; a < 8; a++) { const x = (a & 1 ? B.mx : B.mn)[0], y = (a & 2 ? B.mx : B.mn)[1], z = (a & 4 ? B.mx : B.mn)[2]; const d = (x - C.pos.x) * C.f.x + (y - C.pos.y) * C.f.y + (z - C.pos.z) * C.f.z; zn = Math.min(zn, d); zf = Math.max(zf, d); }
      zn = Math.max(0.5, zn - 1); zf = Math.max(zn + 1, zf + 1);
      // pass 1: the seen surface
      gl.bindFramebuffer(gl.FRAMEBUFFER, G.fb); gl.viewport(0, 0, SW, SH);
      gl.clearBufferfv(gl.COLOR, 0, [0, 0, 0, 0]); gl.clearBufferfv(gl.COLOR, 1, [0, 0, 0, 0]); gl.clearBufferfv(gl.COLOR, 2, [0, 0, 0, 0]); gl.clearBufferfi(gl.DEPTH_STENCIL, 0, 1, 0);
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LESS); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.useProgram(G.p1);
      const PLv = Math.hypot(B.mx[0], B.mx[1], B.mx[2]) + 1; gl.uniform1f(G.U1.PL, PLv);
      const U = G.U1; gl.uniform3f(U.P, C.pos.x, C.pos.y, C.pos.z); gl.uniform3f(U.F, C.f.x, C.f.y, C.f.z); gl.uniform3f(U.R, C.r.x, C.r.y, C.r.z); gl.uniform3f(U.U, C.u.x, C.u.y, C.u.z);
      gl.uniform4f(U.K, C.foc, w / 2, 0, h / 2); gl.uniform2f(U.Zr, zn, zf);
      gl.bindBuffer(gl.ARRAY_BUFFER, B.vb); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(0, 0);
      gl.drawArrays(gl.TRIANGLES, 0, T.length / 3);
      // pass 2: tint, outline and contour lines into the big picture
      gl.bindFramebuffer(gl.FRAMEBUFFER, G.fb2); gl.viewport(0, 0, SW, SH); gl.disable(gl.DEPTH_TEST);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.useProgram(G.p2);
      let sc = null;
      { // only the part of the screen where the product (and its contour) is
        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        for (let a = 0; a < 8; a++) { const q = C.proj({ x: (a & 1 ? B.mx : B.mn)[0], y: (a & 2 ? B.mx : B.mn)[1], z: (a & 4 ? B.mx : B.mn)[2] }); x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
        const k = SW / w, m = 12 * k; const sx = Math.max(0, Math.floor(x0 * k - m)), sy = Math.max(0, Math.floor(SH - y1 * k - m)), sw = Math.min(SW, Math.ceil(x1 * k + m)) - sx, sh = Math.min(SH, Math.ceil(SH - y0 * k + m)) - sy;
        if (sw > 0 && sh > 0) { gl.enable(gl.SCISSOR_TEST); gl.scissor(sx, sy, sw, sh); sc = [sx, sy, sw, sh]; }
      }
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, G.tx[0]); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, G.tx[1]); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, G.tx[2]);
      const V = G.U2; gl.uniform1i(V.tN, 0); gl.uniform1i(V.tD, 1); gl.uniform1i(V.tP, 2); gl.uniform1f(V.PL, PLv); gl.uniform2f(V.px, 1 / SW, 1 / SH);
      gl.uniform1f(V.FE, EB ? 1 : 0);
      gl.uniform1f(V.lw, Math.max(1.2, dpr * 1.15) * S); gl.uniform1f(V.rr, Math.min(16, 2.4 * dpr * S)); gl.uniform1f(V.span, (zf - zn) / 16777215);
      gl.uniform1f(V.zj, Math.max(1, (zf - zn) * 0.04));
      gl.bindBuffer(gl.ARRAY_BUFFER, G.quad); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      // pass 3: the real edges, over it
      if (EB) {
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(G.p3);
        const Q = G.U3; gl.uniform3f(Q.P, C.pos.x, C.pos.y, C.pos.z); gl.uniform3f(Q.F, C.f.x, C.f.y, C.f.z); gl.uniform3f(Q.R, C.r.x, C.r.y, C.r.z); gl.uniform3f(Q.U, C.u.x, C.u.y, C.u.z);
        gl.uniform4f(Q.K, C.foc, w / 2, 0, h / 2); gl.uniform2f(Q.VP, SW, SH); gl.uniform1f(Q.S, SW / w); gl.uniform1f(Q.hw, 0.72 * dpr * S); gl.uniform1i(Q.tN, 0); gl.uniform1i(Q.tD, 1); gl.uniform1f(Q.span, (zf - zn) / 16777215); gl.uniform2f(Q.Zr, zn, zf);
        gl.bindBuffer(gl.ARRAY_BUFFER, G.corner); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, EB.eb); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribDivisor(1, 1);
        gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 3, gl.FLOAT, false, 24, 12); gl.vertexAttribDivisor(2, 1);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, EB.n);
        gl.vertexAttribDivisor(1, 0); gl.vertexAttribDivisor(2, 0); gl.disableVertexAttribArray(1); gl.disableVertexAttribArray(2); gl.disable(gl.BLEND);
      }
      gl.disable(gl.SCISSOR_TEST);
      // pass 4: down to the screen (each screen pixel the average of its 2×2 - smooth edges)
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(G.p4); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, G.tc); gl.uniform1i(G.U4.tC, 3);
      gl.bindBuffer(gl.ARRAY_BUFFER, G.quad); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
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
    const stlKey = stlT ? [JSON.stringify(cam), w, h, ctx.canvas.width, stlT.length, stlT[0], stlT[stlT.length - 1], opt.moving ? 1 : 0, opt.fast ? 1 : 0, opt.spin ? 1 : 0, FEAT.get(opt.stlFull || stlT) && FEAT.get(opt.stlFull || stlT).e ? 1 : 0].join('|') : null;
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
    // without the graphics card each triangle is painted one by one: while the view turns (the showcase spin, a drag), a part
    // with a dense file is painted from a light copy of it; when the view rests, from its full file
    const liteParts = !useGL && !!(opt.spin || opt.moving);   // only the main view, and only while it turns - never a thumbnail or a still picture
    // while turning, every part goes into the one depth-tested picture (so what is in front always covers what is behind)
    const rasterPs = [];
    if (liteParts) (opt.prims || []).forEach(p => {
      if (p.t === 'm' && p.tris) { rasterPs.push(p); return; }
      const fs = []; facesOf(p, fs);
      fs.forEach(fc => { const n = fc.pts.length; if (n < 3) return; const t = new Float32Array((n - 2) * 9); for (let i = 1; i < n - 1; i++) [fc.pts[0], fc.pts[i], fc.pts[i + 1]].forEach((q, k) => { t[(i - 1) * 9 + k * 3] = q.x; t[(i - 1) * 9 + k * 3 + 1] = q.y; t[(i - 1) * 9 + k * 3 + 2] = q.z; }); rasterPs.push({ t: 'm', tris: t, off: { x: 0, y: 0, z: 0 }, c: fc.c, uid: fc.uid || p.uid }); });
    });
    (opt.prims || []).forEach(p => { if (useGL && p.t === 'm') return; if (liteParts) return; facesOf(p, faces0); });
    if (rasterPs.length) { const img = rasterParts(rasterPs, C, ctx, opt); if (img) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = true; ctx.drawImage(img, 0, 0, ctx.canvas.width, ctx.canvas.height); ctx.restore(); } }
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
      const glc = !opt.noGL ? drawProductGL(opt.stlFull || opt.stlEdge || stlT, C, w, h, ctx.canvas.width, ctx.canvas.height, ctx.getTransform().a, !opt.moving && !opt.fast && !(performance.now() - (STLC.tg || 0) < 120)) : null; STLC.tg = performance.now(); if (glc) { clearTimeout(STLC.gt); STLC.gt = setTimeout(() => { if (performance.now() - STLC.tg >= 170 && g.TOCHEN_R3D.redraw) g.TOCHEN_R3D.redraw(); }, 190); }
      if (glc) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(glc, 0, 0); ctx.restore(); STLC.front = null; STLC.key = null; }
      else {
      const fc = document.createElement('canvas'); fc.width = ctx.canvas.width; fc.height = ctx.canvas.height; const fx = fc.getContext('2d'); fx.setTransform(ctx.getTransform());
      // The product is drawn from a silhouette computed here, pixel by pixel (a software depth buffer), not from the
      // browser's triangle fill: on graphics-card rendering, thousands of thin triangles leave hairline gaps that show as streaks.
      const now = performance.now(); let moving = !opt.still && !opt.spin && (!!opt.fast || now - (STLC.t || 0) < 140); STLC.t = now;
      if (moving && STLC.mask && !opt.fast) { STLC.full = false; clearTimeout(STLC.timer); const key = stlKey; STLC.timer = setTimeout(() => { if (STLC.key === key && !STLC.full) { STLC.key = null; STLC.t = 0; if (g.TOCHEN_R3D.redraw) g.TOCHEN_R3D.redraw(); } }, 160); }
      const mk = drawOutline(fx, moving);   // fine edges (skipped while moving) + the silhouette mask
      if (!moving) { try { ringVector(fx, mk, 2.4, true); } catch (e) { moving = true; } }
      if (moving) { // even light tint
        const tc = document.createElement('canvas'); tc.width = fc.width; tc.height = fc.height; const tx = tc.getContext('2d');
        tx.imageSmoothingEnabled = true; tx.drawImage(mk, 0, 0, tc.width, tc.height); tx.globalCompositeOperation = 'source-in'; tx.fillStyle = '#fbfaf6'; tx.fillRect(0, 0, tc.width, tc.height);
        fx.save(); fx.setTransform(1, 0, 0, 1, 0, 0); fx.globalCompositeOperation = 'destination-over'; fx.globalAlpha = 0.45; fx.drawImage(tc, 0, 0); fx.restore();
      }
      if (moving) ringFromMask(fx, mk, 2.6);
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
      // turning in the showcase: the depth picture from the light copy of the model at a modest size (the edge lines stay sharp vector lines)
      const T = (opt.spin && (opt.stlSpin || opt.stlEdgeLite)) || (fast && opt.stlEdgeLite) || opt.stlEdge || stlT, cv = ctx.canvas, tr = ctx.getTransform();
      const sc = Math.min(1, Math.sqrt((fast ? 2.5e5 : opt.spin ? 4.5e5 : opt.moving ? 2.2e5 : opt.still ? 2.6e6 : 1.1e6) / (cv.width * cv.height))), W2 = Math.max(2, Math.round(cv.width * sc)), H2 = Math.max(2, Math.round(cv.height * sc));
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
      const zj = Math.max(1, (zmax - zmin) * 0.04), FEd = featFor(opt.stlFull || T);
      let FEpath = null, FEnear = null;
      if (FEd && FEd.length) {
        // the real edges as smooth canvas lines, each piece kept only where the depth picture says it is in front
        FEpath = new Path2D(); FEnear = new Uint8Array(W2 * H2);
        const inv = 1 / sc, prj = (x, y, z) => { const vx = x - PX, vy = y - PY, vz = z - PZ, zc = vx * fx + vy * fy + vz * fz, zz = zc > 1 ? zc : 1; return [(C.w2 + foc * (vx * rx + vy * ry + vz * rz) / zz) * SX + OX, (C.h2 - foc * (vx * ux2 + vy * uy2 + vz * uz2) / zz) * SY + OY, zc]; };
        const seen = (sx, sy, z) => { const x = sx | 0, y = sy | 0; if (x < 1 || y < 1 || x >= W2 - 1 || y >= H2 - 1) return true; const tol = opt.spin ? 0.4 + z * 0.0028 : 0.25 + z * 0.0018, k0 = y * W2 + x;
          if (ID[k0] < 0 || z <= Z[k0] + tol) return true; let n = 0;
          for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const k = (y + j) * W2 + x + i; if (ID[k] < 0 || z <= Z[k] + tol) n++; } return n >= 4; };
        const near = (sx, sy) => { const x = sx | 0, y = sy | 0; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const xx = x + i, yy = y + j; if (xx >= 0 && yy >= 0 && xx < W2 && yy < H2) FEnear[yy * W2 + xx] = 1; } };
        for (let q = 0; q < FEd.length; q += 6) {
          const A = prj(FEd[q], FEd[q + 1], FEd[q + 2]), Bq = prj(FEd[q + 3], FEd[q + 4], FEd[q + 5]); if (A[2] < 2 || Bq[2] < 2) continue;
          const n = Math.max(1, Math.min(400, Math.ceil(Math.hypot(Bq[0] - A[0], Bq[1] - A[1]) / 1.2))); let run = false;
          for (let i = 0; i <= n; i++) {
            const t = i / n, x = FEd[q] + (FEd[q + 3] - FEd[q]) * t, y = FEd[q + 1] + (FEd[q + 4] - FEd[q + 1]) * t, z = FEd[q + 2] + (FEd[q + 5] - FEd[q + 2]) * t, s = prj(x, y, z), v = seen(s[0], s[1], s[2]);
            if (v) { near(s[0], s[1]); if (run) FEpath.lineTo(s[0] * inv, s[1] * inv); else FEpath.moveTo(s[0] * inv, s[1] * inv); }
            run = v;
          }
        }
      }
      const out = new ImageData(W2, H2), O = out.data;
      let marked = 0; const mark = k => { const i = k * 4; O[i] = 38; O[i + 1] = 37; O[i + 2] = 31; O[i + 3] = 250; marked++; };
      for (let y = 1; y < H2 - 1; y++) for (let x = 1; x < W2 - 1; x++) {
        const k = y * W2 + x, t0 = ID[k];
        if (t0 < 0 && ID[k + 1] < 0 && ID[k + W2] < 0) continue;   // empty background: nothing to check
        for (let di = 0; di < 2; di++) { const d = di ? W2 : 1;
          const t1 = ID[k + d];
          if ((t0 < 0) !== (t1 < 0)) { if (!FEd) mark(t0 >= 0 ? k : k + d); break; }                         // the outline (the smooth contour covers it when the real edges are drawn)
          if (t0 < 0 || t0 === t1) continue;
          // sharp edges and depth steps are drawn two pixels wide, so after scaling to the screen they stay whole lines with no gaps
          const nd = FEd ? 1 : NRM[t0 * 3] * NRM[t1 * 3] + NRM[t0 * 3 + 1] * NRM[t1 * 3 + 1] + NRM[t0 * 3 + 2] * NRM[t1 * 3 + 2];
          if (nd < 0.8) { mark(k); mark(k + d); break; }   // a sharp edge (> ~37°)
          // a step between two parallel faces (a shallow recess or a raised rim): same direction, different height
          if (!FEd && nd > 0.9995) { const a0 = t0 * 9, a1 = t1 * 9, ds = NRM[t0 * 3] * (T[a1] - T[a0]) + NRM[t0 * 3 + 1] * (T[a1 + 1] - T[a0 + 1]) + NRM[t0 * 3 + 2] * (T[a1 + 2] - T[a0 + 2]); if (Math.abs(ds) > 0.25) { mark(k); mark(k + d); break; } }
          const tb = ID[k - d]; if (tb < 0) continue;
          if (Math.abs((Z[k + d] - Z[k]) - (Z[k] - Z[k - d])) > zj && Math.abs(Z[k + d] - Z[k]) > (FEd ? zj * 2.5 : zj)) { if (FEd) { const kk = Z[k] < Z[k + d] ? k : k + d; if (!FEnear[kk]) mark(kk); } else { mark(k); mark(k + d); } break; }   // one part in front of another
        }
      }
      if (marked) { const lc = document.createElement('canvas'); lc.width = W2; lc.height = H2; lc.getContext('2d').putImageData(out, 0, 0);
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = true; ctx.drawImage(lc, 0, 0, cv.width, cv.height); ctx.restore(); }
      if (FEpath) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(36,35,30,0.92)'; ctx.lineWidth = Math.max(1, 1.4 * tr.a); ctx.stroke(FEpath); ctx.restore(); }
      return mcv;
    }
    // the bold outer contour, grown outward from the silhouette mask
    function chainSimplify(S, tol, sc, KW) {
      // S: segment ends on the half-cell grid (whole numbers = 2 × cell units); joined into loops, straightened, scaled by sc
      const key = (x, y) => x * KW + y, adj = new Map(), n = S.length / 4, used = new Uint8Array(n);
      for (let i = 0; i < n; i++) for (const e of [0, 1]) { const k = key(S[i * 4 + e * 2], S[i * 4 + e * 2 + 1]); const l = adj.get(k); if (l) l.push(i); else adj.set(k, [i]); }
      const dp = (pts) => { if (pts.length < 3) return pts; const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1; const st = [[0, pts.length - 1]];
        while (st.length) { const [a, b] = st.pop(); let md = 0, mi = -1; const ax = pts[a][0], ay = pts[a][1], bx = pts[b][0], by = pts[b][1], L = Math.hypot(bx - ax, by - ay) || 1e-9;
          for (let i = a + 1; i < b; i++) { const d = Math.abs((bx - ax) * (ay - pts[i][1]) - (ax - pts[i][0]) * (by - ay)) / L; if (d > md) { md = d; mi = i; } }
          if (md > tol && mi > 0) { keep[mi] = 1; st.push([a, mi], [mi, b]); } }
        return pts.filter((_, i) => keep[i]); };
      const P = new Path2D(), h = 0.5 * sc;
      for (let s0 = 0; s0 < n; s0++) { if (used[s0]) continue; used[s0] = 1;
        const pts = [[S[s0 * 4], S[s0 * 4 + 1]], [S[s0 * 4 + 2], S[s0 * 4 + 3]]];
        for (const dir of [1, 0]) { for (;;) { const end = dir ? pts[pts.length - 1] : pts[0], ek = key(end[0], end[1]), list = adj.get(ek) || []; let nx = -1; for (const i of list) if (!used[i]) { nx = i; break; } if (nx < 0) break; used[nx] = 1;
            const far = key(S[nx * 4], S[nx * 4 + 1]) === ek ? [S[nx * 4 + 2], S[nx * 4 + 3]] : [S[nx * 4], S[nx * 4 + 1]]; if (dir) pts.push(far); else pts.unshift(far); } }
        let q; const z = pts[0], e = pts[pts.length - 1];
        if (pts.length > 3 && z[0] === e[0] && z[1] === e[1]) { let m = 1, md = -1; pts.forEach((p, i) => { const d = Math.hypot(p[0] - z[0], p[1] - z[1]); if (d > md) { md = d; m = i; } }); q = dp(pts.slice(0, m + 1)).concat(dp(pts.slice(m)).slice(1)); }
        else q = dp(pts);
        P.moveTo(q[0][0] * h, q[0][1] * h); for (let i = 1; i < q.length; i++) P.lineTo(q[i][0] * h, q[i][1] * h);
        if (q.length > 2 && z[0] === e[0] && z[1] === e[1]) P.closePath();
      }
      return P;
    }
    // the silhouette's outline as smooth vector loops (traced on the depth picture's grid), used for the tint and the bold contour
    function contourOf(mk, cvW) {
      const W2 = mk.width, H2 = mk.height, ID = mk._id, s = cvW / W2, segs = [], cov = (i, j) => i >= 0 && j >= 0 && i < W2 && j < H2 && ID[j * W2 + i] >= 0;
      for (let j = -1; j < H2; j++) for (let i = -1; i < W2; i++) {
        const a = cov(i, j), b = cov(i + 1, j), c = cov(i + 1, j + 1), d = cov(i, j + 1), m = (a ? 1 : 0) | (b ? 2 : 0) | (c ? 4 : 0) | (d ? 8 : 0); if (!m || m === 15) continue;
        // corners in half-cell units: the cell spans (2i+1 .. 2i+3) in x (pixel centres at 2i+1)
        const X = 2 * i + 1, Y = 2 * j + 1, T = [X + 1, Y], R = [X + 2, Y + 1], Bm = [X + 1, Y + 2], L = [X, Y + 1];
        const seg = (p, q) => segs.push(p[0] + 2, p[1] + 2, q[0] + 2, q[1] + 2);
        switch (m) { case 1: case 14: seg(L, T); break; case 2: case 13: seg(T, R); break; case 3: case 12: seg(L, R); break; case 4: case 11: seg(R, Bm); break;
          case 6: case 9: seg(T, Bm); break; case 7: case 8: seg(L, Bm); break; case 5: seg(L, T); seg(R, Bm); break; case 10: seg(T, R); seg(L, Bm); break; }
      }
      const P0 = chainSimplify(segs, 1.5, s, 2 * H2 + 16), P = new Path2D(); P.addPath(P0, new DOMMatrix([1, 0, 0, 1, -s, -s])); return P;
    }
    function ringVector(ctx, mk, wpx, tint) {
      const cv = ctx.canvas, k = Math.max(1, cv.width / (cv.clientWidth || cv.width)), rr = wpx * k, sm = contourOf(mk, cv.width);
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
      if (tint) { ctx.globalCompositeOperation = 'destination-over'; ctx.globalAlpha = 0.45; ctx.fillStyle = '#fbfaf6'; ctx.fill(sm, 'evenodd'); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; }
      // the bold contour: only its outer half (clipped to outside the silhouette)
      const out = new Path2D(); out.rect(-10, -10, cv.width + 20, cv.height + 20); out.addPath(sm);
      ctx.save(); ctx.clip(out, 'evenodd'); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(30,29,24,0.95)'; ctx.lineWidth = rr * 2; ctx.stroke(sm); ctx.restore();
      ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(30,29,24,0.95)'; ctx.lineWidth = Math.max(1, k * 1.1); ctx.stroke(sm);
      ctx.restore();
    }
    // the bold outer contour, grown outward from the silhouette mask
    function chainSimplify(S, tol) {
      const key = (x, y) => Math.round(x * 8) + ',' + Math.round(y * 8), adj = new Map(), n = S.length / 4, used = new Uint8Array(n);
      for (let i = 0; i < n; i++) for (const e of [0, 1]) { const k = key(S[i * 4 + e * 2], S[i * 4 + e * 2 + 1]); if (!adj.has(k)) adj.set(k, []); adj.get(k).push(i); }
      const dp = (pts) => { if (pts.length < 3) return pts; const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1; const st = [[0, pts.length - 1]];
        while (st.length) { const [a, b] = st.pop(); let md = 0, mi = -1; const ax = pts[a][0], ay = pts[a][1], bx = pts[b][0], by = pts[b][1], L = Math.hypot(bx - ax, by - ay) || 1e-9;
          for (let i = a + 1; i < b; i++) { const d = Math.abs((bx - ax) * (ay - pts[i][1]) - (ax - pts[i][0]) * (by - ay)) / L; if (d > md) { md = d; mi = i; } }
          if (md > tol && mi > 0) { keep[mi] = 1; st.push([a, mi], [mi, b]); } }
        return pts.filter((_, i) => keep[i]); };
      const P = new Path2D();
      for (let s0 = 0; s0 < n; s0++) { if (used[s0]) continue; used[s0] = 1;
        const pts = [[S[s0 * 4], S[s0 * 4 + 1]], [S[s0 * 4 + 2], S[s0 * 4 + 3]]];
        for (const dir of [1, 0]) { for (;;) { const end = dir ? pts[pts.length - 1] : pts[0], list = adj.get(key(end[0], end[1])) || []; const nx = list.find(i => !used[i]); if (nx == null) break; used[nx] = 1;
            const a = [S[nx * 4], S[nx * 4 + 1]], b = [S[nx * 4 + 2], S[nx * 4 + 3]], far = key(a[0], a[1]) === key(end[0], end[1]) ? b : a; if (dir) pts.push(far); else pts.unshift(far); } }
        // a closed loop is split at its farthest point from the start, so each half has two distinct ends
        let q; const z = pts[0], e = pts[pts.length - 1];
        if (pts.length > 3 && Math.hypot(z[0] - e[0], z[1] - e[1]) < 1e-6) { let m = 1, md = -1; pts.forEach((p, i) => { const d = Math.hypot(p[0] - z[0], p[1] - z[1]); if (d > md) { md = d; m = i; } }); q = dp(pts.slice(0, m + 1)).concat(dp(pts.slice(m)).slice(1)); }
        else q = dp(pts);
        P.moveTo(q[0][0], q[0][1]); for (let i = 1; i < q.length; i++) P.lineTo(q[i][0], q[i][1]);
      }
      return P;
    }
    function ringVector(ctx, mk, wpx) {
      const cv = ctx.canvas, k = Math.max(1, cv.width / (cv.clientWidth || cv.width)), W2 = mk.width, H2 = mk.height, ID = mk._id, s = cv.width / W2, rr = wpx * k;
      const rc = document.createElement('canvas'); rc.width = cv.width; rc.height = cv.height; const x = rc.getContext('2d');
      const segs = [], cov = (i, j) => i >= 0 && j >= 0 && i < W2 && j < H2 && ID[j * W2 + i] >= 0;
      // the boundary between covered and empty pixel centres, cell by cell; each piece runs between two cell-side midpoints
      for (let j = -1; j < H2; j++) for (let i = -1; i < W2; i++) {
        const a = cov(i, j), b = cov(i + 1, j), c = cov(i + 1, j + 1), d = cov(i, j + 1), m = (a ? 1 : 0) | (b ? 2 : 0) | (c ? 4 : 0) | (d ? 8 : 0); if (!m || m === 15) continue;
        const X = (i + 0.5) * s, Y = (j + 0.5) * s, T = [X + s / 2, Y], R = [X + s, Y + s / 2], Bm = [X + s / 2, Y + s], L = [X, Y + s / 2];
        const seg = (p, q) => { segs.push(p[0], p[1], q[0], q[1]); };
        switch (m) { case 1: case 14: seg(L, T); break; case 2: case 13: seg(T, R); break; case 3: case 12: seg(L, R); break; case 4: case 11: seg(R, Bm); break;
          case 6: case 9: seg(T, Bm); break; case 7: case 8: seg(L, Bm); break; case 5: seg(L, T); seg(R, Bm); break; case 10: seg(T, R); seg(L, Bm); break; }
      }
      const sm = chainSimplify(segs, 0.75 * s);
      x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = 'rgb(30,29,24)'; x.lineWidth = rr * 2; x.stroke(sm);
      // keep only the outer half: the product's own area is cut out
      x.globalCompositeOperation = 'destination-out'; x.imageSmoothingEnabled = true; x.drawImage(mk, 0, 0, rc.width, rc.height);
      x.globalCompositeOperation = 'source-over'; x.lineWidth = Math.max(1, k * 1.1); x.stroke(sm);
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 0.95; ctx.drawImage(rc, 0, 0); ctx.restore();
    }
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
  g.TOCHEN_R3D = { featEdges, featFor, hwGL, partsGL, slowMesh, PALETTE, xfPt, meshPrim, meshRel, thumbComp, worldPrims, primBounds, facesOf, shellFaces, camera, draw3D, pick3D, thumbSVG, shade };
})(typeof window !== 'undefined' ? window : globalThis);
