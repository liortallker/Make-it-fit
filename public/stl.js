/* Tochen — STL import (volume understanding) and export.
 * An uploaded STL becomes the product shell: its inside is voxelised so the tool knows the real usable volume
 * (solid models and hollow shells both work), minus the wall thickness. Parts must stay inside that volume. */
(function (g) {
  /* ── parse ── */
  function parseSTL(buf) {
    const dv = new DataView(buf);
    if (buf.byteLength >= 84) {
      const n = dv.getUint32(80, true);
      if (84 + n * 50 === buf.byteLength) {
        const t = new Float32Array(n * 9);
        for (let i = 0; i < n; i++) { const o = 84 + i * 50 + 12; for (let k = 0; k < 9; k++) t[i * 9 + k] = dv.getFloat32(o + k * 4, true); }
        return t;
      }
    }
    const txt = new TextDecoder().decode(new Uint8Array(buf));
    const re = /vertex\s+([-+\d.eE]+)\s+([-+\d.eE]+)\s+([-+\d.eE]+)/g; const v = []; let m;
    while ((m = re.exec(txt))) v.push(+m[1], +m[2], +m[3]);
    if (v.length < 9) throw new Error('No triangles found in STL');
    return new Float32Array(v.slice(0, Math.floor(v.length / 9) * 9));
  }
  // scale (unit), rotate in 90° steps around X then Y, then move so the minimum corner is at 0
  function prepare(raw, opt) {
    // R: a free turn (3x3, row by row) after the quarter turns - set when the designer picks the face the product stands on
    const R = opt.R || null, s = opt.scale || 1, rx = (opt.rx || 0) % 4, ry = (opt.ry || 0) % 4, rz = (opt.rz || 0) % 4;
    const t = new Float32Array(raw.length);
    for (let i = 0; i < raw.length; i += 3) {
      let x = raw[i] * s, y = raw[i + 1] * s, z = raw[i + 2] * s;
      for (let k = 0; k < rx; k++) { const ny = -z, nz = y; y = ny; z = nz; }
      for (let k = 0; k < ry; k++) { const nx = z, nz = -x; x = nx; z = nz; }
      for (let k = 0; k < rz; k++) { const nx = -y, ny = x; x = nx; y = ny; }
      if (R) { const a = R[0] * x + R[1] * y + R[2] * z, b = R[3] * x + R[4] * y + R[5] * z, c = R[6] * x + R[7] * y + R[8] * z; x = a; y = b; z = c; }
      t[i] = x; t[i + 1] = y; t[i + 2] = z;
    }
    let mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < t.length; i += 3) for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], t[i + k]); mx[k] = Math.max(mx[k], t[i + k]); }
    for (let i = 0; i < t.length; i += 3) for (let k = 0; k < 3; k++) t[i + k] -= mn[k];
    return { tris: t, W: mx[0] - mn[0], D: mx[1] - mn[1], H: mx[2] - mn[2] };
  }

  /* ── voxel volume ── */
  function buildVolume(m, wall) {
    const W = m.W, D = m.D, H = m.H, tris = m.tris;
    const res = Math.max(0.6, Math.max(W, D, H) / 110);
    const nx = Math.ceil(W / res) + 3, ny = Math.ceil(D / res) + 3, nz = Math.ceil(H / res) + 3;
    const ox = -res, oy = -res, oz = -res; // one empty cell of padding
    const N = nx * ny * nz, idx = (i, j, k) => i + nx * (j + ny * k);
    const surf = new Uint8Array(N);
    const mark = (x, y, z) => { const i = Math.floor((x - ox) / res), j = Math.floor((y - oy) / res), k = Math.floor((z - oz) / res); if (i >= 0 && j >= 0 && k >= 0 && i < nx && j < ny && k < nz) surf[idx(i, j, k)] = 1; };
    for (let t = 0; t < tris.length; t += 9) {
      const ax = tris[t], ay = tris[t + 1], az = tris[t + 2], bx = tris[t + 3], by = tris[t + 4], bz = tris[t + 5], cx = tris[t + 6], cy = tris[t + 7], cz = tris[t + 8];
      const L = Math.max(Math.hypot(bx - ax, by - ay, bz - az), Math.hypot(cx - ax, cy - ay, cz - az), Math.hypot(cx - bx, cy - by, cz - bz));
      const st = Math.max(1, Math.ceil(L / (res * 0.5)));
      for (let i = 0; i <= st; i++) for (let j = 0; j <= st - i; j++) { const u = i / st, v = j / st; mark(ax + (bx - ax) * u + (cx - ax) * v, ay + (by - ay) * u + (cy - ay) * v, az + (bz - az) * u + (cz - az) * v); }
    }
    // flood the outside from the padded border; everything not reached is inside the product.
    // A product with openings (a charging port, a grille, a slot) would let the flood into its cavity, so the flood is run
    // with a 'fat' probe that cannot pass openings narrower than 2r, then grown back by r to reach the outer surface again
    const flood = (block) => {
      const out = new Uint8Array(N), q = new Int32Array(N); let qh = 0, qt = 0;
      const push = p => { if (!out[p] && !block[p]) { out[p] = 1; q[qt++] = p; } };
      for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if (i === 0 || j === 0 || k === 0 || i === nx - 1 || j === ny - 1 || k === nz - 1) push(idx(i, j, k));
      while (qh < qt) {
        const p = q[qh++], i = p % nx, j = ((p / nx) | 0) % ny, k = (p / (nx * ny)) | 0;
        if (i > 0) push(p - 1); if (i < nx - 1) push(p + 1);
        if (j > 0) push(p - nx); if (j < ny - 1) push(p + nx);
        if (k > 0) push(p - nx * ny); if (k < nz - 1) push(p + nx * ny);
      }
      return out;
    };
    // a box-shaped grow by r cells (three 1D passes with a running count)
    const grow = (src, r) => {
      let a = src, b = new Uint8Array(N);
      const pass = (len, stride, lines) => {
        b = new Uint8Array(N);
        lines((base) => { let cnt = 0; for (let t = 0; t < Math.min(r, len); t++) cnt += a[base + t * stride];
          for (let t = 0; t < len; t++) { if (t + r < len) cnt += a[base + (t + r) * stride]; if (t - r - 1 >= 0) cnt -= a[base + (t - r - 1) * stride]; if (cnt > 0) b[base + t * stride] = 1; } });
        a = b;
      };
      pass(nx, 1, f => { for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) f(idx(0, j, k)); });
      pass(ny, nx, f => { for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) f(idx(i, 0, k)); });
      pass(nz, nx * ny, f => { for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) f(idx(i, j, 0)); });
      return a;
    };
    // how much a closed product would hold: cells that see the product's skin in at least 5 of the 6 directions
    let enclosed = 0;
    {
      const seen = new Uint8Array(N);
      const scan = (len, stride, lines) => lines(base => { let f = 0; for (let t = 0; t < len; t++) { const p = base + t * stride; if (surf[p]) f = 1; else if (f) seen[p]++; } f = 0; for (let t = len - 1; t >= 0; t--) { const p = base + t * stride; if (surf[p]) f = 1; else if (f) seen[p]++; } });
      scan(nx, 1, f => { for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) f(idx(0, j, k)); });
      scan(ny, nx, f => { for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) f(idx(i, 0, k)); });
      scan(nz, nx * ny, f => { for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) f(idx(i, j, 0)); });
      for (let p = 0; p < N; p++) if (seen[p] >= 5) enclosed++;
    }
    let outside = flood(surf), closedR = 0;
    { let inner = 0; for (let p = 0; p < N; p++) if (!outside[p] && !surf[p]) inner++;
      if (enclosed > 0 && inner < enclosed * 0.6) {
        for (const mm of [2, 3.5, 5, 8, 12, 18, 26]) {
          const r = Math.max(1, Math.round(mm / res)), O = grow(flood(grow(surf, r)), r);
          let n = 0; for (let p = 0; p < N; p++) { if (surf[p]) O[p] = 0; if (!O[p] && !surf[p]) n++; }
          if (n >= enclosed * 0.6) { outside = O; closedR = mm; break; }
        }
      }
    }
    const inside = new Uint8Array(N); let insideCount = 0;
    for (let p = 0; p < N; p++) if (!outside[p]) { inside[p] = 1; insideCount++; }
    // erode by the wall thickness → usable volume
    let usable = inside.slice();
    const steps = Math.max(1, Math.round(wall / res));
    for (let s = 0; s < steps; s++) {
      const nu = usable.slice();
      for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const p = idx(i, j, k); if (!usable[p]) continue;
        if (i === 0 || j === 0 || k === 0 || i === nx - 1 || j === ny - 1 || k === nz - 1 || !usable[p - 1] || !usable[p + 1] || !usable[p - nx] || !usable[p + nx] || !usable[p - nx * ny] || !usable[p + nx * ny]) nu[p] = 0;
      }
      usable = nu;
    }
    let usableCount = 0; for (let p = 0; p < N; p++) usableCount += usable[p];
    // 3D prefix sums of NOT-usable cells → O(1) "is this box fully inside?" checks
    const X = nx + 1, Y = ny + 1, ps = new Int32Array(X * Y * (nz + 1)), pi = (i, j, k) => i + X * (j + Y * k);
    for (let k = 1; k <= nz; k++) for (let j = 1; j <= ny; j++) for (let i = 1; i <= nx; i++) {
      const v = usable[idx(i - 1, j - 1, k - 1)] ? 0 : 1;
      ps[pi(i, j, k)] = v + ps[pi(i - 1, j, k)] + ps[pi(i, j - 1, k)] + ps[pi(i, j, k - 1)] - ps[pi(i - 1, j - 1, k)] - ps[pi(i - 1, j, k - 1)] - ps[pi(i, j - 1, k - 1)] + ps[pi(i - 1, j - 1, k - 1)];
    }
    const sumBox = (i0, j0, k0, i1, j1, k1) => ps[pi(i1, j1, k1)] - ps[pi(i0, j1, k1)] - ps[pi(i1, j0, k1)] - ps[pi(i1, j1, k0)] + ps[pi(i0, j0, k1)] + ps[pi(i0, j1, k0)] + ps[pi(i1, j0, k0)] - ps[pi(i0, j0, k0)];
    const boxInside = (x0, y0, z0, x1, y1, z1) => {
      const i0 = Math.floor((x0 - ox) / res + 1e-4), j0 = Math.floor((y0 - oy) / res + 1e-4), k0 = Math.floor((z0 - oz) / res + 1e-4);
      const i1 = Math.ceil((x1 - ox) / res - 1e-4), j1 = Math.ceil((y1 - oy) / res - 1e-4), k1 = Math.ceil((z1 - oz) / res - 1e-4);
      if (i0 < 0 || j0 < 0 || k0 < 0 || i1 > nx || j1 > ny || k1 > nz || i1 <= i0 || j1 <= j0 || k1 <= k0) return false;
      return sumBox(i0, j0, k0, i1, j1, k1) === 0;
    };
    // shell centroid (for weight / centre of gravity)
    let sx = 0, sy = 0, sz = 0, sc = 0;
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const p = idx(i, j, k); if (inside[p] && !usable[p]) { sx += i; sy += j; sz += k; sc++; } }
    const c3 = res * res * res;
    return {
      res, nx, ny, nz, ox, oy, oz, inside, usable, boxInside,
      closedR, innerVol: usableCount * c3, outerVol: insideCount * c3, shellVol: (insideCount - usableCount) * c3,
      shellCentroid: sc ? { x: ox + (sx / sc + 0.5) * res, y: oy + (sy / sc + 0.5) * res, z: oz + (sz / sc + 0.5) * res } : { x: W / 2, y: D / 2, z: H / 2 },
      ok: usableCount > 0
    };
  }

  /* ── 2D silhouettes for the orthographic views ── */
  function contour(grid, w, h, r, o0, o1) {
    // marching squares over cell centres; returns path segments in mm
    const at = (i, j) => (i >= 0 && j >= 0 && i < w && j < h) ? grid[i + w * j] : 0;
    const segs = [];
    const P = (i, j) => [o0 + (i + 0.5) * r, o1 + (j + 0.5) * r];
    for (let j = -1; j < h; j++) for (let i = -1; i < w; i++) {
      const a = at(i, j), b = at(i + 1, j), c = at(i + 1, j + 1), d = at(i, j + 1);
      const code = a | (b << 1) | (c << 2) | (d << 3);
      if (code === 0 || code === 15) continue;
      const T = [P(i + 0.5, j)], R = [P(i + 1, j + 0.5)], B = [P(i + 0.5, j + 1)], Lf = [P(i, j + 0.5)];
      const E = { t: P(i + 0.5, j), r: P(i + 1, j + 0.5), b: P(i + 0.5, j + 1), l: P(i, j + 0.5) };
      const tab = { 1: [['l', 't']], 2: [['t', 'r']], 3: [['l', 'r']], 4: [['r', 'b']], 5: [['l', 't'], ['r', 'b']], 6: [['t', 'b']], 7: [['l', 'b']], 8: [['b', 'l']], 9: [['b', 't']], 10: [['t', 'r'], ['b', 'l']], 11: [['b', 'r']], 12: [['r', 'l']], 13: [['r', 't']], 14: [['t', 'l']] };
      (tab[code] || []).forEach(([u, v]) => segs.push([E[u], E[v]]));
    }
    return segs;
  }
  const AXI = { x: 0, y: 1, z: 2 };
  function silhouettes(m, vol) {
    const out = {};
    const VIEWS = { front: ['x', 'z'], top: ['x', 'y'], side: ['y', 'z'] };
    const size = { x: m.W, y: m.D, z: m.H };
    Object.entries(VIEWS).forEach(([view, [ha, va]]) => {
      // outer: rasterise projected triangles at fine resolution
      const r = Math.max(0.25, Math.max(size[ha], size[va]) / 360);
      const w = Math.ceil(size[ha] / r) + 2, h = Math.ceil(size[va] / r) + 2, o0 = -r, o1 = -r;
      const g2 = new Uint8Array(w * h), t = m.tris, A = AXI[ha], B = AXI[va];
      for (let q = 0; q < t.length; q += 9) {
        const x0 = (t[q + A] - o0) / r, y0 = (t[q + B] - o1) / r, x1 = (t[q + 3 + A] - o0) / r, y1 = (t[q + 3 + B] - o1) / r, x2 = (t[q + 6 + A] - o0) / r, y2 = (t[q + 6 + B] - o1) / r;
        const den = (y1 - y2) * (x0 - x2) + (x2 - x1) * (y0 - y2);
        const mnx = Math.max(0, Math.floor(Math.min(x0, x1, x2))), mxx = Math.min(w - 1, Math.ceil(Math.max(x0, x1, x2)));
        const mny = Math.max(0, Math.floor(Math.min(y0, y1, y2))), mxy = Math.min(h - 1, Math.ceil(Math.max(y0, y1, y2)));
        if (Math.abs(den) < 1e-9) { for (let j = mny; j <= mxy; j++) for (let i = mnx; i <= mxx; i++) if (mxx - mnx < 2 || mxy - mny < 2) g2[i + w * j] = 1; continue; }
        for (let j = mny; j <= mxy; j++) for (let i = mnx; i <= mxx; i++) {
          const px = i + 0.5, py = j + 0.5;
          const l1 = ((y1 - y2) * (px - x2) + (x2 - x1) * (py - y2)) / den, l2 = ((y2 - y0) * (px - x2) + (x0 - x2) * (py - y2)) / den, l3 = 1 - l1 - l2;
          if (l1 >= -0.02 && l2 >= -0.02 && l3 >= -0.02) g2[i + w * j] = 1;
        }
      }
      // fill as horizontal runs
      const runs = [];
      for (let j = 0; j < h; j++) { let s = -1; for (let i = 0; i <= w; i++) { const v = i < w && g2[i + w * j]; if (v && s < 0) s = i; if (!v && s >= 0) { runs.push([o0 + s * r, o1 + j * r, (i - s) * r, r]); s = -1; } } }
      const outer = contour(g2, w, h, r, o0, o1);
      // inner (usable) outline from the voxel grid projection
      const ri = vol.res, wi = { x: vol.nx, y: vol.ny, z: vol.nz }[ha], hi = { x: vol.nx, y: vol.ny, z: vol.nz }[va];
      const gi = new Uint8Array(wi * hi);
      for (let k = 0; k < vol.nz; k++) for (let j = 0; j < vol.ny; j++) for (let i = 0; i < vol.nx; i++) {
        if (!vol.usable[i + vol.nx * (j + vol.ny * k)]) continue;
        const c = { x: i, y: j, z: k }; gi[c[ha] + wi * c[va]] = 1;
      }
      const inner = contour(gi, wi, hi, ri, { x: vol.ox, y: vol.oy, z: vol.oz }[ha], { x: vol.ox, y: vol.oy, z: vol.oz }[va]);
      out[view] = { runs, outer, inner };
    });
    return out;
  }

  /* ── load everything for the app ── */
  function load(raw, opt) {
    const m = prepare(raw, opt);
    const vol = buildVolume(m, opt.wall || 2);
    const sil = silhouettes(m, vol);
    // reduce triangles for on-screen 3D drawing
    const n = m.tris.length / 9, maxT = 40000, stride = Math.max(1, Math.ceil(n / maxT));
    let disp = m.tris;
    if (stride > 1) { disp = new Float32Array(Math.ceil(n / stride) * 9); let o = 0; for (let i = 0; i < n; i += stride) { disp.set(m.tris.subarray(i * 9, i * 9 + 9), o); o += 9; } }
    return { W: Math.ceil(m.W), D: Math.ceil(m.D), H: Math.ceil(m.H), rawW: m.W, rawD: m.D, rawH: m.H, tris: m.tris, disp, vol, sil, triCount: n };
  }

  /* ── export ── */
  // ear clipping for a simple planar polygon (convex or concave); keeps the original winding
  function earClip(p) {
    const n = p.length; if (n <= 3) return [[0, 1, 2]];
    let nx = 0, ny = 0, nz = 0;
    for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n]; nx += (a.y - b.y) * (a.z + b.z); ny += (a.z - b.z) * (a.x + b.x); nz += (a.x - b.x) * (a.y + b.y); }
    const ax = Math.abs(nx) >= Math.abs(ny) && Math.abs(nx) >= Math.abs(nz) ? 'x' : Math.abs(ny) >= Math.abs(nz) ? 'y' : 'z';
    const [u, v] = ax === 'x' ? ['y', 'z'] : ax === 'y' ? ['z', 'x'] : ['x', 'y'];
    const sgn = ({ x: nx, y: ny, z: nz })[ax] >= 0 ? 1 : -1;
    const P2 = p.map(q => [q[u], q[v] * sgn]);
    const cr = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    const idx = p.map((_, i) => i), tris = [];
    let guard = 0;
    while (idx.length > 3 && guard++ < 5000) {
      let cut = false;
      for (let k = 0; k < idx.length; k++) {
        const i0 = idx[(k + idx.length - 1) % idx.length], i1 = idx[k], i2 = idx[(k + 1) % idx.length];
        const a = P2[i0], b = P2[i1], c = P2[i2];
        if (cr(a, b, c) <= 1e-9) continue;
        let inside = false;
        for (const j of idx) { if (j === i0 || j === i1 || j === i2) continue; const q = P2[j]; if (cr(a, b, q) >= -1e-9 && cr(b, c, q) >= -1e-9 && cr(c, a, q) >= -1e-9) { inside = true; break; } }
        if (inside) continue;
        tris.push([i0, i1, i2]); idx.splice(k, 1); cut = true; break;
      }
      if (!cut) break;
    }
    if (idx.length >= 3) for (let i = 1; i < idx.length - 1; i++) tris.push([idx[0], idx[i], idx[i + 1]]);
    return tris;
  }
  function trisFromFaces(faces) {
    const out = [];
    faces.forEach(f => {
      const p = f.pts;
      if (p.length > 4 || f.poly) earClip(p).forEach(([a, b, c]) => out.push(p[a], p[b], p[c]));
      else for (let i = 1; i < p.length - 1; i++) out.push(p[0], p[i], p[i + 1]);
    });
    return out;
  }
  function stlBinary(tri, name) {
    // tri: array of {x,y,z} (3 per triangle) or Float32Array of 9 per triangle
    const isF = tri instanceof Float32Array, n = isF ? tri.length / 9 : tri.length / 3;
    const buf = new ArrayBuffer(84 + n * 50), dv = new DataView(buf);
    const hdr = ('Tochen ' + (name || '')).slice(0, 79);
    for (let i = 0; i < hdr.length; i++) dv.setUint8(i, hdr.charCodeAt(i) & 127);
    dv.setUint32(80, n, true);
    for (let i = 0; i < n; i++) {
      let a, b, c;
      if (isF) { const o = i * 9; a = [tri[o], tri[o + 1], tri[o + 2]]; b = [tri[o + 3], tri[o + 4], tri[o + 5]]; c = [tri[o + 6], tri[o + 7], tri[o + 8]]; }
      else { a = [tri[i * 3].x, tri[i * 3].y, tri[i * 3].z]; b = [tri[i * 3 + 1].x, tri[i * 3 + 1].y, tri[i * 3 + 1].z]; c = [tri[i * 3 + 2].x, tri[i * 3 + 2].y, tri[i * 3 + 2].z]; }
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      let nx = u[1] * v[2] - u[2] * v[1], ny = u[2] * v[0] - u[0] * v[2], nz = u[0] * v[1] - u[1] * v[0]; const L = Math.hypot(nx, ny, nz) || 1;
      const o = 84 + i * 50;
      [nx / L, ny / L, nz / L, ...a, ...b, ...c].forEach((val, k) => dv.setFloat32(o + k * 4, val, true));
      dv.setUint16(o + 48, 0, true);
    }
    return new Uint8Array(buf);
  }
  /* minimal ZIP (stored, no compression) */
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = d => { let c = 0xFFFFFFFF; for (let i = 0; i < d.length; i++) c = CRC[(c ^ d[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  function zip(files) {
    const enc = new TextEncoder(), parts = [], central = []; let off = 0;
    files.forEach(f => {
      const name = enc.encode(f.name), data = f.data, crc = crc32(data);
      const lh = new DataView(new ArrayBuffer(30));
      lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(8, 0, true);
      lh.setUint32(14, crc, true); lh.setUint32(18, data.length, true); lh.setUint32(22, data.length, true); lh.setUint16(26, name.length, true);
      parts.push(new Uint8Array(lh.buffer), name, data);
      const ch = new DataView(new ArrayBuffer(46));
      ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true);
      ch.setUint32(16, crc, true); ch.setUint32(20, data.length, true); ch.setUint32(24, data.length, true); ch.setUint16(28, name.length, true); ch.setUint32(42, off, true);
      central.push(new Uint8Array(ch.buffer), name);
      off += 30 + name.length + data.length;
    });
    const csize = central.reduce((s, a) => s + a.length, 0);
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, csize, true); end.setUint32(16, off, true);
    return new Blob([...parts, ...central, new Uint8Array(end.buffer)], { type: 'application/zip' });
  }

  // inner surface of the usable volume (voxel faces), facing the cavity — turns an uploaded solid into a hollow shell
  function hollowInner(vol) {
    const { nx, ny, nz, ox, oy, oz, res, usable } = vol, out = [];
    const id = (i, j, k) => i + nx * (j + ny * k);
    const quad = (a, b, c, d) => out.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2], a[0], a[1], a[2], c[0], c[1], c[2], d[0], d[1], d[2]);
    for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
      if (!usable[id(i, j, k)]) continue;
      const x0 = ox + i * res, y0 = oy + j * res, z0 = oz + k * res, x1 = x0 + res, y1 = y0 + res, z1 = z0 + res;
      // normals point into this (cavity) cell
      if (!usable[id(i - 1, j, k)]) quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]);
      if (!usable[id(i + 1, j, k)]) quad([x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]);
      if (!usable[id(i, j - 1, k)]) quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]);
      if (!usable[id(i, j + 1, k)]) quad([x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0]);
      if (!usable[id(i, j, k - 1)]) quad([x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [x1, y0, z0]);
      if (!usable[id(i, j, k + 1)]) quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]);
    }
    return new Float32Array(out);
  }

  // fewer triangles for drawing: merge vertices on a grid (cell = size / n), drop collapsed triangles
  function decimate(t, n, maxT) {
    let mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < t.length; i += 3) for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], t[i + k]); mx[k] = Math.max(mx[k], t[i + k]); }
    const cell = Math.max(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]) / n || 1;
    const key = (x, y, z) => Math.floor((x - mn[0]) / cell) + ',' + Math.floor((y - mn[1]) / cell) + ',' + Math.floor((z - mn[2]) / cell);
    const acc = new Map();
    for (let i = 0; i < t.length; i += 3) { const k = key(t[i], t[i + 1], t[i + 2]); let a = acc.get(k); if (!a) acc.set(k, a = [0, 0, 0, 0, 0, 0, 0]); a[0] += t[i]; a[1] += t[i + 1]; a[2] += t[i + 2]; a[3]++; }
    acc.forEach(a => { a[4] = a[0] / a[3]; a[5] = a[1] / a[3]; a[6] = a[2] / a[3]; });
    const out = [], seen = new Set();
    for (let i = 0; i < t.length; i += 9) {
      const ks = [key(t[i], t[i + 1], t[i + 2]), key(t[i + 3], t[i + 4], t[i + 5]), key(t[i + 6], t[i + 7], t[i + 8])];
      if (ks[0] === ks[1] || ks[1] === ks[2] || ks[0] === ks[2]) continue;
      const sig = ks.slice().sort().join('|'); if (seen.has(sig)) continue; seen.add(sig);
      ks.forEach(k => { const a = acc.get(k); out.push(a[4], a[5], a[6]); });
    }
    let r = new Float32Array(out);
    const nt = r.length / 9;
    if (maxT && nt > maxT) { const st = Math.ceil(nt / maxT), q = new Float32Array(Math.ceil(nt / st) * 9); let o = 0; for (let i = 0; i < nt; i += st) { q.set(r.subarray(i * 9, i * 9 + 9), o); o += 9; } r = q; }
    return r;
  }
  // filled outline of triangles projected on the plane (A,B): horizontal runs to fill + edge segments
  function outline2D(t, A, B, r) {
    let a0 = Infinity, b0 = Infinity, a1 = -Infinity, b1 = -Infinity;
    for (let i = 0; i < t.length; i += 3) { a0 = Math.min(a0, t[i + A]); a1 = Math.max(a1, t[i + A]); b0 = Math.min(b0, t[i + B]); b1 = Math.max(b1, t[i + B]); }
    r = r || Math.max(0.2, Math.max(a1 - a0, b1 - b0) / 220);
    const o0 = a0 - r, o1 = b0 - r, w = Math.ceil((a1 - a0) / r) + 3, h = Math.ceil((b1 - b0) / r) + 3, g2 = new Uint8Array(w * h);
    for (let q = 0; q < t.length; q += 9) {
      const x0 = (t[q + A] - o0) / r, y0 = (t[q + B] - o1) / r, x1 = (t[q + 3 + A] - o0) / r, y1 = (t[q + 3 + B] - o1) / r, x2 = (t[q + 6 + A] - o0) / r, y2 = (t[q + 6 + B] - o1) / r;
      const den = (y1 - y2) * (x0 - x2) + (x2 - x1) * (y0 - y2);
      const mnx = Math.max(0, Math.floor(Math.min(x0, x1, x2))), mxx = Math.min(w - 1, Math.ceil(Math.max(x0, x1, x2)));
      const mny = Math.max(0, Math.floor(Math.min(y0, y1, y2))), mxy = Math.min(h - 1, Math.ceil(Math.max(y0, y1, y2)));
      if (Math.abs(den) < 1e-9) continue;
      for (let j = mny; j <= mxy; j++) for (let i = mnx; i <= mxx; i++) {
        const px = i + 0.5, py = j + 0.5;
        const l1 = ((y1 - y2) * (px - x2) + (x2 - x1) * (py - y2)) / den, l2 = ((y2 - y0) * (px - x2) + (x0 - x2) * (py - y2)) / den, l3 = 1 - l1 - l2;
        if (l1 >= -0.05 && l2 >= -0.05 && l3 >= -0.05) g2[i + w * j] = 1;
      }
    }
    const runs = [];
    for (let j = 0; j < h; j++) { let s = -1; for (let i = 0; i <= w; i++) { const v = i < w && g2[i + w * j]; if (v && s < 0) s = i; if (!v && s >= 0) { runs.push([o0 + s * r, o1 + j * r, (i - s) * r, r]); s = -1; } } }
    return { runs, segs: contour(g2, w, h, r, o0, o1) };
  }
  // a component's own STL: unit fix, corner at 0, a lighter copy to draw
  function loadPart(raw, scale) {
    const m = prepare(raw, { scale: scale || 1 });
    // the part is drawn whole, from its own triangles, by the graphics card (render3d partsGL)
    const n0 = m.tris.length / 9, disp = n0 <= 400000 ? m.tris : decimate(m.tris, 260, 120000);
    return { tris: m.tris, disp, W: m.W, D: m.D, H: m.H, triCount: m.tris.length / 9 };
  }
  // clip triangles to one side of a plane (axis k, position v, keep below if low) — for opening the product
  // F: optional parting surface (TOCHEN_SPLIT field); then the cut follows it instead of the plane at v
  function clipTris(t, k, v, low, F) {
    const out = [], P = i => [t[i], t[i + 1], t[i + 2]], A = { x: 0, y: 1, z: 2 };
    const lev = F ? p => F.get(p[A[F.u]], p[A[F.v]]) : () => v;
    const f = p => low ? lev(p) - p[k] : p[k] - lev(p);
    for (let i = 0; i < t.length; i += 9) {
      const pts = [P(i), P(i + 3), P(i + 6)], poly = [];
      for (let j = 0; j < 3; j++) { const a = pts[j], b = pts[(j + 1) % 3], fa = f(a), fb = f(b); if (fa >= 0) poly.push(a); if ((fa >= 0) !== (fb >= 0)) { const s2 = fa / (fa - fb); poly.push([a[0] + (b[0] - a[0]) * s2, a[1] + (b[1] - a[1]) * s2, a[2] + (b[2] - a[2]) * s2]); } }
      for (let j = 1; j < poly.length - 1; j++) out.push(...poly[0], ...poly[j], ...poly[j + 1]);
    }
    return new Float32Array(out);
  }
  // hollow half of an uploaded product: the outer surface on one side of the split, the inner (usable) surface and a cap on the cut
  function hollowHalf(m, vol, k, v, low, F) {
    const outer = clipTris(m.tris, k, v, low, F), A = { x: 0, y: 1, z: 2 };
    const { nx, ny, nz, ox, oy, oz, res, usable, inside } = vol, o = [], id = (i, j, kk) => i + nx * (j + ny * kk);
    const quad = (a, b, c, d) => o.push(...a, ...b, ...c, ...a, ...c, ...d);
    const side = (x, y, z) => { const p = [x, y, z], lv = F ? F.get(p[A[F.u]], p[A[F.v]]) : v; return low ? p[k] <= lv : p[k] >= lv; };
    for (let kk = 1; kk < nz - 1; kk++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
      const x0 = ox + i * res, y0 = oy + j * res, z0 = oz + kk * res, x1 = x0 + res, y1 = y0 + res, z1 = z0 + res;
      if (!side(x0 + res / 2, y0 + res / 2, z0 + res / 2)) continue;
      if (usable[id(i, j, kk)]) {
        if (!usable[id(i - 1, j, kk)]) quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]);
        if (!usable[id(i + 1, j, kk)]) quad([x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]);
        if (!usable[id(i, j - 1, kk)]) quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]);
        if (!usable[id(i, j + 1, kk)]) quad([x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0]);
        if (!usable[id(i, j, kk - 1)]) quad([x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [x1, y0, z0]);
        if (!usable[id(i, j, kk + 1)]) quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]);
      } else if (inside[id(i, j, kk)]) {
        // wall cell next to the cut: close the wall with a cap on the cut plane
        const c = [i, j, kk], n = c.slice(); n[k] += low ? 1 : -1;
        const nc = [ox + (n[0] + 0.5) * res, oy + (n[1] + 0.5) * res, oz + (n[2] + 0.5) * res];
        if (!side(nc[0], nc[1], nc[2])) {
          const lo = [x0, y0, z0], hi = [x1, y1, z1], pv = low ? hi[k] : lo[k], a = [0, 1, 2].filter(q => q !== k);
          const pt = (ua, ub) => { const r2 = [0, 0, 0]; r2[k] = pv; r2[a[0]] = ua; r2[a[1]] = ub; return r2; };
          const A0 = lo[a[0]], A1 = hi[a[0]], B0 = lo[a[1]], B1 = hi[a[1]];
          if (low) quad(pt(A0, B0), pt(A1, B0), pt(A1, B1), pt(A0, B1)); else quad(pt(A0, B0), pt(A0, B1), pt(A1, B1), pt(A1, B0));
        }
      }
    }
    const r = new Float32Array(outer.length + o.length); r.set(outer); r.set(o, outer.length); return r;
  }
  g.TOCHEN_STL = { decimate, outline2D, loadPart, clipTris, hollowHalf, prepareRaw: prepare, parseSTL, load, trisFromFaces, stlBinary, zip, hollowInner, earClip };
})(typeof window !== 'undefined' ? window : globalThis);
