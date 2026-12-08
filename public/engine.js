/* Tochen - layout engine: geometry, design-rule feedback, auto-arrange, fit-to-components,
 * and an offline (keyword-based) analyzer used when no AI server is available. */
(function (g) {
  const CAT = g.TOCHEN_CATALOG;
  const GAP = 1.5;     // recommended clearance between parts (mm)
  const TOL = 1.6;     // how close to a wall counts as "touching" (mm)
  const AX = { x: 'w', y: 'd', z: 'h' };
  const ENV_SIZE = { x: 'W', y: 'D', z: 'H' };
  const FACES = {
    front: { axis: 'y', side: 0 }, back: { axis: 'y', side: 1 },
    left: { axis: 'x', side: 0 }, right: { axis: 'x', side: 1 },
    bottom: { axis: 'z', side: 0 }, top: { axis: 'z', side: 1 }
  };
  const FACE_NAMES = {
    front: { he: 'חזית', en: 'front' }, back: { he: 'גב', en: 'back' }, left: { he: 'צד שמאל', en: 'left side' },
    right: { he: 'צד ימין', en: 'right side' }, top: { he: 'עליון', en: 'top' }, bottom: { he: 'תחתית', en: 'bottom' }
  };
  const T = (he, en) => ({ he, en });
  let uidN = 1;
  const uid = () => 'c' + Date.now().toString(36) + (uidN++);
  const catM = c => (c.catId && CAT.BY_ID[c.catId] && CAT.BY_ID[c.catId].m) || 'block';
  const catG = c => (c.catId && CAT.BY_ID[c.catId] && CAT.BY_ID[c.catId].g) || null;
  const round = (v, s = 0.5) => Math.round(v / s) * s;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));


  /* ── word-aware text matching (Hebrew prefixes ו/ה/ב/ל/מ/ש/כ, short suffixes) ──
     so "אורגני" is not "אור", "מתאימים" is not "מים" and "מתג" is not "תג". */
  const HEB = /[א-ת]/;
  const SUF = '(?:יות|ייה|יים|ות|ים|ית|יה|ה|י|ו|ת|ם|ן|ף|ץ)?';
  const STOPW = new Set(['משמעות', 'משמעותי', 'משמעותית', 'אורך', 'לאורך', 'באורך', 'האורך', 'ילד', 'ילדים', 'ילדה', 'לחם', 'שמעתי', 'אורגני', 'אורגנית', 'אורגניים']);
  function wordMatcher(txt) {
    txt = ' ' + String(txt || '').replace(/[֑-ׇ"'״׳]/g, '') + ' ';
    const isL = ch => /[\p{L}\p{N}]/u.test(ch || '');
    const starts = [];
    for (let i = 1; i < txt.length; i++) if (isL(txt[i]) && !isL(txt[i - 1])) { let e = i; while (isL(txt[e])) e++; if (!STOPW.has(txt.slice(i, e))) starts.push(i); }
    const cache = new Map();
    return re => {
      let r = cache.get(re);
      if (!r) { r = new RegExp('^(?:' + re.source + ')' + SUF + '(?![א-ת])', re.flags.replace('g', '')); cache.set(re, r); }
      for (const i of starts) {
        if (r.test(txt.slice(i))) return true;
        let k = i; // strip up to 3 Hebrew prefix letters, only if a real word (3+ letters) remains
        while (k - i < 3 && /[והבלמשכ]/.test(txt[k]) && HEB.test(txt[k + 1] || '')) {
          k++;
          let n = 0; while (HEB.test(txt[k + n] || '')) n++;
          if (n < 3) break;
          if (r.test(txt.slice(k))) return true;
        }
      }
      return false;
    };
  }

  /* ── components ─────────────────────────────────────────────── */
  function fromCatalog(id, extra) {
    const c = CAT.BY_ID[id];
    if (!c) return null;
    const outKey = c.out || 'h';
    return Object.assign({
      uid: uid(), catId: id, cat: c.cat, he: c.he, en: c.en,
      w: c.w, d: c.d, h: c.h, x: 0, y: 0, z: 0,
      out: { w: 'x', d: 'y', h: 'z' }[outKey],
      perm: { x: 'w', y: 'd', z: 'h' }, base: { w: c.w, d: c.d, h: c.h },
      weight: c.weight, power: c.power, heat: c.heat, wh: c.wh || 0,
      face: c.face || null, ant: !!c.ant, role: c.role || null, note: c.note || null,
      locked: false, reason: null
    }, extra || {});
  }
  function custom(name, w, d, h, extra) {
    return Object.assign({
      uid: uid(), catId: null, cat: 'custom', he: name, en: name,
      w: +w || 20, d: +d || 20, h: +h || 10, x: 0, y: 0, z: 0, out: 'z',
      perm: { x: 'w', y: 'd', z: 'h' }, base: { w: +w || 20, d: +d || 20, h: +h || 10 },
      weight: Math.round((+w || 20) * (+d || 20) * (+h || 10) * 0.0012), power: 0, heat: 0, wh: 0,
      face: null, ant: false, role: null, note: null, locked: false, reason: null, userGiven: true
    }, extra || {});
  }
  function size(c, a) { return c[AX[a]]; }
  function center(c) { return { x: c.x + c.w / 2, y: c.y + c.d / 2, z: c.z + c.h / 2 }; }

  // Rotate 90° around an axis: swaps the two other sizes (keeps center).
  function rotate(c, axis) {
    if (c.rot) clearRot(c);
    const cc = center(c);
    const pair = axis === 'z' ? ['x', 'y'] : axis === 'x' ? ['y', 'z'] : ['x', 'z'];
    const [a, b] = pair, ka = AX[a], kb = AX[b];
    const t = c[ka]; c[ka] = c[kb]; c[kb] = t;
    if (c.out === a) c.out = b; else if (c.out === b) c.out = a;
    const pm = Object.assign({ x: 'w', y: 'd', z: 'h' }, c.perm); const tp = pm[a]; pm[a] = pm[b]; pm[b] = tp; c.perm = pm;
    c.x = round(cc.x - c.w / 2); c.y = round(cc.y - c.d / 2); c.z = round(cc.z - c.h / 2);
  }
  // Return sizes so that the part's outward axis points along `axis`.
  function orientedDims(c, axis) {
    const s = { x: c.w, y: c.d, z: c.h };
    const pm0 = Object.assign({ x: 'w', y: 'd', z: 'h' }, c.perm);
    const outSize = s[c.out];
    const others = ['x', 'y', 'z'].filter(k => k !== c.out).map(k => ({ s: s[k], l: pm0[k] })).sort((a, b) => b.s - a.s);
    const r = {}, pm = {};
    r[AX[axis]] = outSize; pm[axis] = pm0[c.out];
    const rest = ['x', 'y', 'z'].filter(k => k !== axis); // e.g. axis y → [x,z]
    r[AX[rest[0]]] = others[0].s; pm[rest[0]] = others[0].l;
    r[AX[rest[1]]] = others[1].s; pm[rest[1]] = others[1].l;
    return { w: r.w, d: r.d, h: r.h, out: axis, perm: pm };
  }

  /* ── envelope ──────────────────────────────────────────────── */
  function interior(env) {
    const t = env.wall;
    return { x0: t, x1: env.W - t, y0: t, y1: env.D - t, z0: t, z1: env.H - t, cx: env.W / 2, cy: env.D / 2, R: env.W / 2 - t };
  }
  // uploaded STL volume (runtime only; not serialised)
  let STLV = null;
  function setSTL(v) { STLV = v; }
  const isSTL = env => env.shape === 'stl' && STLV && STLV.vol;
  function insideEnv(c, env, tol = 0.01) {
    if (isSTL(env)) {
      const bi = STLV.vol.boxInside;
      if (c.rot && Math.abs(c.rot.a % 90) > 0.5 && c.rot.u && c.rot.v) {
        // a part turned at an angle: its true outline as thin strips, not the bigger square around it
        const [u, v] = PLANE[c.rot.ax], A = c.rot.a * Math.PI / 180, co = Math.cos(A), si = Math.sin(A);
        const lo = { x: c.x, y: c.y, z: c.z }, S = { x: c.w, y: c.d, z: c.h }, cu = lo[u] + S[u] / 2, cv = lo[v] + S[v] / 2, N = 8;
        const long = c.rot.u >= c.rot.v, Ls = long ? c.rot.u : c.rot.v, Ws = long ? c.rot.v : c.rot.u;
        for (let i = 0; i < N; i++) {
          const s0 = -Ls / 2 + Ls * i / N, s1 = s0 + Ls / N; let mu0 = Infinity, mu1 = -Infinity, mv0 = Infinity, mv1 = -Infinity;
          [[s0, -Ws / 2], [s0, Ws / 2], [s1, -Ws / 2], [s1, Ws / 2]].forEach(([p, q]) => {
            const lu = long ? p : q, lv = long ? q : p, wu = cu + lu * co - lv * si, wv = cv + lu * si + lv * co;
            mu0 = Math.min(mu0, wu); mu1 = Math.max(mu1, wu); mv0 = Math.min(mv0, wv); mv1 = Math.max(mv1, wv);
          });
          const b0 = Object.assign({}, lo), b1 = { x: c.x + c.w, y: c.y + c.d, z: c.z + c.h };
          b0[u] = mu0; b1[u] = mu1; b0[v] = mv0; b1[v] = mv1;
          if (!bi(b0.x, b0.y, b0.z, b1.x, b1.y, b1.z)) return false;
        }
        return true;
      }
      if (!c.disc) return bi(c.x, c.y, c.z, c.x + c.w, c.y + c.d, c.z + c.h);
      // a round flat part: its round outline, as strips, not the corners of its box
      const S = { x: c.w, y: c.d, z: c.h }, th = ['x', 'y', 'z'].reduce((p, k) => S[k] < S[p] ? k : p, 'x'), [u, v] = ['x', 'y', 'z'].filter(k => k !== th);
      if (Math.abs(S[u] - S[v]) > Math.max(S[u], S[v]) * 0.06) return bi(c.x, c.y, c.z, c.x + c.w, c.y + c.d, c.z + c.h);
      const lo = { x: c.x, y: c.y, z: c.z }, R = S[u] / 2, Rv = S[v] / 2, cu = lo[u] + R, cv = lo[v] + Rv, N = 10;
      for (let i = 0; i < N; i++) {
        const a0 = -R + 2 * R * i / N, a1 = a0 + 2 * R / N, e = a0 < 0 && a1 > 0 ? 0 : Math.min(Math.abs(a0), Math.abs(a1));   // the widest chord within the strip
        const hw = Rv * Math.sqrt(Math.max(0, 1 - (e / R) ** 2)) * 0.98; if (hw <= 0.3) continue;
        const b0 = Object.assign({}, lo), b1 = { x: c.x + c.w, y: c.y + c.d, z: c.z + c.h };
        b0[u] = cu + a0; b1[u] = cu + a1; b0[v] = cv - hw; b1[v] = cv + hw;
        if (!bi(b0.x, b0.y, b0.z, b1.x, b1.y, b1.z)) return false;
      }
      return true;
    }
    const I = interior(env);
    if (c.z < I.z0 - tol || c.z + c.h > I.z1 + tol) return false;
    if (env.shape === 'cyl') {
      const corners = [[c.x, c.y], [c.x + c.w, c.y], [c.x, c.y + c.d], [c.x + c.w, c.y + c.d]];
      return corners.every(([x, y]) => Math.hypot(x - I.cx, y - I.cy) <= I.R + tol);
    }
    return c.x >= I.x0 - tol && c.x + c.w <= I.x1 + tol && c.y >= I.y0 - tol && c.y + c.d <= I.y1 + tol;
  }
  // Faces the part is touching (within TOL of the inner wall)
  function touchedFaces(c, env) {
    if (isSTL(env)) {
      // a face counts as touched when nudging the part toward it leaves the usable volume
      if (!insideEnv(c, env)) return [];
      const f = [], st = Math.max(TOL + 0.6, STLV.vol.res * 1.05);
      Object.entries(FACES).forEach(([name, { axis, side }]) => { const q = Object.assign({}, c); q[axis] += side ? st : -st; if (!insideEnv(q, env)) f.push(name); });
      return f;
    }
    const I = interior(env), f = [];
    if (c.z - I.z0 <= TOL) f.push('bottom');
    if (I.z1 - (c.z + c.h) <= TOL) f.push('top');
    if (env.shape === 'cyl') {
      // side wall: report as the cardinal face(s) the extreme corner is nearest to
      const pts = [[c.x, c.y], [c.x + c.w, c.y], [c.x, c.y + c.d], [c.x + c.w, c.y + c.d], [c.x + c.w / 2, c.y], [c.x + c.w / 2, c.y + c.d], [c.x, c.y + c.d / 2], [c.x + c.w, c.y + c.d / 2]];
      pts.forEach(([x, y]) => {
        if (I.R - Math.hypot(x - I.cx, y - I.cy) <= TOL + 1) {
          const dx = x - I.cx, dy = y - I.cy;
          const face = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'front' : 'back');
          if (!f.includes(face)) f.push(face);
        }
      });
      return f;
    }
    if (c.x - I.x0 <= TOL) f.push('left');
    if (I.x1 - (c.x + c.w) <= TOL) f.push('right');
    if (c.y - I.y0 <= TOL) f.push('front');
    if (I.y1 - (c.y + c.d) <= TOL) f.push('back');
    return f;
  }

  /* ── pairwise geometry ─────────────────────────────────────── */
  // Separation: >0 distance between boxes (max over axes), <=0 means overlapping by that much (min penetration)
  function separationAABB(a, b) {
    const gx = Math.max(b.x - (a.x + a.w), a.x - (b.x + b.w));
    const gy = Math.max(b.y - (a.y + a.d), a.y - (b.y + b.d));
    const gz = Math.max(b.z - (a.z + a.h), a.z - (b.z + b.h));
    return Math.max(gx, gy, gz);
  }
  function separation(a, b) {
    const m = separationAABB(a, b);
    if (m >= 0 || (!isRot(a) && !isRot(b))) return m;
    const ra = isRot(a) ? a.rot.ax : null, rb = isRot(b) ? b.rot.ax : null;
    if (ra && rb && ra !== rb) return m; // different tilt axes: keep the safe box test
    const ax = ra || rb, k = AX[ax];
    const g = Math.max(b[ax] - (a[ax] + a[k]), a[ax] - (b[ax] + b[k]));
    return Math.max(g, satGap(footprint(a, ax), footprint(b, ax)));
  }

  /* ── diagonal placement: a part turned by an angle around one axis.
     w/d/h always hold its bounding box, rot = { ax, a (deg), u, v } keeps the true sizes in that plane. ── */
  const PLANE = { z: ['x', 'y'], x: ['y', 'z'], y: ['x', 'z'] };
  const isRot = c => !!(c && c.rot && Math.abs(c.rot.a) > 0.01);
  function footprint(c, ax) {
    const [u, v] = PLANE[ax], cc = center(c);
    if (isRot(c) && c.rot.ax === ax) {
      const A = c.rot.a * Math.PI / 180, co = Math.cos(A), si = Math.sin(A), hu = c.rot.u / 2, hv = c.rot.v / 2;
      return [[-hu, -hv], [hu, -hv], [hu, hv], [-hu, hv]].map(([p, q]) => [cc[u] + p * co - q * si, cc[v] + p * si + q * co]);
    }
    const U = c[AX[u]], V = c[AX[v]];
    return [[c[u], c[v]], [c[u] + U, c[v]], [c[u] + U, c[v] + V], [c[u], c[v] + V]];
  }
  function satGap(P, Q) {
    let best = -Infinity;
    [P, Q].forEach(poly => {
      for (let i = 0; i < poly.length; i++) {
        const a = poly[i], b = poly[(i + 1) % poly.length];
        let nx = b[1] - a[1], ny = -(b[0] - a[0]); const L = Math.hypot(nx, ny) || 1; nx /= L; ny /= L;
        let p0 = Infinity, p1 = -Infinity, q0 = Infinity, q1 = -Infinity;
        P.forEach(p => { const d = p[0] * nx + p[1] * ny; if (d < p0) p0 = d; if (d > p1) p1 = d; });
        Q.forEach(p => { const d = p[0] * nx + p[1] * ny; if (d < q0) q0 = d; if (d > q1) q1 = d; });
        best = Math.max(best, q0 - p1, p0 - q1);
      }
    });
    return best;
  }
  function clearRot(c) {
    if (!c.rot) return;
    if (isRot(c)) {
      const [u, v] = PLANE[c.rot.ax], cc = center(c);
      c[AX[u]] = c.rot.u; c[AX[v]] = c.rot.v; c[u] = cc[u] - c.rot.u / 2; c[v] = cc[v] - c.rot.v / 2;
    }
    c.rot = null;
  }
  // turn a part to `deg` around `ax`; keeps its centre, nudges it to the nearest free spot if needed
  function setAngle(p, c, ax, deg) {
    const prev = JSON.stringify({ x: c.x, y: c.y, z: c.z, w: c.w, d: c.d, h: c.h, rot: c.rot || null });
    if (c.rot && c.rot.ax !== ax) clearRot(c);
    const [u, v] = PLANE[ax], cc = center(c);
    if (!c.rot) c.rot = { ax, a: 0, u: c[AX[u]], v: c[AX[v]] };
    const A = deg * Math.PI / 180, co = Math.abs(Math.cos(A)), si = Math.abs(Math.sin(A));
    const U = c.rot.u * co + c.rot.v * si, V = c.rot.u * si + c.rot.v * co;
    c.rot.a = deg; c[AX[u]] = U; c[AX[v]] = V; c[u] = cc[u] - U / 2; c[v] = cc[v] - V / 2;
    if (Math.abs(deg) < 0.01) { c[AX[u]] = c.rot.u; c[AX[v]] = c.rot.v; c[u] = cc[u] - c.rot.u / 2; c[v] = cc[v] - c.rot.v / 2; c.rot = null; }
    if (isValid(p, c)) return true;
    const o = { u: c[u], v: c[v] }, offs = [];
    for (let du = -25; du <= 25; du++) for (let dv = -25; dv <= 25; dv++) offs.push([du, dv]);
    offs.sort((a, b) => a[0] * a[0] + a[1] * a[1] - b[0] * b[0] - b[1] * b[1]);
    for (const [du, dv] of offs) { c[u] = o.u + du; c[v] = o.v + dv; if (isValid(p, c)) return true; }
    Object.assign(c, JSON.parse(prev));
    return false;
  }
  // how much shorter a long part makes the product if it is laid at an angle in a plane with spare room
  function diagonalGain(L, t, A) {
    // L: part length, t: its thickness in the plane, A: room available across. Max angle with L·sinθ + t·cosθ ≤ A.
    if (A <= t + 0.5 || L <= t) return null;
    let lo = 0, hi = Math.PI / 2;
    for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (L * Math.sin(m) + t * Math.cos(m) <= A) lo = m; else hi = m; }
    const th = lo, need = L * Math.cos(th) + t * Math.sin(th);
    return { deg: Math.round(th * 180 / Math.PI), need, save: L - need };
  }
  function overlaps(a, b, gap = 0) { return separation(a, b) < gap - 1e-6; }
  function dist(a, b) { const p = center(a), q = center(b); return Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z); }

  /* ── ripple push: move overlapping parts away in the view plane ── */
  function pushOthers(p, movedUid, axes) {
    const comps = p.comps;
    const moved = comps.find(c => c.uid === movedUid);
    if (!moved) return [];
    const pushed = new Set([movedUid]);
    const changed = new Set();
    for (let iter = 0; iter < 40; iter++) {
      let any = false;
      for (const a of comps) {
        if (!pushed.has(a.uid)) continue;
        for (const b of comps) {
          if (b === a || b.uid === movedUid || b.locked) continue;
          if (!overlaps(a, b, GAP)) continue;
          // pick axis (within allowed) with smallest required displacement
          let best = null;
          for (const ax of axes) {
            const k = AX[ax];
            const ac = a[ax] + a[k] / 2, bc = b[ax] + b[k] / 2;
            const dir = bc >= ac ? 1 : -1;
            const need = dir > 0 ? (a[ax] + a[k] + GAP) - b[ax] : (b[ax] + b[k] + GAP) - a[ax];
            if (need > 0 && (!best || need < best.need)) best = { ax, dir, need };
          }
          if (best) { b[best.ax] = round(b[best.ax] + best.dir * best.need); pushed.add(b.uid); changed.add(b.uid); any = true; }
        }
      }
      if (!any) break;
    }
    return [...changed];
  }

  /* ── constrained movement: parts never overlap and never leave the shell ── */
  const EPS = 0.01;
  function overlapOn(c, o, ax) { const k = AX[ax]; return c[ax] < o[ax] + o[k] - EPS && o[ax] < c[ax] + c[k] - EPS; }
  // how far c can move along axis a (signed request) before hitting a wall or another part
  function allowedStep(p, c, a, delta) {
    const orig = c[a], dir = Math.sign(delta), D = Math.abs(delta), st = 0.5;
    const ok = d => { c[a] = orig + dir * d; const r = insideEnv(c, p.env, 0.001) && p.comps.every(o => o === c || separation(c, o) >= -0.001); c[a] = orig; return r; };
    let good = 0;
    for (let d = Math.min(st, D); ; d = Math.min(d + st, D)) {
      if (!ok(d)) { let lo = good, hi = d; for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; if (ok(m)) lo = m; else hi = m; } return dir * lo; }
      good = d; if (d >= D) break;
    }
    return dir * D;
  }
  function allowed(p, c, a, delta) {
    if (Math.abs(delta) < 1e-9) return 0;
    if (isRot(c) || p.comps.some(o => o !== c && isRot(o))) return allowedStep(p, c, a, delta);
    const k = AX[a], dir = Math.sign(delta), I = interior(p.env);
    const [b1, b2] = ['x', 'y', 'z'].filter(q => q !== a);
    let lim = Math.abs(delta);
    p.comps.forEach(o => {
      if (o === c || !overlapOn(c, o, b1) || !overlapOn(c, o, b2)) return;
      const gap = dir > 0 ? o[a] - (c[a] + c[k]) : c[a] - (o[a] + o[k]);
      if (gap >= -EPS) lim = Math.min(lim, Math.max(0, gap));
    });
    if ((p.env.shape !== 'cyl' && p.env.shape !== 'stl') || (p.env.shape === 'cyl' && a === 'z')) {
      const g = dir > 0 ? I[a + '1'] - (c[a] + c[k]) : c[a] - I[a + '0'];
      lim = Math.min(lim, Math.max(0, g));
    } else {
      const orig = c[a];
      c[a] = orig + dir * lim;
      if (!insideEnv(c, p.env, 0.001)) { let lo = 0, hi = lim; c[a] = orig; if (insideEnv(c, p.env, 0.001)) { for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2; c[a] = orig + dir * m; if (insideEnv(c, p.env, 0.001)) lo = m; else hi = m; } lim = lo; } }
      c[a] = orig;
    }
    return dir * lim;
  }
  // move c toward target {x,y,z} along the given axes, sliding along obstacles
  function constrainedMove(p, c, axes, target) {
    const start = { x: c.x, y: c.y, z: c.z };
    let best = null;
    [axes, axes.slice().reverse()].forEach(order => {
      Object.assign(c, start);
      for (let pass = 0; pass < 2; pass++) order.forEach(a => { c[a] += allowed(p, c, a, target[a] - c[a]); });
      const d = axes.reduce((s, a) => s + (target[a] - c[a]) ** 2, 0);
      if (!best || d < best.d - 1e-9) best = { d, x: c.x, y: c.y, z: c.z };
    });
    Object.assign(c, { x: best.x, y: best.y, z: best.z });
    // keep whole millimetres when that stays valid (round toward where the part came from)
    axes.forEach(a => {
      const v = c[a]; if (Math.abs(v - Math.round(v)) < 1e-6) return;
      const cands = [Math.round(v), start[a] < v ? Math.floor(v) : Math.ceil(v)];
      for (const r of cands) { c[a] = r; if (isValid(p, c)) return; }
      c[a] = v;
    });
  }
  // magnet: if a wall or another part is within `th` mm along an axis, slide to touch it
  function snapContact(p, c, axes, th) {
    const snaps = [];
    axes.forEach(a => {
      const plus = allowed(p, c, a, th), minus = allowed(p, c, a, -th);
      const dp = Math.abs(plus), dm = Math.abs(minus);
      if (dp < th - EPS && (dm >= th - EPS || dp <= dm)) { if (dp > EPS) c[a] += plus; snaps.push(a + '+'); }
      else if (dm < th - EPS) { if (dm > EPS) c[a] += minus; snaps.push(a + '-'); }
    });
    return snaps;
  }
  function settle(p) {
    const I = interior(p.env);
    p.comps.filter(c => !c.locked && !(c.face && c.face !== 'any') && c.z > I.z0 + 0.5)
      .sort((a, b) => a.z - b.z)
      .forEach(c => { const before = c.z; constrainedMove(p, c, ['z'], { x: c.x, y: c.y, z: I.z0 }); if (!isValid(p, c)) c.z = before; });
  }
  function isValid(p, c) { return insideEnv(c, p.env, 0.05) && p.comps.every(o => o === c || separation(c, o) >= -0.05); }
  function allValid(p) { return p.comps.every(c => isValid(p, c)); }

  /* ── fit envelope to components ───────────────────────────── */
  function fitEnvelope(p, margin = 2) {
    const cs = p.comps; if (!cs.length || p.env.locked) return;
    const env = p.env, t = env.wall;
    let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
    cs.forEach(c => { x0 = Math.min(x0, c.x); y0 = Math.min(y0, c.y); z0 = Math.min(z0, c.z); x1 = Math.max(x1, c.x + c.w); y1 = Math.max(y1, c.y + c.d); z1 = Math.max(z1, c.z + c.h); });
    // no margin on sides where a part needs to sit against the wall
    const atWall = (axis, side) => cs.some(c => c.face && c.out === axis && (side ? Math.abs((c[axis] + size(c, axis)) - ({ x: x1, y: y1, z: z1 })[axis]) < 0.6 : Math.abs(c[axis] - ({ x: x0, y: y0, z: z0 })[axis]) < 0.6));
    const m = (axis, side) => atWall(axis, side) ? 0 : margin;
    if (env.shape === 'cyl') {
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
      let R = 0;
      cs.forEach(c => [[c.x, c.y], [c.x + c.w, c.y], [c.x, c.y + c.d], [c.x + c.w, c.y + c.d]].forEach(([x, y]) => R = Math.max(R, Math.hypot(x - cx, y - cy))));
      const Dm = round(2 * (R + margin) + 2 * t, 1);
      const dz = t + m('z', 0) - z0;
      const dx = Dm / 2 - cx, dy = Dm / 2 - cy;
      cs.forEach(c => { c.x = round(c.x + dx); c.y = round(c.y + dy); c.z = round(c.z + dz); });
      env.W = env.D = Dm;
      env.H = round(z1 - z0 + m('z', 0) + m('z', 1) + 2 * t, 1);
      return;
    }
    const dx = t + m('x', 0) - x0, dy = t + m('y', 0) - y0, dz = t + m('z', 0) - z0;
    cs.forEach(c => { c.x = round(c.x + dx); c.y = round(c.y + dy); c.z = round(c.z + dz); });
    env.W = round(x1 - x0 + m('x', 0) + m('x', 1) + 2 * t, 1);
    env.D = round(y1 - y0 + m('y', 0) + m('y', 1) + 2 * t, 1);
    env.H = round(z1 - z0 + m('z', 0) + m('z', 1) + 2 * t, 1);
  }

  /* ── auto-arrange (greedy candidate search) ───────────────── */
  function usageFacePenalty(usage, face, partFace) {
    if (partFace === face) return 0;
    if ((usage === 'desk' || usage === 'floor') && face === 'bottom') return 60;
    if (usage === 'wall' && face === 'back') return 60;
    if (usage === 'wearable' && face === 'bottom') return 40;
    return 0;
  }
  function arrange(p, opts = {}) {
    const env = p.env, I = interior(env);
    const usage = p.usage || 'desk';
    const isBattery = c => c.role === 'battery';
    p.comps.forEach(c => { if (!c.locked && c.rot) clearRot(c); }); // auto-arrange works square to the walls
    const placed = p.comps.filter(c => c.locked);
    const todo = p.comps.filter(c => !c.locked);
    const prio = c => (c.face && c.face !== 'any' ? 0 : isBattery(c) || c.weight > 60 ? 1 : c.face === 'any' ? 3 : 2);
    todo.sort((a, b) => prio(a) - prio(b) || (b.w * b.d * b.h) - (a.w * a.d * a.h));
    const overflow = [];
    const iw = I.x1 - I.x0, id = I.y1 - I.y0, ih = I.z1 - I.z0;
    const batteries = () => placed.filter(isBattery);
    const mcu = () => placed.find(c => c.role === 'mcu');

    const feasible = (c) => insideEnv(c, env) && placed.every(o => !overlaps(c, o, GAP));
    const score = (c, faceUsed) => {
      let s = 0;
      const cc = center(c);
      const heavy = isBattery(c) || c.weight > 60;
      s += (c.z - I.z0) * (heavy ? 2.5 : 0.25);
      if (faceUsed) s += usageFacePenalty(usage, faceUsed, c.face);
      if (c.face && c.face !== 'any' && faceUsed !== c.face) s += 80;
      // keep faced parts reasonably centered on their face
      if (faceUsed) {
        const ax = FACES[faceUsed].axis;
        const others = ['x', 'y', 'z'].filter(k => k !== ax);
        others.forEach(k => { const mid = ({ x: (I.x0 + I.x1) / 2, y: (I.y0 + I.y1) / 2, z: (I.z0 + I.z1) / 2 })[k]; s += Math.abs(cc[k] - mid) * (c.cat === 'display' ? 0.5 : 0.08); });
      } else {
        // compact packing toward the origin corner and toward the controller
        s += ((c.x - I.x0) + (c.y - I.y0)) * 0.05;
        const m = mcu(); if (m && c !== m) s += dist(c, m) * 0.06;
      }
      if (c.heat >= 0.5) batteries().forEach(b => { const sp = separation(c, b); if (sp < 10) s += (10 - sp) * 4; });
      if (c.ant) placed.filter(o => isBattery(o) || o.cat === 'motion' || o.role === 'psu').forEach(o => { const sp = separation(c, o); if (sp < 12) s += (12 - sp) * 3; });
      if (isBattery(c)) placed.filter(o => o.heat >= 0.5).forEach(o => { const sp = separation(c, o); if (sp < 10) s += (10 - sp) * 4; });
      if (c.role === 'port' || c.role === 'charger') { const b = batteries()[0]; if (b) s += dist(c, b) * 0.08; }
      return s;
    };

    for (const c of todo) {
      let best = null;
      const tryPos = (dims, x, y, z, faceUsed) => {
        const fl = v => Math.ceil(v - 1e-6); const cand = { x: fl(x), y: fl(y), z: fl(z), w: dims.w, d: dims.d, h: dims.h };
        const probe = Object.assign({}, c, cand, { out: dims.out, perm: dims.perm || c.perm });
        if (!feasible(probe)) return;
        const s = score(probe, faceUsed);
        if (!best || s < best.s) best = { s, x: probe.x, y: probe.y, z: probe.z, dims };
      };
      const faceList = c.face ? (c.face === 'any' ? ['front', 'back', 'left', 'right', 'top', 'bottom'] : [c.face, 'front', 'top', 'back', 'left', 'right', 'bottom'].filter((f, i, a) => a.indexOf(f) === i)) : [];
      for (const f of faceList) {
        const { axis, side } = FACES[f];
        const dims = orientedDims(c, axis);
        const dimsAlt = Object.assign({}, dims); // rotated in-plane alternative
        const rest = ['x', 'y', 'z'].filter(k => k !== axis);
        const t0 = dimsAlt[AX[rest[0]]]; dimsAlt[AX[rest[0]]] = dimsAlt[AX[rest[1]]]; dimsAlt[AX[rest[1]]] = t0;
        dimsAlt.perm = Object.assign({}, dims.perm); dimsAlt.perm[rest[0]] = dims.perm[rest[1]]; dimsAlt.perm[rest[1]] = dims.perm[rest[0]];
        for (const dm of [dims, dimsAlt]) {
          const fixed = side ? Math.floor(({ x: I.x1, y: I.y1, z: I.z1 })[axis] - dm[AX[axis]] + 1e-6) : Math.ceil(({ x: I.x0, y: I.y0, z: I.z0 })[axis] - 1e-6);
          const r0 = rest[0], r1 = rest[1];
          const lo0 = Math.ceil(({ x: I.x0, y: I.y0, z: I.z0 })[r0] - 1e-6), hi0 = Math.floor(({ x: I.x1, y: I.y1, z: I.z1 })[r0] - dm[AX[r0]] + 1e-6);
          const lo1 = Math.ceil(({ x: I.x0, y: I.y0, z: I.z0 })[r1] - 1e-6), hi1 = Math.floor(({ x: I.x1, y: I.y1, z: I.z1 })[r1] - dm[AX[r1]] + 1e-6);
          if (hi0 < lo0 - 0.01 || hi1 < lo1 - 0.01) continue;
          const res = opts.res || 20; const st0 = Math.max(2, (hi0 - lo0) / res), st1 = Math.max(2, (hi1 - lo1) / res);
          const seq = (lo, hi, st) => { const r = []; for (let v = lo; v < hi - 0.01; v += Math.round(st) || 1) r.push(v); r.push(hi); return r; };
          for (const a of seq(lo0, hi0, st0)) for (const b of seq(lo1, hi1, st1)) {
            const pos = {}; pos[axis] = fixed; pos[r0] = a; pos[r1] = b;
            if (env.shape === 'cyl' && axis !== 'z') {
              // curved side wall: slide outward along the radial axis until the far corners touch the circle
              const o = axis === 'x' ? 'y' : 'x';
              const oc = o === 'x' ? I.cx : I.cy, ac = axis === 'x' ? I.cx : I.cy;
              const md = Math.max(Math.abs(pos[o] - oc), Math.abs(pos[o] + dm[AX[o]] - oc));
              if (md > I.R) continue;
              const reach = Math.sqrt(I.R * I.R - md * md);
              pos[axis] = side ? Math.floor(ac + reach - dm[AX[axis]]) : Math.ceil(ac - reach);
            }
            if (isSTL(env)) {
              // free-form shell: walk inward from the bounding box side until the part fits
              const dir = side ? -1 : 1, mid = ({ x: env.W, y: env.D, z: env.H })[axis] / 2;
              let ok = false;
              for (let k = 0; k < 400; k++) {
                const pr = { x: pos.x, y: pos.y, z: pos.z, w: dm.w, d: dm.d, h: dm.h };
                if (insideEnv(pr, env)) { ok = true; break; }
                pos[axis] += dir;
                if ((dir < 0 && pos[axis] + dm[AX[axis]] < mid) || (dir > 0 && pos[axis] > mid)) break;
              }
              if (!ok) continue;
            }
            tryPos(dm, pos.x, pos.y, pos.z, f);
          }
        }
      }
      if (!best) {
        // free placement: extreme points of placed parts + coarse grid
        const pmc = Object.assign({ x: 'w', y: 'd', z: 'h' }, c.perm);
        const dimsList = [{ w: c.w, d: c.d, h: c.h, out: c.out, perm: pmc }, { w: c.d, d: c.w, h: c.h, out: c.out === 'x' ? 'y' : c.out === 'y' ? 'x' : 'z', perm: { x: pmc.y, y: pmc.x, z: pmc.z } }];
        // lay flat: smallest dimension vertical is usually better for stacking
        const sArr = [c.w, c.d, c.h].sort((a, b) => a - b);
        if (c.h !== sArr[0] && !c.face) { const flat = Object.assign({}, c); const ax = c.w === sArr[0] ? 'y' : 'x'; rotate(flat, ax); dimsList.push({ w: flat.w, d: flat.d, h: flat.h, out: flat.out, perm: flat.perm }); }
        const pts = [[I.x0, I.y0, I.z0]];
        placed.forEach(o => {
          pts.push([o.x + o.w + GAP, o.y, o.z], [o.x, o.y + o.d + GAP, o.z], [o.x, o.y, o.z + o.h + GAP],
            [o.x + o.w + GAP, o.y, I.z0], [o.x, o.y + o.d + GAP, I.z0], [o.x + o.w + GAP, I.y0, I.z0], [I.x0, o.y + o.d + GAP, I.z0],
            [o.x + o.w + GAP, I.y0, o.z], [I.x0, o.y + o.d + GAP, o.z], [I.x0, I.y0, o.z + o.h + GAP]);
        });
        const nx = opts.coarse ? 7 : 10, ny = nx, nz = opts.coarse ? 4 : 6;
        for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) for (let k = 0; k <= nz; k++) pts.push([I.x0 + iw * i / nx, I.y0 + id * j / ny, I.z0 + ih * k / nz]);
        if (env.shape === 'cyl') { /* grid covers it; insideEnv filters corners */ }
        for (const dm of dimsList) for (const [x, y, z] of pts) {
          tryPos(dm, x, y, z, null);
        }
      }
      if (best) {
        Object.assign(c, best.dims, { x: best.x, y: best.y, z: best.z });
        placed.push(c);
      } else {
        overflow.push(c);
      }
    }
    // gravity: nothing should hang in mid-air - let every free part settle down onto the floor or onto a part below
    settle(p);
    // parts that found no place are reported back (the app keeps them out of the product)
    if (opts.fit || overflow.length && opts.fitOnOverflow) fitEnvelope(p);
    return { overflow: overflow.map(c => c.uid) };
  }

  /* ── auto-size: grow until everything fits, optionally shrink to the tightest fit ── */
  function fitsWell(p) {
    return p.comps.every(c => insideEnv(c, p.env, 0.3) && (!c.face || touchedFaces(c, p.env).some(f => FACES[f].axis === c.out)));
  }
  function snapshot(p) { return { env: Object.assign({}, p.env), comps: p.comps.map(c => ({ uid: c.uid, x: c.x, y: c.y, z: c.z, w: c.w, d: c.d, h: c.h, out: c.out })) }; }
  function restore(p, s) { Object.assign(p.env, s.env); s.comps.forEach(o => Object.assign(p.comps.find(c => c.uid === o.uid), o)); }
  function autoSize(p, mode = 'compact') {
    const env = p.env, isCyl = env.shape === 'cyl';
    if (env.locked) return arrange(p, {});
    if (isCyl) env.D = env.W;
    let r = arrange(p, { coarse: true, res: 12 });
    let it = 0;
    while (!(r.overflow.length === 0 && fitsWell(p)) && it++ < 14) {
      env.W = round(env.W * 1.15, 1); env.D = isCyl ? env.W : round(env.D * 1.15, 1); env.H = round(env.H * 1.12, 1);
      r = arrange(p, { coarse: true, res: 12 });
    }
    if (mode === 'compact') {
      let good = snapshot(p);
      const dims = isCyl ? ['W', 'H'] : ['W', 'D', 'H'];
      const frozen = new Set();
      for (let k = 0; k < 30 && frozen.size < dims.length; k++) {
        const dim = dims[k % dims.length];
        if (frozen.has(dim)) continue;
        const prev = env[dim];
        const next = round(Math.max(prev * 0.9, prev - 25), 1);
        if (prev - next < 1.5) { frozen.add(dim); continue; }
        env[dim] = next; if (isCyl && dim === 'W') env.D = next;
        const rr = arrange(p, { coarse: true, res: 12 });
        if (rr.overflow.length === 0 && fitsWell(p)) good = snapshot(p);
        else { restore(p, good); frozen.add(dim); }
      }
      restore(p, good);
    }
    // final pass at full resolution; keep it only if it is still valid
    const before = snapshot(p);
    const fin = arrange(p, {});
    if (!(fin.overflow.length === 0 && fitsWell(p))) restore(p, before);
    return { overflow: fin.overflow };
  }

  // Smallest size where every part fits and reaches its wall - computed on a copy, nothing changes
  function minSize(p) {
    if (p.env.shape === 'stl') return { W: p.env.W, D: p.env.D, H: p.env.H, ok: false, stl: true };
    const q = JSON.parse(JSON.stringify({ usage: p.usage, env: p.env, comps: p.comps }));
    q.env.locked = false;
    q.comps.forEach(c => c.locked = false);
    autoSize(q, 'compact');
    return { W: q.env.W, D: q.env.D, H: q.env.H, ok: fitsWell(q) };
  }

  /* ── statistics ───────────────────────────────────────────── */
  function shellWeight(env) {
    const t = env.wall;
    let area;
    if (env.shape === 'cyl') { const r = env.W / 2; area = 2 * Math.PI * r * r + 2 * Math.PI * r * env.H; }
    else area = 2 * (env.W * env.D + env.W * env.H + env.D * env.H);
    return area * t * 1.05e-3; // ABS ≈ 1.05 g/cm³
  }
  function stats(p) {
    const env = p.env, I = interior(env), cs = p.comps;
    const vol = c => c.w * c.d * c.h;
    const used = cs.reduce((s, c) => s + vol(c), 0);
    const S3 = isSTL(env) ? STLV.vol : null;
    const inner = S3 ? S3.innerVol : env.shape === 'cyl' ? Math.PI * I.R * I.R * (I.z1 - I.z0) : (I.x1 - I.x0) * (I.y1 - I.y0) * (I.z1 - I.z0);
    const shell = S3 ? S3.shellVol * 1.05e-3 : shellWeight(env);
    const wComp = cs.reduce((s, c) => s + (+c.weight || 0), 0);
    const total = wComp + shell;
    const sc0 = S3 ? S3.shellCentroid : { x: env.W / 2, y: env.D / 2, z: env.H / 2 };
    const cog = { x: sc0.x * shell, y: sc0.y * shell, z: sc0.z * shell };
    cs.forEach(c => { const cc = center(c); cog.x += cc.x * c.weight; cog.y += cc.y * c.weight; cog.z += cc.z * c.weight; });
    cog.x /= total || 1; cog.y /= total || 1; cog.z /= total || 1;
    const power = cs.reduce((s, c) => s + (+c.power || 0), 0);
    const heat = cs.reduce((s, c) => s + (+c.heat || 0), 0);
    const wh = cs.reduce((s, c) => s + (+c.wh || 0), 0);
    const mains = cs.some(c => c.role === 'psu');
    const runtime = wh && power ? (wh * 0.85) / power : null;
    return { used, inner, fill: inner > 0 ? used / inner : 0, shell, weight: total, wComp, cog, power, heat, wh, runtime, mains,
      outer: S3 ? S3.outerVol : env.shape === 'cyl' ? Math.PI * (env.W / 2) ** 2 * env.H : env.W * env.D * env.H };
  }

  /* ── design-rule feedback ─────────────────────────────────── */
  function nameOf(c, lang) { return lang === 'en' ? c.en : c.he; }
  function analyze(p) {
    const env = p.env, cs = p.comps, usage = p.usage || 'desk';
    const S = stats(p);
    const issues = [];
    const add = (sev, title, why, fix, uids = [], key) => issues.push({ sev, title, why, fix, uids, key });
    const N = (c) => ({ he: c.he, en: c.en });
    const both = (fnHe, fnEn) => ({ he: fnHe, en: fnEn });

    if (!cs.length) return { issues, stats: S, score: null };

    // 1. collisions & clearance
    const tightPairs = [];
    for (let i = 0; i < cs.length; i++) for (let j = i + 1; j < cs.length; j++) {
      const a = cs[i], b = cs[j], sp = separation(a, b);
      if (sp < -0.05) add('error', T(`התנגשות: ${a.he} ↔ ${b.he}`, `Collision: ${a.en} ↔ ${b.en}`),
        T('שני רכיבים תופסים את אותו נפח - זה לא יכול להיבנות.', 'Two parts occupy the same volume - this cannot be built.'),
        T('גררי אחד מהם הצידה או סובבי אותו.', 'Drag one aside or rotate it.'), [a.uid, b.uid], 'collision');
      else if (sp < 1) tightPairs.push([a, b]);
    }
    if (tightPairs.length) add('info', T(`${tightPairs.length} זוגות רכיבים צמודים זה לזה`, `${tightPairs.length} pairs of parts touch each other`),
      T('רכיבים צמודים בלי מרווח: בייצור יש סבולות של חלקי מ״מ, וצריך מקום לחוטים, מחברים ותושבות. ' + tightPairs.slice(0, 4).map(([a, b]) => `${a.he} ↔ ${b.he}`).join(' · '), 'Parts touching with no gap: production has tolerances, and wires, connectors and mounts need room. ' + tightPairs.slice(0, 4).map(([a, b]) => `${a.en} ↔ ${b.en}`).join(' · ')),
      T('בדקי עם המהנדס איפה צמוד זה בסדר ואיפה צריך ~1 מ״מ.', 'Check with the engineer where touching is OK and where ~1 mm is needed.'), [...new Set(tightPairs.flat().map(c => c.uid))], 'tight');
    // 2. outside shell
    cs.forEach(c => { if (!insideEnv(c, env, 0.3)) add('error', T(`חורג מהמעטפת: ${c.he}`, `Outside the shell: ${c.en}`),
      T(`הרכיב יוצא מחוץ לנפח הפנימי (עובי דופן ${env.wall} מ״מ).`, `The part extends beyond the inner volume (wall ${env.wall} mm).`),
      T('הזיזי פנימה, או הגדילי את המוצר / "התאם מעטפת לרכיבים".', 'Move it inside, or enlarge the product / "Fit shell to parts".'), [c.uid], 'outside'); });

    // 3. access to outer faces
    cs.forEach(c => {
      if (!c.face || c.portAt) return;   // a socket set behind the port the designer marked
      const tf = touchedFaces(c, env);
      const facing = tf.filter(f => FACES[f].axis === c.out);
      if (!facing.length) {
        if (tf.length) add('warn', T(`${c.he} צמוד לדופן אבל פונה לכיוון הלא נכון`, `${c.en} touches a wall but faces the wrong way`),
          T('הצד הפעיל (מסך, עדשה, שקע, ציר) צריך לפנות החוצה דרך הדופן - אחרת לא ניתן לראות/ללחוץ/לחבר.', 'The working side (screen, lens, port, shaft) must face out through the wall, otherwise it cannot be seen, pressed or plugged.'),
          T('סובבי את הרכיב (כפתורי הסיבוב בחלון הרכיב).', 'Rotate the part (rotation buttons in the part panel).'), [c.uid], 'facing');
        else add('warn', T(`${c.he} לא נוגע בדופן חיצונית`, `${c.en} is not at an outer wall`),
          T('רכיב זה צריך גישה מבחוץ (לראות, ללחוץ, לחבר, לשמוע, לחוש). רכיב "קבור" בפנים ידרוש מנגנון הארכה/צינור אור - יקר ומסבך.', 'This part needs outside access (to see, press, plug, hear or sense). Burying it means extensions or light-pipes - costly and complex.'),
          T('הצמידי אותו לדופן המתאימה.', 'Place it against the relevant wall.'), [c.uid], 'access');
        return;
      }
      const usedF = facing.includes(c.face) ? c.face : facing[0];
      if (c.face !== 'any' && !facing.includes(c.face)) add('info', T(`${c.he} ב${FACE_NAMES[usedF].he} במקום ב${FACE_NAMES[c.face].he}`, `${c.en} on the ${FACE_NAMES[usedF].en} instead of the ${FACE_NAMES[c.face].en}`),
        T('ההמלצה המקורית הייתה פאה אחרת. זה בסדר אם זו החלטה עיצובית - בדקי שזה עדיין נוח למשתמש.', 'The original suggestion was another face. Fine if it is a design decision - check it still works for the user.'), T('', ''), [c.uid], 'face-pref');
      if (usageFacePenalty(usage, usedF, c.face) >= 40) add('warn', T(`${c.he} פונה ל${FACE_NAMES[usedF].he} - חסום בשימוש`, `${c.en} faces the ${FACE_NAMES[usedF].en} - blocked in use`),
        T(usage === 'wall' ? 'הגב צמוד לקיר.' : usage === 'wearable' ? 'הצד התחתון צמוד לגוף.' : 'התחתית מונחת על השולחן/רצפה.', usage === 'wall' ? 'The back sits against the wall.' : usage === 'wearable' ? 'The underside sits against the body.' : 'The bottom rests on the table/floor.'),
        T('העבירי לפאה אחרת.', 'Move it to another face.'), [c.uid], 'blocked');
    });

    // 4. heat
    const bats = cs.filter(c => c.role === 'battery');
    const hot = cs.filter(c => c.heat >= 0.5);
    hot.forEach(h => bats.forEach(b => { const sp = separation(h, b); if (sp < 8) add('warn', T(`מקור חום ליד הסוללה: ${h.he}`, `Heat source near battery: ${h.en}`),
      T(`${h.he} מפיק כ-${h.heat}W חום ונמצא ${Math.max(0, sp).toFixed(0)} מ״מ מהסוללה. חום מקצר את חיי סוללות ליתיום ומעלה סיכון בטיחותי.`, `${h.en} dissipates ~${h.heat} W and sits ${Math.max(0, sp).toFixed(0)} mm from the battery. Heat shortens lithium battery life and raises safety risk.`),
      T('הרחיקי ל-10 מ״מ לפחות או הוסיפי מחיצה.', 'Keep 10 mm+ apart or add a barrier.'), [h.uid, b.uid], 'heat-bat'); }));
    const fans = cs.filter(c => c.role === 'fan');
    if (S.heat > 8 && !fans.length) add('warn', T(`חום כולל גבוה (${S.heat.toFixed(1)}W) ללא אוורור אקטיבי`, `High total heat (${S.heat.toFixed(1)} W) with no active cooling`),
      T('בקופסה סגורה מעל ~5-8W הטמפרטורה הפנימית עולה מהר. הקליפה עלולה להתחמם מעבר לנוח למגע.', 'In a closed box above ~5-8 W the inside heats up fast and the shell may get uncomfortably hot.'),
      T('הוסיפי מאוורר + פתחי כניסה/יציאה, או צלעות קירור ופתחי אוורור.', 'Add a fan with inlet/outlet openings, or heatsinks and vents.'), hot.map(c => c.uid), 'heat-total');
    else if (S.heat > 2 && !fans.length) add('info', T(`כדאי לתכנן פתחי אוורור (${S.heat.toFixed(1)}W חום)`, `Plan for vents (${S.heat.toFixed(1)} W of heat)`),
      T('פתחים בתחתית ובחלק העליון יוצרים זרימת אוויר טבעית (אוויר חם עולה).', 'Openings at the bottom and top create natural airflow (hot air rises).'),
      T('מקמי את הרכיבים החמים קרוב לפתחים העליונים.', 'Place the hot parts near the upper openings.'), hot.map(c => c.uid), 'vents');
    cs.filter(c => c.note === 'needs-air').forEach(s => hot.forEach(h => { if (h !== s && separation(s, h) < 15) add('warn', T(`${s.he} קרוב למקור חום`, `${s.en} is close to a heat source`),
      T(`החיישן ימדוד את החום של ${h.he} ולא את הסביבה.`, `The sensor will read the heat of ${h.en} rather than the environment.`), T('הרחיקי ל-15 מ״מ+ וקרוב לפתח אוויר.', 'Move 15 mm+ away, near an air opening.'), [s.uid, h.uid], 'sensor-heat'); }));

    // 5. antennas
    const metalM = ['heatsink', 'block', 'loadcell', 'stepper', 'psubox', 'metalbox'];
    const noisy = cs.filter(c => c.role === 'battery' || c.role === 'psu' || (c.cat === 'motion' && !c.role) || metalM.includes(catM(c)));
    cs.filter(c => c.ant).forEach(a => {
      const near = noisy.filter(n => n !== a && separation(a, n) < 8);
      if (near.length) add('warn', T(`אנטנה של ${a.he} חסומה`, `${a.en} antenna is obstructed`),
        T(`מתכת, סוללות ומנועים במרחק פחות מ-8 מ״מ (${near.map(n => n.he).join(', ')}) מחלישים את הקליטה ומקצרים טווח.`, `Metal, batteries and motors within 8 mm (${near.map(n => n.en).join(', ')}) weaken reception and range.`),
        T('הרחיקי, ומקמי את קצה האנטנה ליד דופן פלסטיק.', 'Move them apart and place the antenna end near a plastic wall.'), [a.uid, ...near.map(n => n.uid)], 'antenna');
      if (!touchedFaces(a, env).length && Math.min(...['x', 'y'].map(k => { const I = interior(env); return Math.min(a[k] - I[k + '0'], I[k + '1'] - (a[k] + size(a, k))); })) > 10)
        add('info', T(`${a.he} רחוק מהדופן`, `${a.en} is far from the wall`), T('אנטנה עובדת הכי טוב קרוב לדופן, בלי חלקי מתכת בדרך.', 'Antennas work best close to a (non-metal) wall.'), T('', ''), [a.uid], 'antenna-wall');
    });
    // 6. audio
    cs.filter(c => catG(c) === 'mic').forEach(m => cs.filter(s => s.cat === 'audio' && /^spk/.test(s.catId || '')).forEach(s => { if (separation(m, s) < 20) add('warn', T('מיקרופון קרוב לרמקול', 'Microphone next to speaker'),
      T('המיקרופון יקלוט את הרמקול (הד/פידבק).', 'The mic will pick up the speaker (echo / feedback).'), T('הרחיקי ל-20 מ״מ+ ובפאות שונות.', 'Separate by 20 mm+ on different faces.'), [m.uid, s.uid], 'mic-spk'); }));
    const spks = cs.filter(c => /^spk/.test(c.catId || ''));
    if (spks.length) add('info', T('רמקול צריך חלל אוויר מאחוריו', 'A speaker needs an air cavity behind it'),
      T('צליל איכותי דורש נפח סגור מאחורי הרמקול וחורי גריל מולו; צמוד לרכיבים - נשמע "פח".', 'Good sound needs a sealed volume behind the speaker and grille holes in front; packed tight, it sounds tinny.'),
      T('השאירי מרווח מאחורי הרמקול ושאלי את המהנדס על נפח החלל.', 'Leave space behind it and ask the engineer about cavity volume.'), spks.map(s => s.uid), 'spk-cavity');
    if (spks.length && !cs.some(c => c.role === 'amp')) add('warn', T('רמקול ללא מגבר', 'Speaker without amplifier'),
      T('בקר לא מסוגל להניע רמקול ישירות.', 'A controller cannot drive a speaker directly.'), T('הוסיפי מגבר שמע (למשל MAX98357).', 'Add an audio amplifier (e.g. MAX98357).'), spks.map(s => s.uid), 'amp');

    // 7. battery
    cs.filter(c => /^lipo/.test(c.catId || '')).forEach(b => {
      const tight = cs.filter(o => o !== b && separation(o, b) < 1.5 && separation(o, b) >= -0.05);
      if (tight.length) add('warn', T(`אין מרווח התנפחות לסוללה ${b.he}`, `No swelling room for ${b.en}`),
        T('סוללות LiPo שטוחות מתנפחות מעט לאורך חייהן. לחץ עליהן מסוכן.', 'Flat LiPo pouches swell slightly over their life; pressing on them is dangerous.'),
        T('השאירי ~1.5-2 מ״מ סביבן, במיוחד מעל ומתחת.', 'Leave ~1.5-2 mm around them, especially above and below.'), [b.uid, ...tight.map(t => t.uid)], 'swell');
    });
    // 8. mains
    cs.filter(c => c.role === 'psu').forEach(ps => {
      const near = cs.filter(o => o !== ps && o.cat !== 'power' && separation(o, ps) < 6);
      if (near.length) add('warn', T('רכיבים קרובים מדי לספק המתח הגבוה', 'Parts too close to the mains supply'),
        T('צד ה-230V דורש מרחקי בידוד (creepage/clearance) ומחיצה מהחלק במתח נמוך - דרישת תקן ובטיחות.', 'The 230 V side needs isolation distances (creepage/clearance) and a barrier from low-voltage parts - a safety/standards requirement.'),
        T('הרחיקי 6 מ״מ+ ותכנני מחיצה. חובה מהנדס חשמל.', 'Keep 6 mm+ and plan a barrier. An electrical engineer is a must.'), [ps.uid, ...near.map(n => n.uid)], 'mains');
    });
    // 9. missing essentials
    const has = (fn) => cs.some(fn);
    const consumers = cs.filter(c => c.power > 0);
    const powerSrc = has(c => c.role === 'battery' || c.role === 'psu' || c.role === 'port');
    if (env.locked && cs.some(c => !insideEnv(c, env, 0.3))) add('error', T('המידות הנעולות קטנות מדי לרכיבים', 'The locked size is too small for the parts'),
      T(p.minSize ? `לפי חישוב, הגודל המינימלי שבו כל הרכיבים נכנסים ונגישים הוא בערך ${p.minSize.W}×${p.minSize.D}×${p.minSize.H} מ״מ.` : 'לא כל הרכיבים נכנסים במידות שנעלת.', p.minSize ? `By calculation, the minimum size where all parts fit and stay accessible is about ${p.minSize.W}×${p.minSize.D}×${p.minSize.H} mm.` : 'Not all parts fit in the locked size.'),
      T('בחרי רכיבים קטנים יותר (כפתור "חלופות" ברכיב), או שחררי את הנעילה והגדילי.', 'Pick smaller parts ("Alternatives" in the part panel), or unlock and enlarge.'), cs.filter(c => !insideEnv(c, env, 0.3)).map(c => c.uid), 'locked-small');
    if (consumers.length && !powerSrc) add('error', T('אין מקור כוח', 'No power source'), T('יש רכיבים שצורכים חשמל אבל אין סוללה, ספק או שקע.', 'Parts draw power but there is no battery, supply or input port.'), T('הוסיפי סוללה + מודול טעינה + שקע USB-C, או ספק.', 'Add a battery + charger + USB-C port, or a supply.'), [], 'nopower');
    if (has(c => /^(lipo|cell-1|cell-2|pack-|hold-18650)/.test(c.catId || '')) && !has(c => c.role === 'charger')) add('warn', T('סוללה נטענת בלי מודול טעינה', 'Rechargeable battery with no charger'),
      T('ליתיום חייב מעגל טעינה והגנה ייעודי.', 'Lithium cells need a dedicated charge & protection circuit.'), T('הוסיפי מודול טעינה (TP4056 או פאוורבנק).', 'Add a charger module (TP4056 or power-bank board).'), bats.map(b => b.uid), 'charger');
    if (has(c => c.role === 'charger' && c.catId !== 'qi-rx') && !has(c => c.role === 'port')) add('warn', T('אין שקע טעינה', 'No charging port'), T('מודול טעינה צריך שקע נגיש בדופן.', 'A charger needs an accessible port on a wall.'), T('הוסיפי שקע USB-C בדופן.', 'Add a USB-C port at a wall.'), [], 'port');
    const needDriver = cs.filter(c => c.cat === 'motion' && !c.role && catG(c) !== 'servo' && c.power > 0);
    if (needDriver.length && !has(c => c.role === 'driver')) add('warn', T('מנוע/משאבה בלי דרייבר', 'Motor/pump without a driver'),
      T('בקר לא יכול לספק זרם למנוע ישירות; צריך דרייבר או מתג MOSFET.', 'A controller cannot supply motor current directly; a driver or MOSFET switch is needed.'), T('הוסיפי דרייבר מתאים.', 'Add a matching driver.'), needDriver.map(c => c.uid), 'driver');
    const smart = cs.filter(c => ['display', 'sensor', 'audio', 'comm'].includes(c.cat) || (c.cat === 'light' && !['led-3', 'led-5'].includes(c.catId)));
    if (smart.length && !has(c => c.role === 'mcu')) add('warn', T('אין בקר', 'No controller'), T('מסכים, חיישנים, שמע ותאורה חכמה צריכים בקר שינהל אותם.', 'Displays, sensors, audio and smart lighting need a controller to run them.'), T('הוסיפי בקר (ESP32 / Arduino).', 'Add a controller (ESP32 / Arduino).'), [], 'mcu');
    if (S.wh && !S.mains && S.power > 15) add('warn', T(`צריכת הספק גבוהה לסוללה (${S.power.toFixed(0)}W)`, `High power draw for a battery (${S.power.toFixed(0)} W)`),
      T('חימום, קירור ומנועים חזקים מרוקנים סוללה בדקות.', 'Heating, cooling and strong motors drain a battery in minutes.'), T('שקלי חיבור לחשמל או סוללה גדולה בהרבה.', 'Consider mains power or a much bigger battery.'), [], 'bigpower');
    if (S.runtime != null && S.runtime < 1) add('warn', T(`זמן פעולה קצר: כ-${Math.round(S.runtime * 60)} דקות`, `Short runtime: ~${Math.round(S.runtime * 60)} min`),
      T('בהערכה גסה, כשכל הרכיבים פועלים במקביל.', 'Rough estimate with all parts running at once.'), T('סוללה גדולה יותר, או בדיקה עם המהנדס של מצבי שינה.', 'Bigger battery, or check sleep modes with the engineer.'), bats.map(b => b.uid), 'runtime');
    if (cs.some(c => c.catId === 'gsm')) add('info', T('מודם סלולרי צורך פיקים של 2A', 'Cellular modem draws 2 A peaks'), T('דורש סוללה וקבלים שיכולים לספק פיקים.', 'Needs a battery and capacitors that can deliver peaks.'), T('', ''), [], 'gsm');

    // 10. stability / ergonomics
    const I = interior(env);
    if (usage === 'desk' || usage === 'floor') {
      const m = env.shape === 'cyl' ? env.W / 2 - Math.hypot(S.cog.x - env.W / 2, S.cog.y - env.D / 2) : Math.min(S.cog.x, env.W - S.cog.x, S.cog.y, env.D - S.cog.y);
      const ang = Math.atan2(Math.max(0, m), S.cog.z) * 180 / Math.PI;
      if (ang < 15) add('warn', T(`המוצר עלול ליפול (זווית התהפכות ~${ang.toFixed(0)}°)`, `Product may tip over (~${ang.toFixed(0)}° tip angle)`),
        T('מרכז הכובד גבוה או קרוב מדי לקצה הבסיס.', 'The centre of gravity is high or too close to the edge of the base.'),
        T('הנמיכי את הרכיבים הכבדים (סוללה), הרחיבי בסיס או הוסיפי משקולת.', 'Lower heavy parts (battery), widen the base or add ballast.'), cs.filter(c => c.weight > 20).map(c => c.uid), 'tip');
      else if (S.cog.z > env.H * 0.6) add('info', T('מרכז כובד גבוה', 'High centre of gravity'), T('הרכיבים הכבדים נמצאים בחלק העליון.', 'Heavy parts are in the upper part.'), T('הורידי את הסוללה למטה.', 'Move the battery down.'), cs.filter(c => c.weight > 20).map(c => c.uid), 'cog-high');
    }
    if (usage === 'handheld' && S.weight > 350) add('warn', T(`כבד ליד (${S.weight.toFixed(0)} גרם)`, `Heavy for the hand (${S.weight.toFixed(0)} g)`), T('מוצר כף יד נוח בדרך כלל עד ~200-300 גרם.', 'Handheld products are usually comfortable up to ~200-300 g.'), T('', ''), [], 'heavy-hand');
    if (usage === 'wearable') {
      if (S.weight > 60) add('warn', T(`כבד ללבישה (${S.weight.toFixed(0)} גרם)`, `Heavy to wear (${S.weight.toFixed(0)} g)`), T('מוצר לביש נוח לרוב מתחת ל-~50 גרם.', 'Wearables are usually comfortable below ~50 g.'), T('', ''), [], 'heavy-wear');
      if (hot.length) add('info', T('חום במגע עם העור', 'Heat against the skin'), T('משטח במגע ממושך עם העור צריך להישאר מתחת ל-~41-43°C.', 'Surfaces in long skin contact should stay below ~41-43 °C.'), T('הרחיקי רכיבים חמים מהצד הצמוד לגוף.', 'Keep hot parts away from the body side.'), hot.map(c => c.uid), 'skin');
    }
    // 11. density
    if (S.fill > 0.65) add('warn', T(`צפוף מאוד (${Math.round(S.fill * 100)}% מהנפח)`, `Very dense (${Math.round(S.fill * 100)}% of volume)`),
      T('נפח נוסף נדרש לחוטים, מחברים, ברגים, צלעות חיזוק ודפנות הרכבה. מעל ~50-60% ההרכבה נהיית קשה.', 'Extra volume is needed for wires, connectors, screws, ribs and bosses. Above ~50-60% assembly gets hard.'),
      T('הגדילי מעט את המוצר או החליפי לרכיבים קטנים יותר.', 'Enlarge slightly or pick smaller parts.'), [], 'dense');
    else if (S.fill < 0.12 && cs.length > 1) add('info', T(`הרבה חלל ריק (${Math.round(S.fill * 100)}% מנוצל)`, `Lots of empty space (${Math.round(S.fill * 100)}% used)`),
      T('אם הצורה אינה מחייבת את הגודל - אפשר להקטין את המוצר.', 'If the form does not require this size, the product can shrink.'),
      T('נסי "התאם מעטפת לרכיבים" כדי לראות את הגודל המינימלי.', 'Try "Fit shell to parts" to see the minimum size.'), [], 'empty');
    // 12. wall
    if (env.wall < 1.2) add('warn', T('דופן דקה מדי', 'Wall too thin'), T('בהזרקת פלסטיק דופן מתחת ל-~1.2 מ״מ שבירה וקשה למילוי.', 'In injection moulding, walls below ~1.2 mm are fragile and hard to fill.'), T('2-2.5 מ״מ הוא ערך התחלתי נפוץ.', '2-2.5 mm is a common starting value.'), [], 'wall');
    if (env.wall > 4) add('info', T('דופן עבה', 'Thick wall'), T('דופן עבה מ-4 מ״מ בהזרקה גורמת לשקיעות ועיוותים ומאריכה זמן מחזור.', 'Walls over 4 mm cause sink marks and warping and lengthen cycle time.'), T('', ''), [], 'wall-thick');
    // 13. long wires
    const mcu = cs.find(c => c.role === 'mcu');
    if (mcu) { const far = cs.filter(c => c !== mcu && c.cat !== 'thermal' && c.power > 0 && dist(c, mcu) > 120); if (far.length) add('info', T('חיווט ארוך', 'Long wiring'), T(`${far.map(c => c.he).join(', ')} רחוקים מהבקר (מעל 12 ס״מ). חוטים ארוכים = רעש, עומס והרכבה מסובכת.`, `${far.map(c => c.en).join(', ')} are far from the controller (12 cm+). Long wires mean noise, clutter and harder assembly.`), T('קרבי לבקר אם אפשר.', 'Bring them closer if possible.'), far.map(c => c.uid), 'wires'); }

    const order = { error: 0, warn: 1, info: 2 };
    issues.sort((a, b) => order[a.sev] - order[b.sev]);
    let score = 100;
    issues.forEach(i => score -= i.sev === 'error' ? 15 : i.sev === 'warn' ? 6 : 1);
    return { issues, stats: S, score: Math.max(0, score) };
  }

  const DEFAULT_ENV = {
    wearable: { shape: 'rounded', W: 45, D: 38, H: 16 }, handheld: { shape: 'rounded', W: 70, D: 35, H: 140 },
    desk: { shape: 'box', W: 140, D: 110, H: 90 }, wall: { shape: 'box', W: 150, D: 50, H: 150 },
    floor: { shape: 'box', W: 260, D: 260, H: 400 }, outdoor: { shape: 'box', W: 150, D: 100, H: 100 }
  };
  /* ── offline advisor (no AI): picks parts by function AND by the size of the product ── */
  const DUTY = { wearable: 0.15, handheld: 0.3, desk: 0.3, wall: 0.2, floor: 0.3, outdoor: 0.15 };
  const RUNTIME_H = { wearable: 24, handheld: 8, desk: 8, wall: 48, floor: 8, outdoor: 48 };
  const has5V = id => ['sg90', 'mg90s', 'mg996', 'pump-mini', 'pump-air', 'ring-8', 'ring-12', 'ring-16', 'ring-24', 'strip-10', 'strip-30', 'matrix-8', 'spk-40', 'spk-50', 'spk-57', 'rpi-zero2w', 'rpi-4', 'rpi-5', 'byj48', 'mist-driver', 'pms5003', 'gas', 'lcd-1602', 'hdmi-5', 'hdmi-7', 'tft-35'].includes(id);
  const sortedDims = c => [c.w, c.d, c.h].sort((a, b) => b - a);
  function fitsBox(c, I, frac = 1) { const a = sortedDims(c), b = [I.w * frac, I.d * frac, I.h * frac].sort((x, y) => y - x); return a[0] <= b[0] && a[1] <= b[1] && a[2] <= b[2]; }
  function pickLargest(ids, test) { const ok = ids.map(i => CAT.BY_ID[i]).filter(Boolean).filter(test); ok.sort((a, b) => b.w * b.d - a.w * a.d); return ok[0] || null; }
  function pickSmallest(ids, test) { const ok = ids.map(i => CAT.BY_ID[i]).filter(Boolean).filter(test); ok.sort((a, b) => a.w * a.d * a.h - b.w * b.d * b.h); return ok[0] || null; }

  /* ── clarifying questions: ask instead of guessing ── */
  const FUNC_KW = { light: 'אור light', sound: 'רמקול speaker', display: 'מסך display', presence: 'חיישן תנועה motion', motor: 'מנוע motor', liquid: 'משאבה pump', mist: 'ערפל mist', heat: 'חימום heat', cool: 'מאוורר fan', env: 'טמפרטורה temperature', camera: 'מצלמה camera', buttons: 'כפתור button', weigh: 'שקילה scale' };
  const RX = {
    func: /אור|תאור|מנור|לד|light|lamp|led|רמקול|צליל|שמע|מוזיק|speaker|sound|music|מסך|תצוגה|display|screen|תנועה|נוכחות|motion|presence|מנוע|גלגל|motor|wheel|משאב|מים|נוזל|pump|water|ערפל|אדים|mist|חימום|מחמם|heat|מאוורר|קירור|fan|cool|טמפרטור|לחות|temperature|humidity|מצלמ|camera|כפתור|button|שקיל|משקל|scale|weigh|זמזם|buzz|רטט|vibrat|gps|nfc|שעון|clock|מרחק|distance|דופק|heart|עציץ|plant/i,
    battery: /נטען|נטענ|טעינ|סולל|אלחוטי|נייד|נישא|portable|rechargeable|battery|cordless/i,
    plug: /חשמל|שקע|תקע|230|כבל|mains|plug|outlet|usb|מטען|charger|adapter/i,
    conn: /wifi|ווי.?פיי|אינטרנט|internet|ענן|cloud|אפליקצי|app\b|טלפון|phone|בלוטות|bluetooth|ble\b|שלט|remote|לא מתחבר|ללא חיבור|offline|standalone/i,
    display: /מסך|תצוגה|display|screen/i, displayKind: /מגע|touch|דיו|e-?ink|e-?paper|צבע|גרפ|תמונה|color|graphic|image|ספרות|שעה|digits|clock|טקסט|text|oled|tft|lcd/i,
    light: /אור|תאור|מנור|לד|light|lamp|led|glow/i, lightKind: /צבע|rgb|טבעת|פס|ring|strip|לבן|חזק|פנס|white|bright|torch|נורית|חיווי|indicator|ambient|אווירה/i,
    sound: /רמקול|צליל|שמע|מוזיק|קול|speaker|music|audio|sound/i, soundKind: /מוזיק|music|שיר|song|דיבור|קולי|הקלטות|voice|speech|התראה|צפצו|beep|alert|alarm|podcast|רדיו|radio/i,
    runtime: /שעות|יום|ימים|שבוע|חודש|hours|day|week|month|year|שנה/i
  };
  const Q = (id, he, en, opts, multi) => ({ id, q: { he, en }, opts: opts.map(([v, h, e]) => ({ v, he: h, en: e })), multi: !!multi });
  function needsInfo(input) {
    const A = input.answers || {}, txt = [input.desc, input.name].join(' ') + ' ' + [].concat(A.func || []).map(v => FUNC_KW[v] || '').join(' ');
    const has = wordMatcher(txt), usage = input.usage || 'desk', out = [];
    if (!has(RX.func) && !A.func) out.push(Q('func', 'מה המוצר עושה בפועל? (אפשר לבחור כמה)', 'What does the product actually do? (pick all that apply)', [
      ['light', 'מאיר / תאורה', 'Gives light'], ['sound', 'משמיע צלילים / מוזיקה', 'Plays sound / music'], ['display', 'מציג מידע על מסך', 'Shows info on a screen'],
      ['presence', 'מזהה אנשים / תנועה', 'Detects people / motion'], ['motor', 'משהו בו זז (מנוע)', 'Something moves (motor)'], ['liquid', 'שואב / מזרים נוזל', 'Pumps liquid'],
      ['mist', 'מפיק אדים / ערפל', 'Makes mist'], ['heat', 'מחמם', 'Heats'], ['cool', 'מאוורר / מקרר', 'Fans / cools'], ['env', 'מודד טמפרטורה / לחות', 'Measures temperature / humidity'],
      ['camera', 'מצלם', 'Takes pictures'], ['weigh', 'שוקל', 'Weighs'], ['buttons', 'רק כפתורים ונוריות', 'Just buttons and lights']], true));
    if ((input.power || 'auto') === 'auto' && !A.power && !has(RX.battery) && !has(RX.plug) && !['wearable', 'handheld'].includes(usage)) out.push(Q('power', 'מאיפה המוצר מקבל חשמל?', 'Where does the product get power from?', [
      ['battery', 'סוללה נטענת (נייד, בלי כבל)', 'Rechargeable battery (no cable)'], ['usb', 'כבל USB-C ממטען רגיל', 'USB-C cable from a normal charger'], ['mains', 'כבל חשמל ישיר לשקע (230V)', 'Mains cable to the wall (230V)']]));
    const willBattery = A.power === 'battery' || input.power === 'battery' || (!A.power && (has(RX.battery) || ['wearable', 'handheld'].includes(usage)));
    if (willBattery && !A.runtime && !has(RX.runtime)) out.push(Q('runtime', 'כמה זמן הוא צריך לעבוד בין טעינות?', 'How long should it run between charges?', [
      ['4', 'כמה שעות', 'A few hours'], ['24', 'יום שלם', 'A full day'], ['168', 'שבוע', 'A week'], ['720', 'חודש ומעלה', 'A month or more']]));
    if (!A.conn && !has(RX.conn) && (has(RX.func) || A.func)) out.push(Q('conn', 'האם המוצר מתחבר לטלפון או לאינטרנט?', 'Does the product connect to a phone or the internet?', [
      ['ble', 'כן - לאפליקציה בטלפון (בלוטות׳)', 'Yes - to a phone app (Bluetooth)'], ['wifi', 'כן - לאינטרנט / בית חכם (Wi-Fi)', 'Yes - internet / smart home (Wi-Fi)'], ['none', 'לא - עובד לבד', 'No - works on its own']]));
    if ((has(RX.display) || [].concat(A.func || []).includes('display')) && !A.display && !has(RX.displayKind)) out.push(Q('display', 'מה המסך צריך להציג?', 'What should the screen show?', [
      ['digits', 'מספרים / שעה בלבד', 'Just numbers / time'], ['text', 'טקסט ואייקונים פשוטים', 'Simple text and icons'], ['color', 'גרפיקה צבעונית / תמונות', 'Colour graphics / images'],
      ['touch', 'מסך מגע', 'Touchscreen'], ['epd', 'מידע שמתחלף לאט, חסכוני מאוד (דיו אלקטרוני)', 'Slow-changing info, very low power (e-paper)']]));
    if ((has(RX.light) || [].concat(A.func || []).includes('light')) && !A.light && !has(RX.lightKind)) out.push(Q('light', 'איזה סוג אור?', 'What kind of light?', [
      ['color', 'אור צבעוני / אווירה', 'Coloured / ambient light'], ['white', 'אור לבן חזק (לתאורה אמיתית)', 'Strong white light (real lighting)'], ['indicator', 'נורית חיווי קטנה', 'Small indicator light']]));
    if ((has(RX.sound) || [].concat(A.func || []).includes('sound')) && !A.sound && !has(RX.soundKind)) out.push(Q('sound', 'איזה צליל?', 'What kind of sound?', [
      ['beep', 'צפצופים והתראות', 'Beeps and alerts'], ['voice', 'דיבור / צלילים קצרים', 'Voice / short sounds'], ['music', 'מוזיקה באיכות טובה', 'Good-quality music']]));
    return out;
  }

  function offlineSuggest(input) {
    const A = input.answers || {};
    if (A.power && (!input.power || input.power === 'auto')) input = Object.assign({}, input, { power: A.power });
    const ansTxt = [].concat(A.func || []).map(v => FUNC_KW[v] || '').join(' ')
      + (A.display === 'touch' ? ' מסך מגע touch' : A.display === 'epd' ? ' מסך דיו e-ink' : A.display === 'color' ? ' מסך צבעוני color' : A.display === 'digits' ? ' מסך ספרות digits' : A.display ? ' מסך' : '')
      + (A.light === 'white' ? ' אור חזק bright' : A.light === 'indicator' ? ' נורית' : A.light === 'color' ? ' אור צבעוני' : '')
      + (A.sound === 'music' ? ' מוזיקה music' : A.sound === 'voice' ? ' רמקול קול' : A.sound === 'beep' ? ' זמזם' : '')
      + (A.conn === 'wifi' ? ' wifi' : A.conn === 'ble' ? ' אפליקציה app' : '');
    const txt = [input.desc, input.name, ansTxt].join(' ');
    const has = wordMatcher(txt);
    const usage = input.usage || 'desk';
    const env = Object.assign({ wall: 2, radius: 8, shape: 'box' }, input.env || DEFAULT_ENV[usage] || DEFAULT_ENV.desk);
    if (env.shape === 'cyl') env.D = env.W;
    const t = env.wall;
    const kI = env.shape === 'stl' ? 0.62 : 1; // free-form shells: assume a smaller inscribed box
    const I = { w: (env.W - 2 * t) * kI, d: (env.D - 2 * t) * kI, h: (env.H - 2 * t) * kI };
    const front = { a: I.w, b: I.h }, top = { a: I.w, b: I.d };
    const dispFace = usage === 'wearable' || (I.h < Math.min(I.w, I.d) * 0.6) ? top : front; // flat products show the screen on top
    const small = usage === 'wearable' || Math.min(I.w, I.d, I.h) < 22 || I.w * I.d * I.h < 60000;
    const big = I.w * I.d * I.h > 1.5e6;
    const parts = []; // [id, reasonHe, reasonEn]
    const add = (id, he, en) => { if (id && CAT.BY_ID[id] && !parts.some(p => p[0] === id && !/-dup/.test(he))) parts.push([id, he, en]); };
    const fmtD = c => `${c.w}×${c.d}`;

    /* display */
    if (has(/מסך|תצוגה|display|screen|שעה|time|clock/i) && !has(/ללא מסך|בלי מסך|no screen/i)) {
      let pool = ['oled-091', 'oled-096', 'oled-13', 'oled-15', 'round-128', 'tft-18', 'ips-20', 'tft-24', 'tft-28', 'tft-35', 'hdmi-5', 'hdmi-7'];
      let kind = 'oled';
      if (has(/מגע|touch/i)) { pool = ['tft-24', 'tft-28', 'tft-35', 'hdmi-5', 'hdmi-7']; kind = 'touch'; }
      else if (has(/דיו|e-?ink|e-?paper|נייר/i)) { pool = ['epd-154', 'epd-213', 'epd-29', 'epd-42']; kind = 'epd'; }
      else if (has(/עגול|round|circular/i) || (env.shape === 'cyl' && !has(/תמונה|גרפ|video|image/i))) { pool = ['round-128', 'oled-096', 'oled-13']; kind = 'round'; }
      else if (has(/שעה|ספרות|digits|clock|timer|טיימר/i) && !has(/צבע|תמונה|color|image/i)) { pool = ['seg-tm1637', 'oled-096', 'oled-13', 'oled-15']; kind = 'digits'; }
      else if (A.display === 'text' || !has(/צבע|תמונה|גרפ|color|image|graphic|video/i)) pool = ['oled-091', 'oled-096', 'oled-13', 'oled-15'];
      else pool = ['tft-18', 'ips-20', 'tft-24', 'tft-28', 'tft-35', 'round-128'];
      const best = pickLargest(pool, c => c.w <= dispFace.a * 0.8 && c.d <= dispFace.b * 0.8 && c.h <= (dispFace === top ? I.h : I.d) * 0.6) || pickSmallest(pool, () => true);
      add(best.id, `נבחר המסך הגדול ביותר שנכנס ב${dispFace === top ? 'משטח העליון' : 'חזית'} (${fmtD(best)} מ״מ מתוך ${Math.round(dispFace.a)}×${Math.round(dispFace.b)})${kind === 'epd' ? '; דיו אלקטרוני צורך חשמל רק כשהתמונה מתחלפת' : kind === 'round' ? '; מסך עגול מתאים לצורה הגלילית' : ''}`,
        `Largest display that fits the ${dispFace === top ? 'top' : 'front'} (${fmtD(best)} mm on a ${Math.round(dispFace.a)}×${Math.round(dispFace.b)} face)${kind === 'epd' ? '; e-paper only uses power when the image changes' : kind === 'round' ? '; a round display suits the cylindrical form' : ''}`);
    }
    /* light */
    if (has(/אור|תאור|מנור|לד|light|lamp|led|glow|נורה/i)) {
      if (A.light === 'indicator') add('led-rgb', 'נורית חיווי RGB קטנה', 'Small RGB indicator LED');
      else if (A.light === 'white') { add('cob-3w', 'לד הספק לבן לאור חזק - צריך צלע קירור ופתחי אוורור', 'White power LED for strong light - needs a heatsink and vents'); }
      else if (has(/פס|strip|לאורך|קו אור|edge/i)) {
        const st = I.w > 200 ? 'strip-30' : 'strip-10';
        add(st, 'פס לדים חכם לאורך המוצר - כל נורה בצבע משלה', 'Addressable LED strip along the product');
      } else if (has(/מטריצ|פיקסל|matrix|pixel|אנימצ/i)) add('matrix-8', 'מטריצת לדים לאנימציות ותצוגה', 'LED matrix for animations');
      else {
        const ring = pickLargest(['ring-8', 'ring-12', 'ring-16', 'ring-24'], c => c.w <= Math.min(top.a, top.b) * 0.85);
        if (ring) add(ring.id, `טבעת הלדים הגדולה ביותר שנכנסת במשטח העליון (Ø${ring.w} מ״מ) - אור צבעוני ואחיד`, `Largest LED ring that fits the top face (Ø${ring.w} mm) - even coloured light`);
        else add('led-rgb', 'נורת RGB חכמה - אין מקום לטבעת', 'Single smart RGB LED - no room for a ring');
      }
      if (A.light !== 'white' && A.light !== 'indicator' && has(/חזק|הספק|פנס|flashlight|bright|torch/i)) add('cob-3w', 'לד הספק לאור חזק - צריך צלע קירור', 'Power LED for strong light - needs a heatsink');
    }
    /* audio */
    if (A.sound !== 'beep' && has(/רמקול|צליל|מוזיק|שמע|קול|speaker|music|audio|sound|podcast|רדיו|radio/i) && !has(/מיקרופון בלבד/i)) {
      const minFace = Math.min(front.a, front.b, top.a, top.b);
      const spk = pickLargest(A.sound === 'voice' ? ['spk-20', 'spk-28'] : ['spk-20', 'spk-28', 'spk-40', 'spk-50', 'spk-57'], c => c.w <= minFace * 0.65 && c.h <= Math.max(I.d, I.h) * 0.45) || CAT.BY_ID['spk-20'];
      add(spk.id, `הרמקול הגדול ביותר שמתאים לגודל המוצר (Ø${spk.w} מ״מ) - רמקול גדול יותר = בס ועוצמה טובים יותר`, `Largest speaker that suits the product size (Ø${spk.w} mm) - bigger means better bass and volume`);
      add(has(/קבצ|mp3|הקלטות|sd/i) ? 'mp3' : 'amp-max98357', 'מגבר שמע - בקר לא יכול להניע רמקול ישירות', 'Audio amplifier - a controller cannot drive a speaker directly');
    } else if (has(/זמזם|צפצו|התראה|beep|buzz|alarm|alert|צליל התראה/i)) add('buzzer', 'זמזם קטן להתראות', 'Small buzzer for alerts');
    if (has(/מיקרופון|הקלט|פקודות קול|קולי|mic|record|voice/i)) add('mic-i2s', 'מיקרופון דיגיטלי - פחות רעש מאנלוגי', 'Digital microphone - less noise than analogue');
    /* input */
    if (has(/חוגה|knob|dial|rotary|עוצמ|volume|ווליום|כיוונון/i)) add('encoder', 'בורר סיבובי ללא סוף + לחיצה - מתאים לעוצמה ולתפריטים', 'Endless rotary encoder with push - good for volume and menus');
    if (has(/כפתור|לחצן|button|press/i)) add(usage === 'desk' && big ? 'tact-12' : 'tact-6', 'כפתור לחיצה', 'Push button');
    if (has(/מתג|הדלקה|כיבוי|on.?off|switch/i)) add('slide-sw', 'מתג הפעלה/כיבוי - מנתק את הסוללה לגמרי', 'Power switch - fully disconnects the battery');
    if (has(/חיישן מגע|כפתור מגע|לחצן מגע|משטח מגע|קיבולי|touch sensor|touch button|capacitive/i)) add('touch-pad', 'חיישן מגע - עובד דרך פלסטיק דק (עד ~2 מ״מ)', 'Touch sensor - works through thin plastic (~2 mm)');
    if (has(/ג׳ויסטיק|גויסטיק|joystick/i)) add('joystick', 'ג׳ויסטיק לשליטה', 'Joystick for control');
    if (has(/שלט רחוק|remote control|\bIR\b/)) add('ir-rx', 'מקלט לשלט רחוק אינפרא-אדום', 'Infrared remote receiver');
    /* sensors */
    if (has(/נוכחות|יושב|נמצא בחדר|presence|occupan/i)) add('radar-ld2410', 'חיישן מכ״ם mmWave - מזהה גם אדם שיושב בלי לזוז, ועובד מאחורי פלסטיק (בלי חלון)', 'mmWave radar - detects even a still person and works behind plastic (no window)');
    else if (has(/תנועה|מתקרב|motion|approach|pir/i)) {
      if (small) add('pir-mini', 'חיישן תנועה PIR זעיר - צריך פתח קטן בדופן', 'Tiny PIR motion sensor - needs a small opening');
      else add('pir', 'חיישן תנועה PIR עם עדשת כיפה - טווח ~5-7 מ׳', 'PIR motion sensor with dome lens - ~5-7 m range');
    }
    if (has(/מרחק|קרבה|distance|proximity|גובה מים|level/i)) add(has(/מים|level|רחוק|far/i) ? 'ultrasonic' : 'tof', 'חיישן מרחק', 'Distance sensor');
    if (has(/טמפרטור|לחות|מזג|temperature|humidity|weather|climate/i)) add('bme280', 'חיישן טמפרטורה/לחות/לחץ זעיר - צריך גישה לאוויר ורחוק מחום', 'Tiny temp/humidity/pressure sensor - needs air access, away from heat');
    if (has(/co2|פחמן דו|אוורור החדר|air quality|איכות אוויר|זיהום/i)) add(has(/אבק|חלקיק|pm2|dust/i) ? 'pms5003' : 'scd40', 'חיישן איכות אוויר - צריך פתחי זרימה', 'Air-quality sensor - needs airflow openings');
    if (has(/מצלמ|צילום|camera|photo|vision|זיהוי פנים|face/i)) { /* handled by controller choice */ }
    if (has(/שקיל|משקל|scale|weigh/i)) { if (big) { add('loadcell-50', 'תאי עומס ברגליות - לשקילה של חפצים כבדים', 'Load-cell feet for heavier weighing'); } else add('loadcell', 'תא עומס לשקילה', 'Load cell for weighing'); add('hx711', 'מגבר לתא העומס', 'Load-cell amplifier'); }
    if (has(/מיקום|ניווט|gps|location|track/i)) add('gps', 'GPS - צריך "לראות שמיים", בחלק העליון', 'GPS - needs a view of the sky, top side');
    if (has(/nfc|תג|tag|rfid|כרטיס/i)) add('nfc', 'קורא NFC - טווח 2-5 ס״מ, מאחורי פלסטיק דק', 'NFC reader - 2-5 cm range behind thin plastic');
    if (has(/שעון|תזכורת|תזכורות|לוח זמנים|שעה מדויקת|clock|remind|schedul|alarm/i)) add('rtc', 'שעון זמן אמת עם סוללת גיבוי - שומר שעה גם בלי חשמל', 'Real-time clock with backup cell - keeps time without power');
    if (has(/דופק|heart|pulse/i)) add('heartrate', 'חיישן דופק - חייב מגע עם העור', 'Heart-rate sensor - must touch the skin');
    if (has(/עציץ|צמח|אדמה|plant|soil/i)) add('soil', 'חיישן לחות אדמה קיבולי - לא מחליד', 'Capacitive soil probe - does not corrode');
    if (has(/אחסון|תיעוד|רישום נתונים|storage|logging|sd card/i)) add('sd', 'כרטיס זיכרון לשמירת נתונים', 'Memory card for data');
    if (has(/תנוח|נפילה|הטיה|צעדים|tilt|steps|orientation|fall|gesture/i)) add('imu', 'חיישן תאוצה וסיבוב', 'Motion / tilt sensor');
    /* motion & fluids */
    if (has(/גלגל|נוסע|רובוט|wheel|drive|robot|car/i)) {
      const mot = I.w > 90 && I.d > 70 ? 'tt-motor' : 'n20';
      add(mot, `מנוע גיר להנעה (${mot === 'n20' ? 'קטן - מתאים למוצר קומפקטי' : 'TT - זול וחזק, עם גלגלים סטנדרטיים'})`, `Gear motor for driving (${mot === 'n20' ? 'small - for a compact product' : 'TT - cheap and strong, standard wheels'})`);
      parts.push([mot, 'מנוע שני (ימין/שמאל) -dup', 'Second motor (left/right)']);
      add('drv8833', 'דרייבר כפול לשני המנועים', 'Dual driver for both motors');
    } else if (has(/מסתובב|סיבוב איטי|פלטה|turntable|rotat|spin/i)) {
      if (big && has(/מדויק|precise|כבד|heavy/i)) { add('nema17', 'מנוע צעד לסיבוב מדויק וחזק', 'Stepper for precise, strong rotation'); add('tmc2209', 'דרייבר שקט למנוע צעד', 'Silent stepper driver'); }
      else { add('byj48', 'מנוע צעד קטן וזול לסיבוב איטי ומדויק', 'Small cheap stepper for slow precise rotation'); add('uln2003', 'דרייבר למנוע הצעד', 'Stepper driver board'); }
    }
    if (has(/מכסה|זרוע|פתיחה|נפתח|servo|lid|arm|opens/i)) add(has(/כבד|חזק|heavy|strong/i) ? 'mg996' : 'sg90', 'מנוע סרוו לתנועה בזווית (פתיחה/סגירה)', 'Servo for angular motion (open/close)');
    if (has(/רטט|vibrat|haptic/i)) add('vib-coin', 'מנוע רטט שטוח למשוב מגע', 'Flat vibration motor for haptic feedback');
    if (has(/ערפל|אדים|מפזר|לחלוח|diffus|mist|humidif|aroma|ארומ|ריח/i)) {
      add('mist-disc', 'דיסק ערפול אולטרסוני - הופך מים/שמן לאדים קרים', 'Ultrasonic mist disc - turns water/oil into cool mist');
      add('mist-driver', 'כרטיס הפעלה לדיסק', 'Driver board for the disc');
    } else if (has(/מינון|טפטוף|מדויק|dose|dosing|peristaltic/i)) add('pump-peri', 'משאבה פריסטלטית - מינון מדויק, הנוזל לא נוגע במשאבה', 'Peristaltic pump - precise dosing, liquid never touches the pump');
    else if (has(/משאב|מים|השקי|נוזל|מזיג|pump|water|liquid|irrigat|dispens|pour/i)) {
      add(big ? 'pump-r385' : 'pump-mini', big ? 'משאבת ממברנה - שואבת עצמית, לא צריכה להיות במים' : 'משאבה טבולה זעירה - יושבת בתוך המיכל', big ? 'Diaphragm pump - self-priming, sits outside the water' : 'Tiny submersible pump - sits inside the tank');
    }
    const heatTxt = has(/חימום|מחמם|לחמם|גוף חימום|heater|heating|heat(?!sink)/i) && !has(/לא מתחמם|without heat|אור חם|warm light/i);
    if (heatTxt) {
      if (small || usage === 'wearable' || usage === 'handheld') add('heat-film', 'משטח חימום דק - חום עדין מסוללה/USB', 'Thin heater film - gentle heat from battery/USB');
      else add('ptc', 'גוף חימום PTC - מגביל את עצמו, בטוח יותר מסליל', 'PTC heater - self-limiting, safer than a coil');
    }
    if (has(/מאוורר|קירור|אוורור|fan|cool|vent|מזגן/i)) {
      const minSide = Math.min(front.a, front.b, I.d);
      const fan = pickLargest(['fan-25', 'fan-30', 'fan-40', 'fan-50', 'fan-60', 'fan-80', 'fan-120'], c => c.w <= minSide * 0.8) || CAT.BY_ID['fan-25'];
      add(fan.id, `המאוורר הגדול ביותר שנכנס (${fan.w} מ״מ) - מאוורר גדול ושקט עדיף על קטן ומהיר`, `Largest fan that fits (${fan.w} mm) - big & slow is quieter than small & fast`);
    }
    /* drivers for loads that need switching */
    const ids0 = parts.map(p => p[0]);
    if (ids0.some(i => ['pump-mini', 'pump-r385', 'pump-peri', 'pump-air', 'ptc', 'heat-film', 'vib-coin', 'cob-3w', 'solenoid'].includes(i)) && !ids0.some(i => ['mosfet', 'drv8833', 'tb6612', 'relay-1'].includes(i)))
      add('mosfet', 'מתג MOSFET - מאפשר לבקר להדליק משאבה/חימום/רטט', 'MOSFET switch - lets the controller drive the pump/heater/vibration');

    /* controller */
    const needCam = has(/מצלמ|צילום|camera|photo|vision|זיהוי פנים|face/i);
    const needCompute = has(/בינה|AI\b|למידה|וידאו|video|hdmi|linux|דפדפן|browser|זיהוי קולי מקומי/i) || ids0.some(i => /^hdmi/.test(i));
    const wantsWifi = has(/wifi|ווי.?פיי|אינטרנט|internet|ענן|cloud|אפליקצי|app|טלפון|phone|שלט מהנייד|smart|חכמ/i);
    let mcu;
    if (needCompute) mcu = I.w > 90 && I.d > 62 && I.h > 22 ? 'rpi-5' : 'rpi-zero2w';
    else if (needCam) mcu = fitsBox(CAT.BY_ID['esp32-cam'], I, 0.9) && !small ? 'esp32-cam' : 'xiao-s3-sense';
    else if (usage === 'wearable' && !has(/wifi|ווי.?פיי|אינטרנט|internet/i)) mcu = 'xiao-nrf52840';
    else if (A.conn === 'none') mcu = 'rp2040-zero';
    else mcu = 'esp32c3-supermini';
    add(mcu, ({
      'rpi-5': 'מחשב Raspberry Pi 5 - נדרש לעיבוד כבד (וידאו/AI/מסך HDMI). צורך הרבה חשמל ומתחמם',
      'rpi-zero2w': 'מחשב Raspberry Pi Zero 2 W - לינוקס בגודל קטן, לעיבוד כבד יחסית',
      'esp32-cam': 'ESP32-CAM - בקר עם מצלמה ו-Wi-Fi בכרטיס אחד',
      'xiao-s3-sense': 'XIAO ESP32-S3 Sense - בקר זעיר עם מצלמה ומיקרופון',
      'xiao-nrf52840': 'XIAO nRF52840 - בלוטות׳ בצריכה נמוכה מאוד, מתאים ללביש עם סוללה קטנה',
      'esp32c3-supermini': `ESP32-C3 SuperMini - בקר זעיר (22.5×18 מ״מ) עם Wi-Fi ובלוטות׳${wantsWifi ? ' לחיבור לאפליקציה' : ''}`,
      'rp2040-zero': 'RP2040-Zero - בקר זעיר בלי אלחוט, כי המוצר עובד לבד (פשוט וחסכוני יותר)'
    })[mcu], ({
      'rpi-5': 'Raspberry Pi 5 - needed for heavy processing (video/AI/HDMI). Power-hungry and runs warm',
      'rpi-zero2w': 'Raspberry Pi Zero 2 W - small Linux computer for heavier processing',
      'esp32-cam': 'ESP32-CAM - controller with camera and Wi-Fi on one board',
      'xiao-s3-sense': 'XIAO ESP32-S3 Sense - tiny controller with camera and mic',
      'xiao-nrf52840': 'XIAO nRF52840 - ultra-low-power Bluetooth, ideal for wearables',
      'esp32c3-supermini': `ESP32-C3 SuperMini - tiny controller (22.5×18 mm) with Wi-Fi and Bluetooth${wantsWifi ? ' for the app' : ''}`,
      'rp2040-zero': 'RP2040-Zero - tiny controller without radio, since the product works on its own'
    })[mcu]);
    parts.unshift(parts.pop());

    /* user-specified parts */
    const known = (input.known || []).map(k => custom(k.name, k.w, k.d, k.h, { reason: T('רכיב שהגדרת', 'Part you specified'), face: k.face || null }));

    /* power */
    const idsNow = parts.map(p => p[0]);
    const loadW = idsNow.reduce((s, i) => s + (CAT.BY_ID[i].power || 0), 0) + known.reduce((s, k) => s + (k.power || 0), 0);
    const need5V = idsNow.some(has5V);
    const wantsBattery = input.power === 'battery' || (input.power !== 'mains' && input.power !== 'usb' &&
      (['handheld', 'wearable', 'outdoor'].includes(usage) || has(/נטען|נטענ|טעינ|סולל|אלחוטי|נייד|נישא|portable|rechargeable|battery|cordless|wireless/i)));
    let powerMode = wantsBattery ? 'battery' : input.power === 'mains' || loadW > 12 ? 'mains' : 'usb';
    if (powerMode === 'battery' && loadW > 25) powerMode = 'mains';
    const powerParts = [];
    const used = idsNow.reduce((s, i) => { const c = CAT.BY_ID[i]; return s + c.w * c.d * c.h; }, 0);
    const freeVol = I.w * I.d * I.h - used;
    if (powerMode === 'battery') {
      const needWh = loadW * (DUTY[usage] || 0.3) * (+A.runtime || RUNTIME_H[usage] || 8) / 0.85;
      const flatFirst = small || usage === 'wearable' || usage === 'handheld' || Math.min(I.w, I.d, I.h) < 20;
      let pool = flatFirst ? ['lipo-301230', 'lipo-402030', 'lipo-503035', 'lipo-523450', 'lipo-603450', 'lipo-103450', 'lipo-104050', 'lipo-906090']
        : ['cell-18650', 'cell-21700', 'pack-18650-2p', 'lipo-603450', 'lipo-103450', 'lipo-104050', 'lipo-906090', 'cell-26650'];
      const fitsBat = c => fitsBox(c, I, 0.92) && c.w * c.d * c.h <= Math.max(freeVol * 0.55, 0);
      let bat = pickSmallest(pool, c => c.wh >= needWh && fitsBat(c));
      let shortRun = false;
      if (!bat) { const ok = pool.map(i => CAT.BY_ID[i]).filter(fitsBat).sort((a, b) => b.wh - a.wh); bat = ok[0] || CAT.BY_ID[pool[0]]; shortRun = true; }
      const hrs = loadW ? (bat.wh * 0.85) / (loadW * (DUTY[usage] || 0.3)) : 0;
      powerParts.push([bat.id, `${shortRun ? 'הסוללה הגדולה ביותר שנכנסת' : 'הסוללה הקטנה ביותר שמספיקה'}: ${bat.wh}Wh ≈ ${hrs >= 1 ? Math.round(hrs) + ' שעות' : Math.round(hrs * 60) + ' דקות'} שימוש טיפוסי (לפי צריכה של ~${loadW.toFixed(1)}W בפעולה)`,
        `${shortRun ? 'Largest battery that fits' : 'Smallest battery that is enough'}: ${bat.wh} Wh ≈ ${hrs >= 1 ? Math.round(hrs) + ' h' : Math.round(hrs * 60) + ' min'} of typical use (~${loadW.toFixed(1)} W while working)`]);
      const chg = bat.id === 'pack-18650-2s' ? 'bms-2s' : need5V ? 'chg-ip5306' : 'chg-tp4056';
      powerParts.push([chg, need5V ? 'טעינה + העלאת מתח ל-5V (יש רכיבים שצריכים 5V)' : 'מעגל טעינה והגנה לתא ליתיום אחד', need5V ? 'Charging + 5 V boost (some parts need 5 V)' : 'Charge & protection for a single lithium cell']);
      powerParts.push(['usbc-port', 'שקע טעינה USB-C', 'USB-C charging port']);
      if (!idsNow.includes('slide-sw') && usage !== 'wearable') powerParts.push(['slide-sw', 'מתג ניתוק סוללה - מונע התרוקנות באחסון ובמשלוח', 'Battery cut-off switch - prevents drain in storage and shipping']);
    } else if (powerMode === 'usb') {
      powerParts.push([loadW > 10 ? 'usbc-pd' : 'usbc-port', loadW > 10 ? `צריכה של ~${loadW.toFixed(0)}W - כרטיס PD מבקש מתח גבוה ממטען USB-C רגיל` : 'הזנה ממטען USB-C חיצוני - בלי 230V בתוך המוצר (פשוט ובטוח יותר)',
        loadW > 10 ? `~${loadW.toFixed(0)} W draw - a PD trigger requests higher voltage from a standard USB-C charger` : 'Powered by an external USB-C charger - no 230 V inside (simpler and safer)']);
    } else {
      const psu = loadW <= 2.5 ? 'psu-hlk-pm01' : loadW <= 4.5 ? 'psu-hlk-5m05' : loadW <= 45 ? 'psu-lrs-50' : 'psu-lrs-100';
      powerParts.push([psu, `ספק מחשמל הבית בגודל המתאים לצריכה (~${loadW.toFixed(0)}W + מרווח)`, `Mains supply sized for the load (~${loadW.toFixed(0)} W + margin)`]);
      powerParts.push(['iec-c14', 'כניסת כבל חשמל סטנדרטית בגב המוצר', 'Standard mains inlet at the back']);
      if (/lrs/.test(psu) && need5V) powerParts.push(['buck-mp1584', 'מוריד 12V ל-5V עבור הבקר והרכיבים', 'Steps 12 V down to 5 V for the controller']);
    }
    /* basic input if none */
    if (!parts.concat(powerParts).some(p => ['slide-sw', 'tact-6', 'tact-12', 'encoder', 'touch-pad', 'joystick'].includes(p[0])))
      powerParts.push(['tact-6', 'כפתור בסיסי להפעלה / איפוס חיבור', 'Basic button for on / pairing reset']);

    const all = parts.concat(powerParts);
    const comps = all.map(([id, he, en]) => fromCatalog(id, { reason: T(he.replace(' -dup', ''), en) })).filter(Boolean).concat(known);
    if (dispFace === top) comps.forEach(c => { if (c.cat === 'display') c.face = 'top'; });
    comps.forEach(c => { if (/^ring-/.test(c.catId || '')) c.face = 'top'; });
    return { env, comps, considerations: considerationsFor(comps, usage, powerMode === 'mains'), questions: questionsFor(comps, usage, powerMode === 'mains'), summary: null, mode: 'offline', powerMode };
  }

  /* ── alternatives for a part (same group, sorted by size) ── */
  function alternatives(c) {
    const g0 = catG(c);
    if (!g0) return [];
    return CAT.LIST.filter(x => x.g === g0 && x.id !== c.catId).sort((a, b) => a.w * a.d * a.h - b.w * b.d * b.h);
  }
  // Replace a part with another catalog part, keeping its centre and outward direction
  function swapPart(p, c, newId) {
    const n = fromCatalog(newId, { uid: c.uid, reason: c.reason, locked: c.locked });
    const cc = center(c);
    const od = n.face || c.face ? orientedDims(n, c.out) : { w: n.w, d: n.d, h: n.h, out: n.out, perm: n.perm };
    Object.assign(n, od);
    if (c.face && !CAT.BY_ID[newId].face) n.face = c.face;
    n.x = round(cc.x - n.w / 2); n.y = round(cc.y - n.d / 2); n.z = round(cc.z - n.h / 2);
    // keep it against the same wall if the old one was
    touchedFaces(c, p.env).forEach(f => { const { axis, side } = FACES[f]; const I = interior(p.env); if (side) n[axis] = round(I[axis + '1'] - size(n, axis)); else n[axis] = I[axis + '0']; });
    const i = p.comps.indexOf(c); p.comps[i] = n;
    return n;
  }

  function considerationsFor(comps, usage, mains) {
    const out = [];
    const has = f => comps.some(f);
    if (has(c => c.role === 'battery' && /lipo|bat-/.test(c.catId || ''))) out.push({ title: T('בטיחות סוללת ליתיום', 'Lithium battery safety'), text: T('צריך מעגל הגנה, מקום להתנפחות, הגנה מלחץ/חדירה, ובמשלוח - תקן UN38.3. החלטה מוקדמת: סוללה מוחלפת ע״י המשתמש או אטומה בפנים?', 'Needs a protection circuit, room to swell, protection from crushing/puncture, and UN38.3 for shipping. Early decision: user-replaceable or sealed inside?') });
    if (mains) out.push({ title: T('מתח גבוה (230V)', 'Mains voltage (230V)'), text: T('חיבור לחשמל מחייב בידוד כפול/הארקה, מרחקי בידוד ותקינה (CE/UL, מכון התקנים). כדאי לשקול ספק חיצוני (מתאם קיר) - זה מוציא את המתח הגבוה מהמוצר ומפשט מאוד.', 'Mains requires double insulation/earthing, isolation distances and certification (CE/UL). Consider an external adapter - it keeps high voltage out of the product and simplifies a lot.') });
    if (has(c => c.cat === 'motion')) out.push({ title: T('רעש ורטט', 'Noise & vibration'), text: T('מנועים ומשאבות מעבירים רטט לקליפה. תכנני תושבות גומי/בולמים ונקודות עיגון קשיחות.', 'Motors and pumps pass vibration into the shell. Plan rubber mounts and rigid anchor points.') });
    if (has(c => /pump/.test(c.catId || ''))) out.push({ title: T('נוזלים ואטימות', 'Liquids & sealing'), text: T('הפרדה בין אזור רטוב לאלקטרוניקה, אטמים, ניקוז נזילות ודרגת אטימות (IP). שאלה למהנדס: איזה IP נדרש?', 'Separate the wet zone from electronics, gaskets, leak drainage and an IP rating. Ask the engineer which IP is needed.') });
    if (has(c => c.ant)) out.push({ title: T('תקשורת אלחוטית', 'Wireless'), text: T('קליפת מתכת או ציפוי מתכתי חוסמים קליטה. אם הקליפה ממתכת - צריך "חלון" פלסטיק לאנטנה.', 'A metal shell or metallic coating blocks signals. With metal, plan a plastic "window" for the antenna.') });
    if (has(c => c.cat === 'display')) out.push({ title: T('חלון למסך', 'Display window'), text: T('המסך צריך פתח עם מסגרת (bezel), חלון שקוף או פתח מדויק, ותמיכה מאחור כדי שלא יישבר בלחיצה.', 'The display needs an opening with a bezel, a clear window or a precise cutout, plus support behind it so it does not crack when pressed.') });
    if (has(c => c.heat >= 0.5)) out.push({ title: T('ניהול חום', 'Heat management'), text: T('פתחי אוורור משפיעים על השפה העיצובית - כדאי לשלב אותם בעיצוב מוקדם (חריצים, פרפורציה, מרווח בין חלקים).', 'Vents shape the design language - integrate them early (slots, perforation, shadow gaps).') });
    out.push({ title: T('הרכבה וקו חלוקה', 'Assembly & parting line'), text: T('איך הקליפה נפתחת? 2 חלקים עם ברגים/קליפסים. קו החלוקה קובע איפה הכרטיס נכנס, איפה השקעים ואיך מגיעים לסוללה.', 'How does the shell open? Usually 2 parts with screws/snaps. The parting line decides how the board goes in, where ports sit and battery access.') });
    if (usage === 'wearable') out.push({ title: T('לביש', 'Wearable'), text: T('חומר בטוח למגע עם עור, עמידות לזיעה, משקל וחום - כולם אילוצים מרכזיים.', 'Skin-safe materials, sweat resistance, weight and heat are key constraints.') });
    return out;
  }
  function questionsFor(comps, usage, mains) {
    const q = [
      T('האם הרכיבים שנבחרו מתאימים, או שעדיף כרטיס מודפס ייעודי (PCB) שמקטין את המוצר?', 'Are these modules right, or would a custom PCB make the product smaller?'),
      T('מה עובי הדופן, הצלעות ונקודות הברגים הנדרשים בחומר ובשיטת הייצור שבחרתי?', 'What wall thickness, ribs and screw bosses does my material and process need?'),
      T('איפה נכון למקם את קו החלוקה של הקליפה, ואיך מרכיבים את הרכיבים בפועל?', 'Where should the parting line go, and how are parts actually assembled?')
    ];
    if (comps.some(c => c.role === 'battery')) q.push(T('איזו סוללה מתאימה לזמן הפעולה שאני רוצה, ואיך היא מוחלפת/נטענת?', 'Which battery fits my target runtime, and how is it charged or replaced?'));
    if (mains) q.push(T('ספק פנימי או מתאם חיצוני? אילו תקנים נדרשים?', 'Internal supply or external adapter? Which certifications are needed?'));
    if (comps.some(c => c.heat >= 0.5)) q.push(T('כמה חום נוצר בפועל, והאם פתחי האוורור שתכננתי מספיקים?', 'How much heat is really generated and are my vents enough?'));
    if (comps.some(c => c.ant)) q.push(T('איפה למקם את האנטנה כך שהקליטה לא תיפגע מהעיצוב?', 'Where should the antenna go so the design does not hurt reception?'));
    if (comps.some(c => /pump/.test(c.catId || ''))) q.push(T('איזו רמת אטימות נדרשת ואיך מפרידים בין המים לאלקטרוניקה?', 'What sealing level is needed and how are water and electronics separated?'));
    return q;
  }

  /* ── turn an AI response into a project ───────────────────── */
  function fromAI(ai, input) {
    const env = Object.assign({ wall: 2, radius: 6 }, DEFAULT_ENV[input.usage] || DEFAULT_ENV.desk);
    if (ai.envelope) {
      const e = ai.envelope;
      if (e.shape) env.shape = ['box', 'rounded', 'cyl'].includes(e.shape) ? e.shape : 'box';
      if (+e.w > 0) env.W = +e.w; if (+e.d > 0) env.D = +e.d; if (+e.h > 0) env.H = +e.h;
      if (+e.wall > 0) env.wall = +e.wall;
    }
    const comps = [];
    (ai.components || []).forEach(a => {
      const qty = Math.max(1, Math.min(12, +a.qty || 1));
      for (let i = 0; i < qty; i++) {
        let c = a.catalogId && CAT.BY_ID[a.catalogId] ? fromCatalog(a.catalogId) : null;
        if (!c) c = custom(a.name_en || a.name || 'Part', a.w, a.d, a.h, { cat: CAT.CATS[a.category] ? a.category : 'custom' });
        if (a.name_he) c.he = a.name_he; if (a.name_en) c.en = a.name_en;
        if (!a.catalogId || !CAT.BY_ID[a.catalogId]) { if (+a.weight_g) c.weight = +a.weight_g; if (+a.power_w) c.power = +a.power_w; if (+a.heat_w) c.heat = +a.heat_w; if (a.antenna) c.ant = true; if (a.role) c.role = a.role; if (+a.wh) c.wh = +a.wh; }
        if (a.face !== undefined) c.face = a.face === 'none' ? null : a.face;
        c.reason = { he: a.reason_he || a.reason || '', en: a.reason_en || a.reason || '' };
        comps.push(c);
      }
    });
    (input.known || []).forEach(k => {
      if (comps.some(c => c.userGiven && c.en === k.name)) return;
      comps.push(custom(k.name, k.w, k.d, k.h, { reason: T('רכיב שהוגדר על ידך', 'Part you specified') }));
    });
    const L = (x) => typeof x === 'string' ? { he: x, en: x } : { he: x.he || x.en || '', en: x.en || x.he || '' };
    return {
      env, comps, mode: 'ai',
      summary: ai.summary ? L(ai.summary) : null,
      considerations: (ai.considerations || []).map(c => ({ title: L(c.title || ''), text: L(c.text || '') })),
      questions: (ai.questions || []).map(L)
    };
  }

  g.TOCHEN_ENGINE = { GAP, FACES, FACE_NAMES, interior, insideEnv, touchedFaces, separation, overlaps, center, size,
    setSTL, isSTL, fromCatalog, custom, rotate, autoSize, fitsWell, minSize, alternatives, swapPart, allowed, constrainedMove, snapContact, isValid, allValid, needsInfo, orientedDims, pushOthers, fitEnvelope, arrange, stats, analyze, offlineSuggest, fromAI, wordMatcher, setAngle, clearRot, isRot, settle, footprint, diagonalGain, PLANE, DEFAULT_ENV, round, clamp };
})(typeof window !== 'undefined' ? window : globalThis);
