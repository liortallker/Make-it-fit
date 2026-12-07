/* Tochen — the parting surface.
   A mould opens along one direction (the "pull", axis s). The parting line has to run where the product
   is widest as seen along that pull, otherwise one half is trapped (an undercut). For a box that is a
   plane; for a mouse or a hair dryer it climbs and falls with the shape. We find it on the product's
   voxels: along the outline, the line sits at the middle of the band where the body reaches out that far;
   inside the outline the surface is filled in smoothly between those edges. */
(function (g) {
  const OTH = { x: ['y', 'z'], y: ['x', 'z'], z: ['x', 'y'] }, AI = { x: 0, y: 1, z: 2 };

  function field(vol, s, mode, pos) {
    const [u, v] = OTH[s], N = [vol.nx, vol.ny, vol.nz], O = [vol.ox, vol.oy, vol.oz], r = vol.res;
    const ku = AI[u], kv = AI[v], ks = AI[s], nu = N[ku], nv = N[kv], ns = N[ks];
    const id = (a) => a[0] + vol.nx * (a[1] + vol.ny * a[2]);
    const h = new Float32Array(nu * nv), known = new Uint8Array(nu * nv), sil = new Uint8Array(nu * nv);
    const lo = new Float32Array(nu * nv).fill(Infinity), hi = new Float32Array(nu * nv).fill(-Infinity);
    const sOf = k => O[ks] + (k + 0.5) * r;
    // per column along the pull: where the body is
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const c = [0, 0, 0]; c[ku] = i; c[kv] = j; let n = 0, sum = 0;
      for (let k = 0; k < ns; k++) { c[ks] = k; if (vol.inside[id(c)]) { n++; sum += sOf(k); lo[i + nu * j] = Math.min(lo[i + nu * j], sOf(k)); hi[i + nu * j] = Math.max(hi[i + nu * j], sOf(k)); } }
      if (n) { sil[i + nu * j] = 1; h[i + nu * j] = sum / n; }
    }
    let flat = mode === 'flat';
    const F = { s, u, v, nu, nv, u0: O[ku], v0: O[kv], res: r, h, sil, flat, mode: mode || 'contour' };
    if (flat) { h.fill(pos); F.min = F.max = F.mean = pos; F.get = () => pos; return F; }
    // the outline: silhouette cells with an empty neighbour. Their height = middle of the column there
    const edge = [];
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const q = i + nu * j; if (!sil[q]) continue;
      const out = (a, b) => a < 0 || b < 0 || a >= nu || b >= nv || !sil[a + nu * b];
      if (out(i - 1, j) || out(i + 1, j) || out(i, j - 1) || out(i, j + 1)) { known[q] = 1; edge.push(q); }
    }
    // smooth along the outline (a parting line should be a calm curve, not voxel noise)
    for (let it = 0; it < 6; it++) {
      const nh = new Float32Array(h);
      edge.forEach(q => { const i = q % nu, j = (q / nu) | 0; let s2 = 0, n2 = 0; for (let di = -2; di <= 2; di++) for (let dj = -2; dj <= 2; dj++) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= nu || b >= nv) continue; const p = a + nu * b; if (known[p]) { s2 += h[p]; n2++; } } nh[q] = s2 / n2; });
      edge.forEach(q => { h[q] = nh[q]; });
    }
    // fill the inside smoothly from the outline (relaxation), staying inside each column's body
    const inner = []; for (let q = 0; q < nu * nv; q++) if (sil[q] && !known[q]) inner.push(q);
    const mean0 = edge.length ? edge.reduce((a, q) => a + h[q], 0) / edge.length : (O[ks] + ns * r / 2);
    inner.forEach(q => { h[q] = mean0; });
    for (let it = 0; it < 300; it++) {
      let ch = 0;
      inner.forEach(q => {
        const i = q % nu, j = (q / nu) | 0; let s2 = 0, n2 = 0;
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([di, dj]) => { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= nu || b >= nv) return; const p = a + nu * b; if (sil[p]) { s2 += h[p]; n2++; } });
        if (n2) { const nvv = Math.min(hi[q] - r, Math.max(lo[q] + r, s2 / n2)); ch = Math.max(ch, Math.abs(nvv - h[q])); h[q] = nvv; }
      });
      if (ch < 0.01) break;
    }
    // cells outside the silhouette take the nearest known value (for lookups just outside)
    for (let pass = 0; pass < Math.max(nu, nv); pass++) {
      let any = false;
      for (let q = 0; q < nu * nv; q++) { if (sil[q] || known[q] === 2) continue; const i = q % nu, j = (q / nu) | 0; let s2 = 0, n2 = 0; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([di, dj]) => { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= nu || b >= nv) return; const p = a + nu * b; if (sil[p] || known[p] === 2) { s2 += h[p]; n2++; } }); if (n2) { h[q] = s2 / n2; known[q] = 2; any = true; } }
      if (!any) break;
    }
    let mn = Infinity, mx = -Infinity, sm = 0, cnt = 0; for (let q = 0; q < nu * nv; q++) if (sil[q]) { mn = Math.min(mn, h[q]); mx = Math.max(mx, h[q]); sm += h[q]; cnt++; }
    F.min = mn; F.max = mx; F.mean = cnt ? sm / cnt : mean0;
    // nearly flat? then call it a plane (simpler moulds, and the truth for boxes)
    if (mx - mn < 1.0) { F.flat = true; F.mode = 'contour-flat'; const m = Math.round(F.mean * 2) / 2; h.fill(m); F.min = F.max = F.mean = m; F.get = () => m; return F; }
    F.get = (pu, pv) => {
      const fu = Math.min(nu - 1.001, Math.max(0, (pu - F.u0) / r - 0.5)), fv = Math.min(nv - 1.001, Math.max(0, (pv - F.v0) / r - 0.5));
      const i = Math.floor(fu), j = Math.floor(fv), a = fu - i, b = fv - j, q = i + nu * j;
      return h[q] * (1 - a) * (1 - b) + h[q + 1] * a * (1 - b) + h[q + nu] * (1 - a) * b + h[q + nu + 1] * a * b;
    };
    return F;
  }
  // signed distance-ish along the pull: > 0 above the surface
  const side = (F, p) => p[AI[F.s]] - F.get(p[AI[F.u]], p[AI[F.v]]);
  // the parting line itself: outline points at the surface height (for drawing on the model)
  function outlinePts(F) {
    const pts = [];
    for (let i = 0; i < F.nu; i++) for (let j = 0; j < F.nv; j++) {
      const q = i + F.nu * j; if (!F.sil[q]) continue;
      const out = (a, b) => a < 0 || b < 0 || a >= F.nu || b >= F.nv || !F.sil[a + F.nu * b];
      if (out(i - 1, j) || out(i + 1, j) || out(i, j - 1) || out(i, j + 1)) {
        const p = { x: 0, y: 0, z: 0 }; p[F.u] = F.u0 + (i + 0.5) * F.res; p[F.v] = F.v0 + (j + 0.5) * F.res; p[F.s] = F.get(p[F.u], p[F.v]); pts.push(p);
      }
    }
    // order them into a loop (nearest neighbour walk) so they draw as a line
    if (!pts.length) return [];
    const used = new Uint8Array(pts.length), loops = []; let cur = [];
    let k = 0; used[0] = 1; cur.push(pts[0]);
    for (let n = 1; n < pts.length; n++) {
      let best = -1, bd = Infinity; const a = pts[k];
      for (let m = 0; m < pts.length; m++) if (!used[m]) { const d = Math.hypot(pts[m][F.u] - a[F.u], pts[m][F.v] - a[F.v]); if (d < bd) { bd = d; best = m; } }
      if (best < 0) break;
      if (bd > F.res * 3) { loops.push(cur); cur = []; }
      used[best] = 1; cur.push(pts[best]); k = best;
    }
    loops.push(cur);
    return loops.filter(l => l.length > 3);
  }
  g.TOCHEN_SPLIT = { field, side, outlinePts };
})(typeof window !== 'undefined' ? window : globalThis);
