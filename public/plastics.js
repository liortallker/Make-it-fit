/* Tochen - internal plastics planner ("inner shell").
 * From the parts layout it designs what a product designer would draw inside a two-part housing:
 * the split (parting) line, wall + lip, closure screw bosses or snap hooks, and for every part its
 * seat: locating ribs, standoffs, cradles, hold-down ribs, openings in the walls - so nothing floats.
 * Rules are standard injection-moulding / fastener guidance (see SOURCES); every number it uses is listed
 * in the output so an engineer can check it. It is a first concept, not a tooling-ready design.
 */
(function (g) {
  const E = g.TOCHEN_ENGINE, CAT = g.TOCHEN_CATALOG;
  const AXS = ['x', 'y', 'z'], SZ = { x: 'w', y: 'd', z: 'h' }, ESZ = { x: 'W', y: 'D', z: 'H' };
  const OTH = { x: ['y', 'z'], y: ['x', 'z'], z: ['x', 'y'] };
  const T = (he, en) => ({ he, en });
  const r1 = v => Math.round(v * 10) / 10;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ── reference data ── */
  const SOURCES = [
    { id: 'rib', t: T('צלעות: עובי 50-60% מהדופן, גובה עד פי 3 מהדופן, מרווח לפחות פי 2, שיפוע פירוק 0.5-1°', 'Ribs: 50-60% of wall, height ≤ 3× wall, spacing ≥ 2× wall, draft 0.5-1°'), url: 'https://www.xometry.com/resources/injection-molding/plastic-ribs-for-injection-molding-design/' },
    { id: 'rib2', t: T('כללי תכן לחלקי הזרקה (SOLIDWORKS)', 'Cardinal rules for injection-moulded parts (SOLIDWORKS)'), url: 'https://blogs.solidworks.com/products/solidworks/the-cardinal-rules-of-designing-injection-molded-plastic-parts' },
    { id: 'wall', t: T('עובי דופן מומלץ לפי חומר (Protolabs)', 'Recommended wall by material (Protolabs)'), url: 'https://protolabs.com/services/injection-molding/plastic-injection-molding/design-guidelines' },
    { id: 'pt', t: T('בליטות לברגי PT לפלסטיק: חור 0.8d, קוטר חיצוני 2d, עומק הברגה 2d (ABS)', 'PT screw bosses: hole 0.8d, OD 2d, engagement 2d (ABS)'), url: 'https://www.irwin-ind.com/pdf/PT_SCREWS.pdf' },
    { id: 'pt2', t: T('טבלת חורים לברגים לפלסטיק לפי חומר (TR Plas-Tech)', 'Hole sizes for plastic screws by material (TR Plas-Tech)'), url: 'https://www.trfastenings.com/knowledge-base/fasteners-for-plastic/plas-tech-30-installation-guide' },
    { id: 'boss', t: T('בליטה: גובה עד פי 3 מהקוטר החיצוני, דופן עד 60% מהדופן', 'Boss: height < 3× OD, boss wall < 60% of wall'), url: 'https://xcentricmold.com/?p=2330' },
    { id: 'snap', t: T('תפסן: עובי שורש 0.5-0.6 מהדופן; יחס אורך/עובי 5-10', 'Snap: root 0.5-0.6× wall; length/thickness 5-10'), url: 'https://rjcmold.com/?p=17437' },
    { id: 'snap2', t: T('חישוב שקיעת תפסן: y = 0.67·ε·L²/t', 'Snap deflection: y = 0.67·ε·L²/t'), url: 'https://synectic.net/?p=42601' },
    { id: 'pouch', t: T('סוללת פאוץ׳ עלולה להתנפח ~10% במהלך חייה', 'Pouch cells can swell ~10% over life'), url: 'https://epectec.com/batteries/battery-enclosure-design.html' },
    { id: 'pcb', t: T('גובה מעמד לכרטיס: הרכיב הגבוה בצד התחתון + 1 mm לפחות', 'PCB standoff: tallest bottom-side part + ≥1 mm'), url: 'https://pcbsync.com/?p=34643' }
  ];
  // hole = pilot hole / d, od = boss OD / d, eng = thread engagement / d; eps = design strain for snaps (≈70% of yield)
  const MAT = {
    abs: { n: T('ABS', 'ABS'), wall: [1.2, 3.5], hole: 0.8, od: 2.0, eng: 2.0, eps: 0.02, src: 'pt' },
    pcabs: { n: T('PC/ABS', 'PC/ABS'), wall: [1.2, 3.5], hole: 0.8, od: 2.0, eng: 2.0, eps: 0.018, src: 'pt' },
    pc: { n: T('פוליקרבונט (PC)', 'Polycarbonate (PC)'), wall: [1.0, 4.0], hole: 0.85, od: 2.5, eng: 2.2, eps: 0.03, apx: 1 },
    pp: { n: T('פוליפרופילן (PP)', 'Polypropylene (PP)'), wall: [0.8, 3.8], hole: 0.7, od: 2.0, eng: 2.0, eps: 0.035, apx: 1 },
    pa6: { n: T('ניילון (PA6)', 'Nylon (PA6)'), wall: [0.8, 3.0], hole: 0.75, od: 2.0, eng: 2.0, eps: 0.04, apx: 1 },
    fdm: { n: T('הדפסת תלת-ממד (PLA/PETG)', '3D print (PLA/PETG)'), wall: [1.2, 4], hole: 0.85, od: 2.4, eng: 2.5, eps: 0.012, apx: 1, fdm: 1 }
  };
  const BOARD_M = ['board', 'mini', 'devkit', 'uno', 'rpi', 'rpi0', 'camboard', 'shieldmod', 'stepdrv', 'l298', 'relay', 'perf', 'sdmod', 'rtc', 'gps', 'nfc', 'micamp', 'psubox'];
  const DISPLAY_M = ['display', 'epaper', 'lcd', 'round', 'dotmatrix', 'seg7', 'matrix'];
  const BUTTON_M = ['tact', 'arcade', 'metalbtn', 'toggle', 'rocker', 'slidesw', 'microsw', 'joystick', 'keypad'];
  const ROUND_OPEN = ['pir', 'pirmini', 'round', 'speaker', 'spkbox', 'ring', 'knob', 'camera', 'ldr', 'irrx', 'buzzer', 'fan'];
  const FAN_HOLES = { 25: 20, 30: 24, 40: 32, 50: 40, 60: 50, 80: 71.5, 120: 105 };
  // the type the user chose for an uploaded part decides how it is held
  const KIND_M = { pcb: 'board', batcyl: 'cell', motor: 'motor', pouch: 'pouch', display: 'display', button: 'tact', switch: 'toggle', port: 'port', usbc: 'port-usbc', speaker: 'speaker', fan: 'fan', sensor: 'block', other: 'block' };
  const modelOf = c => (c.kind && KIND_M[c.kind]) || (c.catId && CAT && CAT.BY_ID && CAT.BY_ID[c.catId] && CAT.BY_ID[c.catId].m) || c.m || 'block';
  const specOf = c => (c.catId && CAT && CAT.BY_ID && CAT.BY_ID[c.catId]) || {};

  function defaults(P) {
    const env = P.env, dims = { x: env.W, y: env.D, z: env.H };
    const split = env.shape === 'cyl' || env.shape === 'stl' ? 'z' : AXS.slice().sort((a, b) => dims[a] - dims[b])[0];
    return { process: 'im', mat: 'abs', split, splitPos: null, splitPos2: null, base: null, join: 'screw', screw: dims.x * dims.y * dims.z > 1.2e6 ? 3 : 2.5, lip: true, bodies: recBodies(P, split) };
  }
  // tall round products are usually a tube + two caps: each mould stays shallow and the inside can be reached from both ends
  function recBodies(P, split) {
    const e = P.env, d = { x: e.W, y: e.D, z: e.H }, [a, b] = OTH[split];
    return (e.shape === 'cyl' || e.shape === 'rounded' || e.shape === 'stl') && d[split] >= 1.5 * Math.min(d[a], d[b]) ? 3 : 2;
  }
  function whyBodies(P, split) {
    return recBodies(P, split) === 3
      ? T('המוצר גבוה ביחס לרוחבו: מקובל לייצר צינור + מכסה עליון + מכסה תחתון. כל תבנית רדודה (שיפוע פירוק קל), והרכבה מלמטה ומלמעלה.', 'The product is tall for its width: usually a tube + top cap + bottom cap. Each mould stays shallow and assembly works from both ends.')
      : T('שני חלקים (בסיס + מכסה) מספיקים: עומק המשיכה בכל חצי סביר.', 'Two parts (base + cover) are enough: each half has a reasonable draw depth.');
  }
  function whySplit(P, s) {
    const env = P.env;
    if (env.shape === 'cyl') return T('בגליל - מכסה עליון/תחתון: גוף הגליל יוצא מהתבנית לאורך הציר', 'Cylinder: a top/bottom cap, the body releases from the mould along its axis');
    return T(`החלוקה בניצב לממד הקטן (${s.toUpperCase()}) - עומק המשיכה מהתבנית הכי קטן והרכיבים יושבים על הדופן הגדולה`, `Split across the smallest dimension (${s.toUpperCase()}) - the shallowest mould draw, and parts lie on the big wall`);
  }

  /* ── 2D helpers ── */
  function clipHP(poly, f) { // keep f(p) >= 0
    const out = [];
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length], fa = f(a), fb = f(b);
      if (fa >= 0) out.push(a);
      if ((fa >= 0) !== (fb >= 0)) { const k = fa / (fa - fb); out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); }
    }
    return out;
  }
  const area2 = p => { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; };
  const bbox2 = p => p.reduce((r, q) => [Math.min(r[0], q[0]), Math.min(r[1], q[1]), Math.max(r[2], q[0]), Math.max(r[3], q[1])], [Infinity, Infinity, -Infinity, -Infinity]);
  function chainAt(poly, a) { // min / max b of a convex polygon on the vertical line x = a
    let lo = Infinity, hi = -Infinity;
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i], q = poly[(i + 1) % poly.length];
      if ((p[0] - a) * (q[0] - a) <= 0) {
        if (Math.abs(q[0] - p[0]) < 1e-9) { lo = Math.min(lo, p[1], q[1]); hi = Math.max(hi, p[1], q[1]); }
        else { const b = p[1] + (q[1] - p[1]) * (a - p[0]) / (q[0] - p[0]); lo = Math.min(lo, b); hi = Math.max(hi, b); }
      }
    }
    return [lo, hi];
  }
  // a convex polygon minus convex holes → convex pieces (vertical strips at every hole vertex)
  function convexDecomp(outer, holes) {
    const ob = bbox2(outer);
    holes = holes.filter(h => { const b = bbox2(h); return b[2] > ob[0] && b[0] < ob[2] && b[3] > ob[1] && b[1] < ob[3]; });
    if (!holes.length) return [outer];
    let xs = [ob[0], ob[2]]; holes.forEach(h => h.forEach(p => { if (p[0] > ob[0] && p[0] < ob[2]) xs.push(p[0]); }));
    xs.sort((a, b) => a - b); xs = xs.filter((x, i) => !i || x - xs[i - 1] > 1e-6);
    const pieces = [];
    for (let i = 0; i < xs.length - 1; i++) {
      const a0 = xs[i], a1 = xs[i + 1], am = (a0 + a1) / 2;
      let strip = clipHP(clipHP(outer, p => p[0] - a0), p => a1 - p[0]);
      if (strip.length < 3) continue;
      const hs = holes.filter(h => { const b = bbox2(h); return b[0] <= a0 + 1e-6 && b[2] >= a1 - 1e-6; })
        .map(h => { const l0 = chainAt(h, a0 + 1e-7), l1 = chainAt(h, a1 - 1e-7); return { lo: [l0[0], l1[0]], hi: [l0[1], l1[1]], m: (l0[0] + l1[0]) / 2 }; })
        .sort((p, q) => p.m - q.m);
      const line = (pair) => p => { const k = (p[0] - a0) / (a1 - a0); return pair[0] + (pair[1] - pair[0]) * k; };
      let lowerBound = null;
      hs.forEach(h => {
        let piece = clipHP(strip, p => line(h.lo)(p) - p[1]);
        if (lowerBound) { const lb = lowerBound; piece = clipHP(piece, p => p[1] - line(lb)(p)); }
        if (piece.length >= 3 && Math.abs(area2(piece)) > 1e-4) pieces.push(piece);
        lowerBound = h.hi;
      });
      let top = lowerBound ? clipHP(strip, p => p[1] - line(lowerBound)(p)) : strip;
      if (top.length >= 3 && Math.abs(area2(top)) > 1e-4) pieces.push(top);
    }
    return pieces;
  }
  // cut big wall pieces into ~14 mm tiles so the 3D painter draws them in the right order
  function tiles(poly, a0, a1, step = 14) {
    const bb = bbox2(poly), rng = (lo, hi) => { const r = []; const n = Math.max(1, Math.ceil((hi - lo) / step - 1e-6)); for (let i = 0; i < n; i++) r.push([lo + (hi - lo) * i / n, lo + (hi - lo) * (i + 1) / n]); return r; };
    const out = [];
    rng(bb[0], bb[2]).forEach(([x0, x1]) => rng(bb[1], bb[3]).forEach(([y0, y1]) => {
      const q = clipHP(clipHP(clipHP(clipHP(poly, p => p[0] - x0), p => x1 - p[0]), p => p[1] - y0), p => y1 - p[1]);
      if (q.length < 3 || Math.abs(area2(q)) <= 1e-4) return;
      // edges on an inner cut line are hidden (the neighbouring tile continues the wall)
      const on = (p, k, v) => Math.abs(p[k] - v) < 1e-6;
      const skipE = q.map((p, i) => { const r = q[(i + 1) % q.length]; return (x0 > bb[0] + 1e-6 && on(p, 0, x0) && on(r, 0, x0)) || (x1 < bb[2] - 1e-6 && on(p, 0, x1) && on(r, 0, x1)) || (y0 > bb[1] + 1e-6 && on(p, 1, y0) && on(r, 1, y0)) || (y1 < bb[3] - 1e-6 && on(p, 1, y1) && on(r, 1, y1)); });
      const zr = rng(Math.min(a0, a1), Math.max(a0, a1));
      zr.forEach(([z0, z1], k) => out.push([q, z0, z1, { skipE, skipCap: [k > 0, k < zr.length - 1] }]));
    }));
    return out;
  }
  // footprint of one model primitive seen along `ax`: its extent along ax, its outline corners, and a circle if round
  function footOf(p, ax) {
    const R3 = g.TOCHEN_R3D, [a, b] = OTH[ax], q = p.xf ? Object.assign({}, p, { xf: null }) : p;
    const bd = R3.primBounds(q), lo = bd.min[ax], hi = bd.max[ax];
    let circle = (q.t === 'c' || q.t === 'r') && q.ax === ax ? { c: [q.ctr[a], q.ctr[b]], r: q.r[a] } : null;
    let pts = [[bd.min[a], bd.min[b]], [bd.max[a], bd.min[b]], [bd.max[a], bd.max[b]], [bd.min[a], bd.max[b]]];
    if (p.xf) {
      const tr = ([x, y]) => { const P0 = {}; P0[a] = x; P0[b] = y; P0[ax] = (lo + hi) / 2; const r = R3.xfPt(p.xf, P0); return [r[a], r[b]]; };
      pts = pts.map(tr); if (circle) circle.c = tr(circle.c);
    }
    return { lo, hi, pts, circle };
  }
  // world vertices of a component's own mesh (as placed and turned)
  function meshPts(c, flip) {
    const R3 = g.TOCHEN_R3D; if (!c.meshId || !R3) return null;
    const pr = R3.worldPrims(c, flip)[0]; if (!pr || pr.t !== 'm') return null;
    const f = []; R3.facesOf(pr, f); const pts = []; f.forEach(fc => fc.pts.forEach(q => pts.push(q)));
    return pts;
  }
  // outline of the points that touch a face (within 1.2 mm of it): a circle if they lie on one, else their box (local coords)
  function contourPts(pts, ax, side, nearV, toLoc, fb) {
    const [a, b] = OTH[ax];
    const zone = pts.filter(p => side < 0 ? p[ax] <= nearV + 1.2 : p[ax] >= nearV - 1.2).map(p => toLoc([p[a], p[b]]));
    if (zone.length < 3) return fb;
    const lb = [Infinity, Infinity, -Infinity, -Infinity];
    zone.forEach(q => { lb[0] = Math.min(lb[0], q[0]); lb[1] = Math.min(lb[1], q[1]); lb[2] = Math.max(lb[2], q[0]); lb[3] = Math.max(lb[3], q[1]); });
    let lim = Infinity;
    pts.forEach(p => { const q = toLoc([p[a], p[b]]); if (q[0] < lb[0] - 0.3 || q[0] > lb[2] + 0.3 || q[1] < lb[1] - 0.3 || q[1] > lb[3] + 0.3) lim = Math.min(lim, side < 0 ? p[ax] - nearV : nearV - p[ax]); });
    const w = lb[2] - lb[0], h = lb[3] - lb[1], cx = (lb[0] + lb[2]) / 2, cy = (lb[1] + lb[3]) / 2;
    let circle = null;
    if (Math.abs(w - h) < 0.12 * Math.max(w, h) && w > 3) {
      const ds = zone.map(q => Math.hypot(q[0] - cx, q[1] - cy)), rmax = Math.max(...ds), rim = zone.filter((q, i) => ds[i] > 0.8 * rmax);
      const sect = new Set(rim.map(q => Math.floor((Math.atan2(q[1] - cy, q[0] - cx) + Math.PI) / (Math.PI / 4)) % 8));
      const corner = Math.hypot(w / 2, h / 2);
      if (sect.size >= 7 && rmax < corner * 0.9) circle = { c: [cx, cy], r: rmax };
    }
    return { x0: lb[0], y0: lb[1], x1: lb[2], y1: lb[3], circle, lim: Math.max(0.8, lim) };
  }
  const arcPoly = (cx, cy, r0, r1, a0, a1, n = 8) => { const o = [], i = []; for (let k = 0; k <= n; k++) { const a = a0 + (a1 - a0) * k / n; o.push([cx + r1 * Math.cos(a), cy + r1 * Math.sin(a)]); i.push([cx + r0 * Math.cos(a), cy + r0 * Math.sin(a)]); } return o.concat(i.reverse()); };
  const circ = (cx, cy, r, n = 20) => Array.from({ length: n }, (_, i) => [cx + r * Math.cos(i / n * Math.PI * 2), cy + r * Math.sin(i / n * Math.PI * 2)]);
  const rect = (a0, b0, a1, b1) => [[Math.min(a0, a1), Math.min(b0, b1)], [Math.max(a0, a1), Math.min(b0, b1)], [Math.max(a0, a1), Math.max(b0, b1)], [Math.min(a0, a1), Math.max(b0, b1)]];

  /* ── main ── */
  function plan(P, o, ctx) {
    ctx = ctx || {};
    const env = P.env, t = env.wall, G = o.guide || {};
    // the factory's design guide overrides the generic rules, value by value
    const M = Object.assign({}, MAT[o.mat] || MAT.abs);
    if (G.wallMin > 0 && G.wallMax > 0) M.wall = [+G.wallMin, +G.wallMax];
    ['hole', 'od', 'eng'].forEach(k => { if (G[k] > 0) M[k] = +G[k]; });
    const im = o.process !== 'fdm' && !M.fdm;
    const s = o.split, [u, v] = OTH[s], Es = env[ESZ[s]];
    const stl = env.shape === 'stl' && ctx.vol ? ctx.vol : null;
    const I = E.interior(env);
    const ribPct = G.ribPct > 0 ? G.ribPct / 100 : 0.55, ribHk = G.ribH > 0 ? +G.ribH : 3;
    const ribT = r1(clamp(ribPct * t, im ? 0.8 : 1.0, 2.2));
    const res = { prims: { base: [], cover: [] }, feats: [], openings: [], issues: [], notes: [], diag: [], nums: {}, s, u, v };
    const cols = { hb: '#f2f0ea', hc: '#e5ecf3', hm: '#eef0e6', fb: '#e6d6bb', fc: '#c7d6e6', fm: '#d3dcc0', warn: '#f0a58a' };

    /* interior queries (box, rounded, cylinder, uploaded STL) */
    const rr = env.shape === 'rounded' ? Math.max(0, Math.min(env.radius || 0, env.W / 2, env.D / 2) - t) : 0;
    function inside(p) {
      if (stl) {
        const V = stl, i = Math.floor((p.x - V.ox) / V.res), j = Math.floor((p.y - V.oy) / V.res), k = Math.floor((p.z - V.oz) / V.res);
        if (i < 0 || j < 0 || k < 0 || i >= V.nx || j >= V.ny || k >= V.nz) return false;
        return !!V.usable[i + V.nx * (j + V.ny * k)];
      }
      const e = 1e-6;
      if (p.z < I.z0 - e || p.z > I.z1 + e) return false;
      if (env.shape === 'cyl') return Math.hypot(p.x - I.cx, p.y - I.cy) <= I.R + e;
      if (p.x < I.x0 - e || p.x > I.x1 + e || p.y < I.y0 - e || p.y > I.y1 + e) return false;
      if (rr > 0) { const cx = clamp(p.x, I.x0 + rr, I.x1 - rr), cy = clamp(p.y, I.y0 + rr, I.y1 - rr); if (Math.hypot(p.x - cx, p.y - cy) > rr + e) return false; }
      return true;
    }
    function reach(p, a, dir, max) {
      if (!inside(p)) return 0;
      max = max || env[ESZ[a]] + 2;
      const st = stl ? stl.res / 2 : 1;
      let lo = 0, hi = null;
      for (let d = st; d <= max; d += st) { const q = Object.assign({}, p); q[a] += dir * d; if (!inside(q)) { hi = d; break; } lo = d; }
      if (hi == null) return lo;
      for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2, q = Object.assign({}, p); q[a] += dir * m; if (inside(q)) lo = m; else hi = m; }
      return lo;
    }
    const P3 = (sv, uv, vv) => { const p = {}; p[s] = sv; p[u] = uv; p[v] = vv; return p; };
    const half = h => res.prims[h] || (res.prims[h] = []);
    const fcol = h => h === 'base' ? cols.fb : h === 'mid' ? cols.fm : cols.fc;
    // prism from a 2D polygon in the (u,v) plane, between two s levels
    function prismS(poly, s0, s1, col, tag) {
      const a = Math.min(s0, s1), b = Math.max(s0, s1); if (b - a < 0.05 || poly.length < 3) return null;
      const dir = { x: 0, y: 0, z: 0 }; dir[s] = b - a;
      return Object.assign({ t: 'p', pts: poly.map(([pu, pv]) => P3(a, pu, pv)), dir, c: col }, tag || {});
    }
    function prismAx(ax, poly, a0, a1, col, tag) {
      const [p, q] = OTH[ax], lo = Math.min(a0, a1), hi = Math.max(a0, a1); if (hi - lo < 0.02 || poly.length < 3) return null;
      const dir = { x: 0, y: 0, z: 0 }; dir[ax] = hi - lo;
      return Object.assign({ t: 'p', pts: poly.map(([pa, pb]) => { const r = {}; r[p] = pa; r[q] = pb; r[ax] = lo; return r; }), dir, c: col }, tag || {});
    }
    function ringS(cu, cv, ro, ri, s0, s1, col) {
      const a = Math.min(s0, s1), b = Math.max(s0, s1); if (b - a < 0.05) return null;
      const r = { x: 0, y: 0, z: 0 }, rI = { x: 0, y: 0, z: 0 }; r[u] = r[v] = ro; rI[u] = rI[v] = ri;
      return { t: ri > 0 ? 'r' : 'c', ax: s, ctr: P3((a + b) / 2, cu, cv), r, ri: rI, l: b - a, c: col };
    }
    function feat(kind, h, he, en, why, dims, uids, prims, warn) {
      prims = prims.filter(Boolean);
      if (!prims.length) return;
      prims.forEach(p => { p.feat = res.feats.length; half(h).push(p); });
      res.feats.push({ kind, half: h, t: T(he, en), why, dims, uids: uids || [], n: prims.length, warn: !!warn });
    }
    function issue(sev, he, en, whyHe, whyEn, fixHe, fixEn, uids, action) { res.issues.push({ sev, title: T(he, en), why: T(whyHe, whyEn), fix: T(fixHe || '', fixEn || ''), uids: uids || [], action: action || null }); }

    /* obstacles: parts + structural features already placed (bosses, snaps) */
    const comps = P.comps.slice();
    const blocks = [];
    const boxOf = (u0, u1, v0, v1, s0, s1) => { const b = { x: 0, y: 0, z: 0, w: 0, d: 0, h: 0 }; b[s] = Math.min(s0, s1); b[SZ[s]] = Math.abs(s1 - s0); b[u] = Math.min(u0, u1); b[SZ[u]] = Math.abs(u1 - u0); b[v] = Math.min(v0, v1); b[SZ[v]] = Math.abs(v1 - v0); return b; };
    const freeOf = (b, clr, except) => comps.every(c => c === except || E.separation(b, c) >= clr) && blocks.every(k => E.separation(b, k) >= 0.2);

    /* ── which side is the base (the half that carries the parts) ── */
    const S0 = I[s + '0'], S1 = I[s + '1'];
    let vMin = 0, vMax = 0;
    comps.forEach(c => { const vol = c.w * c.d * c.h, dMin = c[s] - S0, dMax = S1 - (c[s] + c[SZ[s]]); if (dMin <= dMax) vMin += vol; else vMax += vol; });
    const baseMin = o.base ? o.base === 'min' : vMin * (s === 'z' ? 1.4 : 1) >= vMax;
    const toBase = baseMin ? -1 : 1;

    /* ── openings: parts that must face out through a wall they touch ── */
    const opens = [];
    comps.forEach(c => {
      if (!c.face) return;
      const ax = c.out, sg = ctx.outSign ? ctx.outSign(c) : 1;
      const face = Object.keys(E.FACES).find(f => E.FACES[f].axis === ax && (E.FACES[f].side ? 1 : -1) === sg);
      const touching = E.touchedFaces(c, env).includes(face);
      const m = modelOf(c), sp = specOf(c), [a, b] = OTH[ax];
      if (!touching) { if (c.face !== 'any') issue('warn', `${nm(c, 'he')} לא צמוד לדופן`, `${nm(c, 'en')} is not against a wall`, 'הרכיב צריך לצאת החוצה (חלון/פתח), אבל הוא רחוק מהדופן - אי אפשר לתכנן לו פתח.', 'It needs an opening to the outside but is away from the wall, so no opening can be planned.', 'הצמידי אותו לדופן הנכונה.', 'Move it against the wall.', [c.uid]); return; }
      const rot = c.rot && Math.abs(c.rot.a) > 0.01 ? c.rot : null;
      if (rot && rot.ax !== ax) return;
      const ca = c[a] + c[SZ[a]] / 2, cb = c[b] + c[SZ[b]] / 2;
      let da = rot ? (rot.ax === ax ? rot.u : c[SZ[a]]) : c[SZ[a]], db = rot ? rot.v : c[SZ[b]];
      let polys = [], kind = 'rect', label = T('פתח', 'opening'), worldPolys = false;
      const flipO = sg < 0, wallF = sg > 0 ? c[ax] + c[SZ[ax]] : c[ax];
      const mp = c.meshId ? meshPts(c, flipO) : null;
      if (mp) {
        // the opening follows the real shape of the part where it meets the wall
        const K = contourPts(mp, ax, sg, wallF, q => q, null);
        if (K) {
          const cl = BUTTON_M.includes(m) ? 0.3 : 0.2, [kx, ky] = K.circle ? K.circle.c : [(K.x0 + K.x1) / 2, (K.y0 + K.y1) / 2];
          if (m === 'speaker' || m === 'fan') {
            const R0 = K.circle ? K.circle.r : Math.min(K.x1 - K.x0, K.y1 - K.y0) / 2, Rg = R0 * (m === 'fan' ? 0.92 : 0.76), Rh = m === 'fan' ? R0 * 0.36 : 0, pitch = R0 > 22 ? 4 : 3.2, hr = R0 > 22 ? 1.1 : 0.8;
            for (let x = -Rg; x <= Rg + 1e-6; x += pitch) for (let y = -Rg; y <= Rg + 1e-6; y += pitch) { const r = Math.hypot(x, y); if (r + hr <= Rg && r - hr >= Rh) polys.push(circ(kx + x, ky + y, hr, 8)); }
            kind = 'grille'; label = T(`רשת (${polys.length} חורים Ø${r1(hr * 2)}) בתוך קו המתאר של הרכיב`, `Grille (${polys.length} holes Ø${r1(hr * 2)}) inside the part's outline`);
          } else if (K.circle) { polys = [circ(kx, ky, K.circle.r + cl, 24)]; kind = 'round'; label = T(`פתח עגול Ø${r1(2 * (K.circle.r + cl))} לפי קו המתאר של הרכיב`, `Round opening Ø${r1(2 * (K.circle.r + cl))} from the part's outline`); }
          else { polys = [rect(K.x0 - cl, K.y0 - cl, K.x1 + cl, K.y1 + cl)]; label = T(`פתח ${r1(K.x1 - K.x0 + 2 * cl)}×${r1(K.y1 - K.y0 + 2 * cl)} לפי החלק של הרכיב שנוגע בדופן (+${cl} מרווח)`, `Opening ${r1(K.x1 - K.x0 + 2 * cl)}×${r1(K.y1 - K.y0 + 2 * cl)} from the part's face at the wall (+${cl} clearance)`); }
          if (m === 'display') kind = 'window';
          worldPolys = true;
        }
      }
      if (worldPolys) { /* already in wall coordinates */ }
      else if (m === 'port-usbc') { const L = 9.6, Hh = 3.9; polys = [da >= db ? rect(-L / 2, -Hh / 2, L / 2, Hh / 2) : rect(-Hh / 2, -L / 2, Hh / 2, L / 2)]; label = T('פתח USB-C ‏9.6×3.9 (שקע 8.9×3.3 + מרווח)', 'USB-C opening 9.6×3.9 (receptacle 8.9×3.3 + clearance)'); }
      else if (DISPLAY_M.includes(m) && sp.scr) {
        // the screen's active area, from the catalog drawing (fractions of the module)
        const pm = c.perm || { x: 'w', y: 'd', z: 'h' }, wAx = AXS.find(k => pm[k] === 'w'), dAx = AXS.find(k => pm[k] === 'd');
        const sc = sp.scr, fx = (sc[0] + sc[2] / 2 - 0.5), fy = (sc[1] + sc[3] / 2 - 0.5);
        const off = { a: 0, b: 0 }, size = { a: da, b: db };
        if (wAx === a) { off.a = fx * da; size.a = sc[2] * da; } if (wAx === b) { off.b = fx * db; size.b = sc[2] * db; }
        if (dAx === a) { off.a = fy * da; size.a = sc[3] * da; } if (dAx === b) { off.b = fy * db; size.b = sc[3] * db; }
        polys = [rect(off.a - size.a / 2 - 0.2, off.b - size.b / 2 - 0.2, off.a + size.a / 2 + 0.2, off.b + size.b / 2 + 0.2)];
        label = T('חלון למסך - בגודל השטח הפעיל + 0.2', 'Display window - active area + 0.2'); kind = 'window';
      } else if (m === 'speaker' || m === 'spkbox' || m === 'fan') {
        const D = Math.min(da, db), Rg = m === 'fan' ? D * 0.46 : D * 0.38, Rh = m === 'fan' ? D * 0.18 : 0, pitch = D > 45 ? 4 : 3.2, hr = D > 45 ? 1.1 : 0.8;
        for (let x = -Rg; x <= Rg + 1e-6; x += pitch) for (let y = -Rg; y <= Rg + 1e-6; y += pitch) { const r = Math.hypot(x, y); if (r + hr <= Rg && r - hr >= Rh) polys.push(circ(x, y, hr, 8)); }
        kind = 'grille'; label = m === 'fan' ? T(`רשת אוורור למאוורר (${polys.length} חורים Ø${r1(hr * 2)})`, `Fan grille (${polys.length} holes Ø${r1(hr * 2)})`) : T(`רשת לרמקול (${polys.length} חורים Ø${r1(hr * 2)})`, `Speaker grille (${polys.length} holes Ø${r1(hr * 2)})`);
      } else if (m === 'knob') { polys = [circ(0, 0, 3.6)]; label = T('חור לציר ‏Ø7.2 (בורר EC11: הברגה M7)', 'Shaft hole Ø7.2 (EC11 encoder: M7 bushing)'); }
      else if (m === 'camera' || m === 'camboard') { polys = [circ(0, 0, 4.5)]; label = T('חור לעדשה ‏Ø9', 'Lens hole Ø9'); }
      else if (ROUND_OPEN.includes(m)) { const R = Math.min(da, db) / 2 * (m === 'ring' ? 1 : 0.95) + 0.2; polys = [circ(0, 0, R)]; kind = m === 'ring' ? 'window' : 'round'; label = m === 'ring' ? T('חלון לטבעת האור - לסגור במפזר שקוף', 'Window for the light ring - close with a diffuser') : T('פתח עגול', 'Round opening'); }
      else if (BUTTON_M.includes(m)) { polys = [rect(-da / 2 - 0.3, -db / 2 - 0.3, da / 2 + 0.3, db / 2 + 0.3)]; label = T('פתח לכפתור (כיסוי פלסטיק/גומי מעל המתג)', 'Button opening (plastic or rubber cap over the switch)'); }
      else { polys = [rect(-da / 2 - 0.2, -db / 2 - 0.2, da / 2 + 0.2, db / 2 + 0.2)]; }
      // to world (a,b), turning with the part if it is laid at an angle in this wall's plane
      const A = rot ? rot.a * Math.PI / 180 : 0, co = Math.cos(A), si = Math.sin(A);
      if (!worldPolys) polys = polys.map(pl => pl.map(([pa, pb]) => [ca + pa * co - pb * si, cb + pa * si + pb * co]));
      const bb = polys.map(bbox2).reduce((r, q) => [Math.min(r[0], q[0]), Math.min(r[1], q[1]), Math.max(r[2], q[2]), Math.max(r[3], q[3])]);
      opens.push({ uid: c.uid, ax, sign: sg, polys, kind, label, bb, a, b, m });
    });

    /* ── split position ── */
    let sp = o.splitPos;
    if (sp == null || !isFinite(sp)) {
      sp = Es / 2;
      const ports = opens.filter(op => op.ax !== s && (op.m || '').startsWith('port'));
      const sIdx = OTH[ports.length ? ports[0].ax : 'x'].indexOf(s);
      if (ports.length && sIdx >= 0) { const bb = ports[0].bb, mid = sIdx === 0 ? (bb[0] + bb[2]) / 2 : (bb[1] + bb[3]) / 2; if (mid > Es * 0.2 && mid < Es * 0.8) { sp = mid; res.notes.push(T(`קו החלוקה הוצב בגובה מרכז השקע (${nm(comps.find(q => q.uid === ports[0].uid), 'he')}) - כך הפתח נחצה בין שני החלקים ולא צריך מנגנון צד בתבנית. אפשר לשנות במחוון.`, `The split was placed at the centre of the port (${nm(comps.find(q => q.uid === ports[0].uid), 'en')}) so its opening is shared by both halves and needs no side action. Change it with the slider.`)); } }
      sp = Math.round(sp * 2) / 2;
    }
    const nb = o.bodies === 3 && !stl ? 3 : 2;
    let sp2 = null;
    if (nb === 3) {
      // joints: base cap ↔ tube, tube ↔ cover cap
      const d1 = clamp(Math.round(Es * 0.15), t + 6, 30), d2 = clamp(Math.round(Es * 0.12), t + 6, 25);
      sp = o.splitPos != null && isFinite(o.splitPos) ? o.splitPos : (baseMin ? d1 : Es - d1);
      sp2 = o.splitPos2 != null && isFinite(o.splitPos2) ? o.splitPos2 : (baseMin ? Es - d2 : d2);
      sp2 = clamp(sp2, t + 2, Es - t - 2);
      if (baseMin ? sp2 < sp + 10 : sp2 > sp - 10) sp2 = baseMin ? Math.min(Es - t - 2, sp + 10) : Math.max(t + 2, sp - 10);
    }
    sp = clamp(sp, t + 2, Es - t - 2);
    // a parting surface that follows the product (or a plane); sp stays as its average height
    const SF = o.splitField && o.splitField.s === s && !o.splitField.flat ? o.splitField : null;
    if (o.splitField && o.splitField.s === s && o.splitField.flat) sp = o.splitField.mean;
    if (SF) sp = SF.mean;
    const spAt = (pu, pv) => SF ? SF.get(pu, pv) : sp;
    const baseRange = baseMin ? [0, sp] : [sp, Es];
    const coverRange = nb === 3 ? (baseMin ? [sp2, Es] : [0, sp2]) : (baseMin ? [sp, Es] : [0, sp]);
    const midRange = nb === 3 ? [Math.min(sp, sp2), Math.max(sp, sp2)] : null;
    const inBase = sv => baseMin ? sv <= sp : sv >= sp;
    res.prims.mid = [];
    res.split = { s, pos: sp, pos2: sp2, baseMin, bodies: nb, curved: !!SF, range: SF ? [r1(SF.min), r1(SF.max)] : null };

    /* openings vs. the split line - holes in walls parallel to the pull need side actions in the mould */
    opens.forEach(op => {
      const c = comps.find(q => q.uid === op.uid);
      res.openings.push(op);
      if (op.ax === s) return;
      const k = OTH[op.ax].indexOf(s), lo = k === 0 ? op.bb[0] : op.bb[1], hi = k === 0 ? op.bb[2] : op.bb[3];
      const opc = { x: 0, y: 0, z: 0 }; opc[op.ax] = c ? (op.sign > 0 ? c[op.ax] + c[SZ[op.ax]] : c[op.ax]) : 0; opc[op.a] = (op.bb[0] + op.bb[2]) / 2; opc[op.b] = (op.bb[1] + op.bb[3]) / 2;
      const spO = spAt(opc[u], opc[v]); op.straddle = lo < spO - 0.3 && hi > spO + 0.3;
      if (im && !op.straddle && op.kind !== 'grille') issue('warn', `${nm(c, 'he')}: פתח בדופן הצד דורש "מנגנון צד" בתבנית`, `${nm(c, 'en')}: a side-wall hole needs a side action in the mould`,
        'פתח בדופן שמקבילה לכיוון פתיחת התבנית לא משתחרר בפתיחה רגילה - צריך מחליק (slider) שמייקר את התבנית.', 'A hole in a wall parallel to the mould opening cannot release on its own - it needs a slide, which adds tooling cost.',
        `כדאי שהפתח יחצה את קו החלוקה (עכשיו ב-${r1(sp)} mm): הזיזי את הרכיב או את קו החלוקה כך שחצי מהפתח יהיה בכל חלק.`, `Let the hole straddle the parting line (now at ${r1(sp)} mm): move the part or the split so half the hole is in each half.`, [op.uid],
        { type: 'split', pos: Math.round(((lo + hi) / 2) * 2) / 2 });
      else if (im && op.kind === 'grille' && !op.straddle) res.notes.push(T(`${nm(c, 'he')}: חורי הרשת בדופן הצד דורשים מנגנון צד או תכנון מחדש (חורים בדופן הניצבת לקו החלוקה).`, `${nm(c, 'en')}: grille holes in a side wall need a side action, or move the grille to a wall facing the mould opening.`));
    });

    // joints along s: [position, body below it (the one whose lip rises past it)]
    const joints = () => nb === 3 ? [[sp, 'base'], [sp2, 'mid']] : [[sp, 'base']];
    /* ── housing: hollow walls, split in two halves, with the openings cut ── */
    const slabs = [];
    if (!stl) {
      const W = env.W, D = env.D, H = env.H;
      if (env.shape === 'box' || (env.shape === 'rounded' && rr + t < 0.6)) {
        slabs.push({ ax: 'z', poly: rect(0, 0, W, D), a0: 0, a1: t, sign: -1 }, { ax: 'z', poly: rect(0, 0, W, D), a0: H - t, a1: H, sign: 1 });
        slabs.push({ ax: 'y', poly: rect(0, 0, W, H), a0: 0, a1: t, sign: -1 }, { ax: 'y', poly: rect(0, 0, W, H), a0: D - t, a1: D, sign: 1 });
        slabs.push({ ax: 'x', poly: rect(0, 0, D, H), a0: 0, a1: t, sign: -1 }, { ax: 'x', poly: rect(0, 0, D, H), a0: W - t, a1: W, sign: 1 });
        if (o.lip) joints().forEach(([jp, lower]) => {
          const hl = 1.5, l0 = baseMin ? jp : jp - hl, l1 = baseMin ? jp + hl : jp;
          [['y', 0, t / 2, t, -1], ['y', D, D - t, D - t / 2, 1], ['x', 0, t / 2, t, -1], ['x', W, W - t, W - t / 2, 1], ['z', 0, t / 2, t, -1], ['z', H, H - t, H - t / 2, 1]].forEach(([ax, , a0, a1, sg]) => {
            if (ax === s) return;
            const [p, q] = OTH[ax], ext = { x: W, y: D, z: H };
            let poly = rect(t / 2, t / 2, ext[p] - t / 2, ext[q] - t / 2);
            const k = OTH[ax].indexOf(s); poly = clipHP(clipHP(poly, pt => pt[k] - l0), pt => l1 - pt[k]);
            if (poly.length >= 3) slabs.push({ ax, poly, a0, a1, sign: sg, lip: 1, body: lower });
          });
        });
      } else {
        const R0 = env.shape === 'cyl' ? env.W / 2 : Math.min(env.radius || 0, W / 2, D / 2);
        const outline = off => {
          const pts = [];
          if (env.shape === 'cyl') { const n = 48, R = W / 2 - off; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; pts.push([W / 2 + R * Math.cos(a), D / 2 + R * Math.sin(a)]); } return pts; }
          const r = Math.max(0.01, R0 - off);
          [[W - R0, D - R0, 0], [R0, D - R0, Math.PI / 2], [R0, R0, Math.PI], [W - R0, R0, Math.PI * 1.5]].forEach(([cx, cy, a0]) => { for (let i = 0; i <= 5; i++) { const a = a0 + i / 5 * Math.PI / 2; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } });
          return pts;
        };
        const out0 = outline(0), in0 = outline(t), mid0 = outline(t / 2);
        slabs.push({ ax: 'z', poly: out0, a0: 0, a1: t, sign: -1 }, { ax: 'z', poly: out0, a0: H - t, a1: H, sign: 1 });
        const sides = (A, B, z0, z1, lipBody) => A.forEach((p, i) => {
          const j = (i + 1) % A.length, q = A[j];
          let nx = q[1] - p[1], ny = -(q[0] - p[0]); const L = Math.hypot(nx, ny) || 1; nx /= L; ny /= L;
          slabs.push({ ax: 'z', poly: [p, q, B[j], B[i]], a0: z0, a1: z1, side: { n: { x: nx, y: ny }, mid: [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2] }, lip: lipBody ? 1 : 0, body: lipBody || null });
        });
        sides(out0, in0, t, H - t, 0);
        if (o.lip && s === 'z') joints().forEach(([jp, lower]) => sides(mid0, in0, baseMin ? jp : jp - 1.5, baseMin ? jp + 1.5 : jp, lower));
        else if (o.lip) res.notes.push(T('בצורה מעוגלת עם חלוקה לאורך - את השפה (lip) יש לשרטט ידנית לאורך קו החלוקה.', 'Rounded shape split lengthwise: draw the lip along the parting line by hand.'));
      }
      // cut, split, and build
      slabs.forEach(sl => {
        const holes = [];
        let zCuts = [];
        opens.forEach(op => {
          if (sl.side) {
            if (op.ax === 'z') return;
            const nn = op.ax === 'x' ? sl.side.n.x : sl.side.n.y;
            if (nn * op.sign < 0.55) return;
            const lat = op.ax === 'x' ? sl.side.mid[1] : sl.side.mid[0];
            op.polys.forEach(pl => { const bb = bbox2(pl); if (lat >= bb[0] - 0.4 && lat <= bb[2] + 0.4) zCuts.push([bb[1], bb[3]]); });
            return;
          }
          if (op.ax !== sl.ax || op.sign !== sl.sign) return;
          op.polys.forEach(pl => holes.push(pl));
        });
        (nb === 3 ? ['base', 'mid', 'cover'] : ['base', 'cover']).forEach(h => {
          const [r0, r2] = h === 'base' ? baseRange : h === 'mid' ? midRange : coverRange;
          let a0 = sl.a0, a1 = sl.a1, poly = sl.poly;
          if (sl.lip) { if (h !== (sl.body || 'base')) return; } // a lip belongs to the lower body and rises past its joint
          else if (sl.ax === s) { a0 = Math.max(a0, r0); a1 = Math.min(a1, r2); if (a1 - a0 < 0.01) return; }
          else { const k = OTH[sl.ax].indexOf(s); poly = clipHP(clipHP(poly, p => p[k] - r0), p => r2 - p[k]); if (poly.length < 3 || Math.abs(area2(poly)) < 1e-3) return; }
          const col = h === 'base' ? cols.hb : h === 'mid' ? cols.hm : cols.hc, tag = { housing: 1, wallAx: sl.side ? null : sl.ax, nrm: sl.side ? sl.side.n : null };
          if (zCuts.length) {
            let ranges = [[a0, a1]];
            zCuts.forEach(([z0, z1]) => { const nr = []; ranges.forEach(([p0, p1]) => { if (z1 <= p0 || z0 >= p1) nr.push([p0, p1]); else { if (z0 > p0) nr.push([p0, z0]); if (z1 < p1) nr.push([z1, p1]); } }); ranges = nr; });
            ranges.forEach(([p0, p1]) => tiles(poly, p0, p1).forEach(([q, z0, z1, sk]) => { const pr = prismAx(sl.ax, q, z0, z1, col, Object.assign({}, tag, sk)); if (pr) half(h).push(pr); }));
          } else convexDecomp(poly, holes).forEach(pc => tiles(pc, a0, a1).forEach(([q, z0, z1, sk]) => { const pr = prismAx(sl.ax, q, z0, z1, col, Object.assign({}, tag, sk)); if (pr) half(h).push(pr); }));
        });
      });
    } else res.notes.push(T('המעטפת נלקחה מקובץ ה-STL שלך: הכלי לא חוצה אותה לשני חלקים ולא חותך בה פתחים - הפלסטיקה הפנימית והפתחים הנדרשים מופיעים כאן, ואת החלוקה יש לבצע ב-CAD.', 'The shell comes from your STL: the tool does not split it or cut openings - the internal plastics and the required openings are listed here; do the split in CAD.'));

    /* ── closure: screw bosses (pairs meeting at the split) ── */
    // fasteners: what the user actually has (PT screws, or machine screws into inserts)
    const F = o.fast || { type: 'pt', d: +o.screw || 2.5 };
    const d = +F.d || +o.screw || 2.5, ins = F.type === 'heat' || F.type === 'press';
    const OD = ins && F.insOD > 0 ? r1(+F.insOD + 2 * Math.max(1.2, 0.5 * t)) : r1(M.od * d);
    const pilot = ins && F.insHole > 0 ? r1(+F.insHole) : r1(M.hole * d), clr = r1(d + 0.3);
    const eng = ins && F.insLen > 0 ? r1(+F.insLen + 0.5) : r1(M.eng * d);
    const fastName = ins ? T(`בורג מכונה M${d} לתותב ${F.type === 'heat' ? 'מוחם' : 'נלחץ'}${F.insOD ? ` Ø${F.insOD}×${F.insLen || '?'}` : ''}`, `M${d} machine screw into a ${F.type === 'heat' ? 'heat-set' : 'press-fit'} insert${F.insOD ? ` Ø${F.insOD}×${F.insLen || '?'}` : ''}`) : T(`בורג לפלסטיק (PT) ${d} mm`, `PT plastic screw ${d} mm`);
    res.nums = { wall: t, wallRange: M.wall, ribT, ribH: r1(ribHk * t), ribGap: r1(2 * t), d, OD, pilot, clr, eng, draft: im ? (G.draft > 0 ? G.draft + '°' : '0.5-1°') : '-', fastName, ins, guide: !!(o.guide && Object.values(o.guide).some(v => +v > 0)), ribHk, lipH: 1.5, lipT: r1(t / 2), mat: M.n, apx: !!M.apx, im };
    if (t < M.wall[0] || t > M.wall[1]) issue('warn', 'עובי הדופן מחוץ לטווח המומלץ לחומר', 'Wall thickness outside the range for this material', `ל${M.n.he} מומלץ ${M.wall[0]}-${M.wall[1]} mm; עכשיו ${t} mm.`, `${M.n.en}: ${M.wall[0]}-${M.wall[1]} mm recommended; now ${t} mm.`, 'שני את עובי הדופן בחלון "מוצר".', 'Change the wall in the Product panel.');
    const wantScrews = o.join !== 'snap';
    const cU = (I[u + '0'] + I[u + '1']) / 2, cV = (I[v + '0'] + I[v + '1']) / 2;
    const bossOk = (pu, pv) => {
      const sp = spAt(pu, pv);
      const rad = OD / 2 + 0.6;
      for (const sv of [baseMin ? sp - 1 : sp + 1, baseMin ? sp + 1 : sp - 1]) {
        if (!inside(P3(sv, pu, pv))) return false;
        for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; if (!inside(P3(sv, pu + rad * Math.cos(a), pv + rad * Math.sin(a)))) return false; }
      }
      let lo = reach(P3(sp, pu, pv), s, -1), hi = reach(P3(sp, pu, pv), s, 1);
      if (nb === 3) { if (baseMin) hi = Math.min(hi, eng + 3); else lo = Math.min(lo, eng + 3); }
      return freeOf(boxOf(pu - rad, pu + rad, pv - rad, pv + rad, sp - lo, sp + hi), 0.6) ? { lo: sp - lo, hi: sp + hi, sp } : false;
    };
    let bosses = []; const needLen = [];
    if (wantScrews) {
      // candidates: points near the inner wall at the split, where a boss column is free of parts
      const stepG = Math.max(1.5, Math.min(4, Math.max(I[u + '1'] - I[u + '0'], I[v + '1'] - I[v + '0']) / 60));
      const sv0 = sp + toBase * 1, near_ = OD / 2 + 4.5, cand = [];
      let edge = 0;
      for (let pu = I[u + '0']; pu <= I[u + '1']; pu += stepG) for (let pv = I[v + '0']; pv <= I[v + '1']; pv += stepG) {
        const p0 = P3(spAt(pu, pv) + toBase, pu, pv); if (!inside(p0)) continue;
        const dw = Math.min(reach(p0, u, 1, near_ + 1), reach(p0, u, -1, near_ + 1), reach(p0, v, 1, near_ + 1), reach(p0, v, -1, near_ + 1));
        if (dw < stepG) edge++;
        if (dw < OD / 2 + 0.7 || dw > near_) continue;
        const ok = bossOk(pu, pv); if (ok) cand.push({ u: pu, v: pv, lo: ok.lo, hi: ok.hi, sp: ok.sp, dw });
      }
      const perim = edge * stepG;
      const want = clamp(Math.round(perim / 60), 2, 12);
      // spread them evenly: start far from the centre, then always take the candidate farthest from those chosen
      const cu0 = cand.reduce((a2, q) => a2 + q.u, 0) / (cand.length || 1), cv0 = cand.reduce((a2, q) => a2 + q.v, 0) / (cand.length || 1);
      cand.sort((p1, p2) => Math.hypot(p2.u - cu0, p2.v - cv0) - Math.hypot(p1.u - cu0, p1.v - cv0));
      const minSep = Math.max(OD * 3, perim / want * 0.5);
      while (bosses.length < want && cand.length) {
        let best = null, bd = -1;
        cand.forEach(q => { const dmin = bosses.length ? Math.min(...bosses.map(b => Math.hypot(b.u - q.u, b.v - q.v))) : Infinity; const score = bosses.length ? dmin - q.dw * 0.5 : Math.hypot(q.u - cu0, q.v - cv0); if (dmin >= minSep && score > bd) { bd = score; best = q; } });
        if (!best) break;
        bosses.push(best); const rad = OD / 2 + 0.6; blocks.push(boxOf(best.u - rad, best.u + rad, best.v - rad, best.v + rad, best.lo, best.hi));
      }
      res.nums.perim = Math.round(perim);
      bosses.forEach((b, i) => {
        const sp = b.sp != null ? b.sp : spAt(b.u, b.v);
        const bF = baseMin ? b.lo : b.hi, cF = baseMin ? b.hi : b.lo, hb = Math.abs(sp - bF), hc = Math.abs(cF - sp);
        needLen.push([hb + Math.min(eng, hc) , hb + hc - 1]);
        const embed = toBase * 0.4;
        const pb = [ringS(b.u, b.v, OD / 2, clr / 2, bF + embed, sp, cols.fb)], pc = [ringS(b.u, b.v, OD / 2, pilot / 2, sp, cF - embed, cols.fc)];
        // ribs to the nearest walls, or gussets when it stands alone
        let walls = 0;
        [[u, 1], [u, -1], [v, 1], [v, -1]].forEach(([ax, dir]) => {
          const p = P3(sp + toBase * Math.min(1, hb / 2), b.u, b.v), dist = reach(p, ax, dir) - OD / 2;
          if (dist > 0.2 && dist < 9) {
            walls++;
            const w0 = OD / 2 - 0.3, w1 = OD / 2 + dist + 0.4, hw = ribT / 2;
            const poly = ax === u ? rect(b.u + dir * w0, b.v - hw, b.u + dir * w1, b.v + hw) : rect(b.u - hw, b.v + dir * w0, b.u + hw, b.v + dir * w1);
            pb.push(prismS(poly, bF + embed, sp + toBase * Math.max(0, hb * 0.35)));
            if (hc > 3) pc.push(prismS(poly, cF - embed, sp - toBase * Math.max(0, hc * 0.35)));
          }
        });
        if (!walls && hb > 2 * OD) [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([du, dv]) => {
          const gl = Math.min(OD, 4), gh = Math.min(hb * 0.6, 3 * t * 1.5), hw = ribT / 2;
          // triangular gusset in the plane (radial, s)
          const base0 = bF + embed, dirS = -toBase;
          const ptsR = [[OD / 2 - 0.2, 0], [OD / 2 + gl, 0], [OD / 2 - 0.2, gh]];
          const tdir = { x: 0, y: 0, z: 0 }; tdir[du ? v : u] = ribT;
          const pts = ptsR.map(([r, hh]) => P3(base0 + dirS * hh, b.u + du * r - (du ? 0 : hw), b.v + dv * r - (dv ? 0 : hw)));
          pb.push({ t: 'p', pts, dir: tdir, c: cols.fb });
        });
        pb.forEach(p => { if (p) p.c = cols.fb; }); pc.forEach(p => { if (p) p.c = cols.fc; });
        feat('boss', 'base', 'בליטת בורג (צד הכנסת הבורג)', 'Screw boss (screw side)', T(`חור מעבר Ø${clr} ל${fastName.he}, קוטר חיצוני Ø${OD}. בדופן החיצונית: שקע לראש הבורג${F.head ? ` Ø${r1(+F.head + 0.5)}` : ''}.`, `Clearance hole Ø${clr} for the ${fastName.en}, OD Ø${OD}. Outside: a counterbore for the head${F.head ? ` Ø${r1(+F.head + 0.5)}` : ''}.`), `Ø${OD}/Ø${clr} · h ${r1(hb)}`, [], pb);
        if (nb === 3 && !walls) issue('warn', 'בליטת בורג בצינור בלי חיבור לדופן', 'Tube boss not tied to a wall', 'בגוף צינור אין רצפה - הבליטה חייבת להיות מחוברת לדופן בצלע.', 'A tube has no floor - the boss must be tied to the wall with a rib.', 'קרבי את הרכיבים פחות לדפנות ליד הפינות.', 'Keep parts a little away from the walls near the corners.');
        feat('boss', nb === 3 ? 'mid' : 'cover', nb === 3 ? 'בליטת בורג בצינור (צד ההברגה)' : 'בליטת בורג (צד ההברגה)', nb === 3 ? 'Screw boss in the tube (thread side)' : 'Screw boss (thread side)', (ins ? T(`חור לתותב Ø${pilot} בעומק ${eng} mm (לפי מידות התותב שהזנת - לאמת מול גיליון היצרן).`, `Insert hole Ø${pilot}, ${eng} mm deep (from the insert you entered - check the maker's sheet).`) : T(`חור קדם Ø${pilot} (${M.hole}d), עומק הברגה נדרש ${eng} mm (${M.eng}d)${M.fdm ? ' - בהדפסה עדיף תותב הברגה מוחם (heat-set insert)' : ''}.`, `Pilot hole Ø${pilot} (${M.hole}d), thread engagement ${eng} mm (${M.eng}d)${M.fdm ? ' - for prints prefer a heat-set insert' : ''}.`)), `Ø${OD}/Ø${pilot} · h ${r1(hc)}`, [], pc);
        if (hc < eng - 0.1) issue('warn', 'עומק ההברגה קצר מדי', 'Thread engagement too short', `בצד ההברגה הבליטה רק ${r1(hc)} mm; צריך לפחות ${eng} mm (${M.eng}×קוטר הבורג).`, `The thread-side boss is only ${r1(hc)} mm; it needs ≥ ${eng} mm (${M.eng}× screw diameter).`, 'הזיזי את קו החלוקה לכיוון חלק הבסיס, או החליפי את צדדי ההברגה.', 'Move the split toward the base half, or swap which half is threaded.', [], { type: 'split', pos: Math.round((baseMin ? cF - eng - 0.5 : cF + eng + 0.5) * 2) / 2 });
        if (hb > 3 * OD) res.notes.push(T(`בליטת בורג ${i + 1}: גובה ${r1(hb)} mm - יותר מפי 3 מהקוטר; הוספתי צלעות תמיכה. אפשר גם להאריך את בליטת המכסה ולקצר את זו.`, `Boss ${i + 1}: ${r1(hb)} mm tall - over 3× its OD; ribs added. You can also lengthen the cover boss and shorten this one.`));
      });
      // screw length: through the screw-side boss (from the outside wall), plus the thread engagement
      if (needLen.length) {
        // each boss gets the shortest standard length that reaches full engagement without poking out; a curved
        // parting line can mean two lengths (the screw-side bosses differ in height)
        const STD = [4, 5, 6, 8, 10, 12, 14, 16, 18, 20, 25, 30];
        const per = needLen.map(([lo, hi]) => STD.find(L => L >= lo && L <= Math.max(hi, lo)) || STD.find(L => L >= lo) || Math.ceil(lo));
        const list = [...new Set(per)].sort((a2, b2) => a2 - b2), cnt = {}; per.forEach(L => cnt[L] = (cnt[L] || 0) + 1);
        const rec = +Object.keys(cnt).sort((a2, b2) => cnt[b2] - cnt[a2])[0];
        const mn = Math.min(...needLen.map(q => q[0])), mx = Math.max(...needLen.map(q => q[1]));
        res.nums.screwLen = { min: r1(mn), max: r1(mx), rec, list, per };
        if (list.length > 1) res.notes.push(T(`קו החלוקה עולה ויורד, ולכן בליטות הברגים בגבהים שונים: אורכי בורג ${list.join(' / ')} mm (לפי בליטה). אפשר לאחד לאורך אחד אם משווים את גובה הבליטות בצד ההברגה.`, `The parting line rises and falls, so the bosses differ in height: screw lengths ${list.join(' / ')} mm (per boss). You can use one length by evening out the thread-side bosses.`));
        if (F.len > 0 && F.len < Math.max(...needLen.map(q => q[0])) - 0.3) issue('warn', `הבורג קצר מדי (${F.len} mm)`, `Screw too short (${F.len} mm)`, `לפי בליטות הברגים צריך לפחות ${r1(mn)} mm כדי לקבל עומק הברגה מלא.`, `The bosses need at least ${r1(mn)} mm for full thread engagement.`, `בורג ${rec} mm, או הגבהת בליטות ההברגה.`, `A ${rec} mm screw, or taller thread bosses.`);
        if (F.len > 0 && F.len > Math.min(...needLen.map(q => q[1])) + 0.3) issue('warn', `הבורג ארוך מדי (${F.len} mm)`, `Screw too long (${F.len} mm)`, `מעבר ל-${r1(mx)} mm הבורג יוצא מבליטת ההברגה.`, `Beyond ${r1(mx)} mm it pokes out of the thread boss.`, `בורג ${rec} mm.`, `A ${rec} mm screw.`);
      }
      if (bosses.length < want) issue(bosses.length < 2 ? 'error' : 'warn', `נמצא מקום רק ל-${bosses.length} מתוך ${want} ברגי סגירה`, `Room for only ${bosses.length} of ${want} closing screws`, 'עמודי הברגים חוצים את כל גובה המוצר ונתקלים ברכיבים.', 'Screw columns run through the whole product and hit parts.', 'פני מקום ליד הפינות (≈' + r1(OD + 2) + ' מ״מ), או בחרי סגירה בתפסנים / משולבת.', 'Free the corners (≈' + r1(OD + 2) + ' mm) or choose snaps / mixed closure.');
    }

    /* ── closure: snap hooks on a joint (beam on the lower body, hook into the upper body's wall) ── */
    let snaps = 0;
    const snapJoint = (jp, lowerBody, toLower) => {
      const tb = r1(clamp(0.55 * t, 0.8, 2)), Lb = r1(clamp(7 * tb, 5, 12)), bw = 6, y = r1(Math.min(0.67 * M.eps * Lb * Lb / tb, 0.7 * t));
      res.nums.snap = { tb, Lb, bw, y, eps: M.eps };
      const cand = [];
      [[u, 0], [u, 1], [v, 0], [v, 1]].forEach(([ax, side]) => {
        const other = ax === u ? v : u, len = I[other + '1'] - I[other + '0'], n = len > 90 ? 2 : len > 30 ? 1 : 0;
        for (let k = 0; k < n; k++) cand.push({ ax, side, other, at: I[other + '0'] + len * (n === 1 ? 0.5 : (k ? 0.72 : 0.28)) });
      });
      let n = 0;
      cand.forEach(cd => {
        const mu0 = cd.ax === u ? (I[u + '0'] + I[u + '1']) / 2 : cd.at, mv0 = cd.ax === v ? (I[v + '0'] + I[v + '1']) / 2 : cd.at;
        const jpL = lowerBody === 'base' && SF ? SF.get(mu0, mv0) : jp, mid = P3(jpL, mu0, mv0);
        if (!inside(mid)) return;
        const dir = cd.side ? 1 : -1, wallPos = mid[cd.ax] + dir * reach(mid, cd.ax, dir);
        const in0 = wallPos - dir * 0.1, in1 = wallPos - dir * (0.1 + tb);
        const s0 = jpL + toLower * 2, s1 = jpL - toLower * Lb;
        const fp = cd.ax === u ? [in0, in1, cd.at - bw / 2, cd.at + bw / 2] : [cd.at - bw / 2, cd.at + bw / 2, in0, in1];
        const bx = boxOf(fp[0], fp[1], fp[2], fp[3], s0, s1);
        if (!freeOf(bx, 0.4)) return;
        blocks.push(bx);
        const beam = prismS(rect(fp[0], fp[2], fp[1], fp[3]), s0, s1, fcol(lowerBody));
        const h0 = wallPos - dir * 0.1, h1 = wallPos + dir * y;
        const hk = cd.ax === u ? rect(h0, cd.at - bw / 2, h1, cd.at + bw / 2) : rect(cd.at - bw / 2, h0, cd.at + bw / 2, h1);
        const hook = prismS(hk, s1 + toLower * 1.6, s1, fcol(lowerBody));
        feat('snap', lowerBody, 'תפסן סגירה', 'Closing snap', T(`זרוע ${tb}×${bw} באורך ${Lb} mm, תפס ${y} mm (ε=${Math.round(M.eps * 1000) / 10}%). בחלק שמעליו: חלון/מדף שמקבל את התפס.`, `Beam ${tb}×${bw}, ${Lb} mm long, ${y} mm undercut (ε=${Math.round(M.eps * 1000) / 10}%). The part above: a window/ledge for the hook.`), `${tb}×${bw}×${Lb} · y ${y}`, [], [beam, hook]);
        n++;
      });
      if (n < 2) issue('warn', 'אין מספיק מקום לתפסנים', 'Not enough room for snaps', 'התפסנים יושבים על הדופן ליד קו החלוקה ונתקלים ברכיבים.', 'Snaps sit on the wall by the split and hit parts.', 'פני מקום ליד הדפנות או עברי לברגים.', 'Free the walls near the split or use screws.');
      snaps += n;
    };
    if (!stl) {
      if (o.join !== 'screw') snapJoint(sp, 'base', toBase);
      if (nb === 3) snapJoint(sp2, 'mid', toBase);   // the cover cap snaps onto the tube (no screws seen on top)
      if (snaps && im) res.notes.push(T('תפסן עם שן כלפי חוץ יוצר "אנדרקאט" - בתבנית צריך מחלץ משופע (lifter) או חלון מאחורי השן.', 'An outward hook is an undercut - the mould needs a lifter, or a window behind the hook.'));
    }

    /* ── seats for every part: locators, standoffs, cradles, hold-downs ── */
    res.nums.parts = 0;
    comps.forEach(c => {
      const m = modelOf(c), sp_ = specOf(c);
      const rot = c.rot && Math.abs(c.rot.a) > 0.01 ? c.rot : null;
      const rotS = rot && rot.ax === s ? rot : null;
      if (rot && !rotS) res.notes.push(T(`${nm(c, 'he')} מוטה סביב ציר אחר - התמיכות שלו חושבו לפי המעטפת שלו; בדקי אותן ב-CAD.`, `${nm(c, 'en')} is tilted around another axis - its supports follow its bounding box; check them in CAD.`));
      const cc = { x: c.x + c.w / 2, y: c.y + c.d / 2, z: c.z + c.h / 2 };
      const fu = rotS ? rotS.u / 2 : c[SZ[u]] / 2, fv = rotS ? rotS.v / 2 : c[SZ[v]] / 2;
      const A = rotS ? rotS.a * Math.PI / 180 : 0, co = Math.cos(A), si = Math.sin(A);
      const L2W = ([pu, pv]) => [cc[u] + pu * co - pv * si, cc[v] + pu * si + pv * co];
      const W2L = (wu, wv) => { const du = wu - cc[u], dv = wv - cc[v]; return [du * co + dv * si, -du * si + dv * co]; };
      const lrect = (a0, b0, a1, b1) => rect(a0, b0, a1, b1).map(L2W);
      const sLo = c[s], sHi = c[s] + c[SZ[s]];
      // which half: the nearer floor along s
      const pLo = P3(sLo - 0.05, cc[u], cc[v]), pHi = P3(sHi + 0.05, cc[u], cc[v]);
      const gLo = inside(pLo) ? reach(pLo, s, -1) + 0.05 : 0, gHi = inside(pHi) ? reach(pHi, s, 1) + 0.05 : 0;
      const lowIsBase = baseMin;
      const hh = (gLo <= gHi) === lowIsBase ? 'base' : 'cover';
      const dirF = (hh === 'base') === baseMin ? -1 : 1;           // toward this part's floor
      const near = dirF < 0 ? sLo : sHi, far = dirF < 0 ? sHi : sLo;
      const floorAt = (pu, pv) => { const [wu, wv] = L2W([pu, pv]); const p = P3(near + dirF * 0.05, wu, wv); return inside(p) ? near + dirF * (reach(p, s, dirF) + 0.05) : near; };
      const gaps = [[0, 0], [fu * 0.8, fv * 0.8], [-fu * 0.8, fv * 0.8], [fu * 0.8, -fv * 0.8], [-fu * 0.8, -fv * 0.8]].map(([a, b]) => Math.abs(near - floorAt(a, b)));
      const gap = Math.min(...gaps), gapMax = Math.max(...gaps);
      const opp = Math.abs((dirF < 0 ? gHi : gLo));
      const col = fcol(hh), oh = hh === 'base' ? 'cover' : 'base';
      const sAt = (floor, h) => floor - dirF * h;   // h above the floor
      const pcbT = ['mini'].includes(m) ? 1.0 : 1.6;
      const sizeS = c[SZ[s]];
      const okRect = (poly, s0, s1) => { const bb = bbox2(poly); const bx = boxOf(bb[0], bb[2], bb[1], bb[3], s0, s1); if (!freeOf(bx, 0.15, c)) return false; return [[bb[0], bb[1]], [bb[2], bb[3]], [bb[0], bb[3]], [bb[2], bb[1]]].every(([pu, pv]) => inside(P3((s0 + s1) / 2, pu, pv))); };
      // is the part resting on another part?
      const restOn = comps.find(o2 => o2 !== c && Math.abs((dirF < 0 ? (o2[s] + o2[SZ[s]]) : o2[s]) - near) < 0.8 && E.separation(Object.assign({}, c, { [s]: c[s] + dirF * 0.9 }), o2) < 0);
      let held = gap <= 0.6, supported = held, captured = false;
      const L = []; // prims for this part
      // the real outline of the part where it meets its seat, from the model's primitives (part-local coordinates)
      const flipC = !!c.face && !!ctx.outSign && ctx.outSign(c) < 0;
      let prs = []; try { prs = g.TOCHEN_R3D.worldPrims(c, flipC); } catch (e) { prs = []; }
      const mpts = c.meshId ? meshPts(c, flipC) : null;
      const contour = (ax, side, nearV, toLoc, fb) => {
        if (rot && rot.ax !== ax) return fb;
        if (mpts) return contourPts(mpts, ax, side, nearV, p2 => toLoc(p2), fb);
        const fs = prs.map(p => footOf(p, ax));
        const zone = fs.filter(f => side < 0 ? f.lo <= nearV + 1.2 : f.hi >= nearV - 1.2);
        if (!zone.length) return fb;
        const lb = [Infinity, Infinity, -Infinity, -Infinity];
        zone.forEach(f => f.pts.forEach(pt => { const q = toLoc(pt); lb[0] = Math.min(lb[0], q[0]); lb[1] = Math.min(lb[1], q[1]); lb[2] = Math.max(lb[2], q[0]); lb[3] = Math.max(lb[3], q[1]); }));
        // anything wider above the seat zone (an overhang) limits how tall the hugging ribs may be
        let lim = Infinity;
        fs.forEach(f => { if (zone.includes(f)) return; const qs = f.pts.map(toLoc); if (qs.some(q => q[0] < lb[0] - 0.3 || q[0] > lb[2] + 0.3 || q[1] < lb[1] - 0.3 || q[1] > lb[3] + 0.3)) lim = Math.min(lim, side < 0 ? f.lo - nearV : nearV - f.hi); });
        const big = zone.filter(f => f.circle).sort((p1, p2) => p2.circle.r - p1.circle.r)[0];
        let circle = null;
        if (big && 2 * big.circle.r >= 0.9 * (lb[2] - lb[0]) && 2 * big.circle.r >= 0.9 * (lb[3] - lb[1])) circle = { c: toLoc(big.circle.c), r: big.circle.r };
        return { x0: lb[0], y0: lb[1], x1: lb[2], y1: lb[3], circle, lim: Math.max(0.8, lim) };
      };
      const toLocS = pt => W2L(pt[0], pt[1]);
      const fbS = { x0: -fu, y0: -fv, x1: fu, y1: fv, circle: null, lim: Infinity };
      const B = contour(s, dirF, near, toLocS, fbS), Bt = contour(s, -dirF, far, toLocS, fbS);
      const Bc = [(B.x0 + B.x1) / 2, (B.y0 + B.y1) / 2];
      // hugging ribs on the floor: arcs around round parts, L-corners (+ mid-side ribs) around the real outline otherwise
      const locators = (hLoc, sBase, K) => {
        K = K || B; const cl = 0.2;
        hLoc = Math.min(hLoc, K.lim - 0.3);
        if (hLoc < 0.8) return 0;
        let n = 0;
        const s1 = sAt(sBase, hLoc);
        const put = (pl, cu, cv) => { const fl = floorAt(cu, cv), s0 = fl + dirF * 0.4, w = pl.map(L2W); if (okRect(w, s0, s1)) { L.push(prismS(w, s0, s1, col)); return true; } return false; };
        if (K.circle) {
          const [cx, cy] = K.circle.c, r = K.circle.r, half_ = 24 * Math.PI / 180;
          [45, 135, 225, 315].forEach(dg => { const a = dg * Math.PI / 180; if (put(arcPoly(cx, cy, r + cl, r + cl + ribT, a - half_, a + half_), cx + r * Math.cos(a), cy + r * Math.sin(a))) n++; });
          return n;
        }
        const { x0, y0, x1, y1 } = K, Lg = Math.min(6, Math.max(2.5, 0.25 * Math.min(x1 - x0, y1 - y0)));
        [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([su, sv]) => {
          const ex = su > 0 ? x1 : x0, ey = sv > 0 ? y1 : y0;
          const wa = rect(ex - su * Lg, ey + sv * cl, ex + su * (cl + ribT), ey + sv * (cl + ribT)).map(L2W);
          const wb = rect(ex + su * cl, ey - sv * Lg, ex + su * (cl + ribT), ey + sv * (cl + ribT)).map(L2W);
          const fl = floorAt(ex, ey), s0 = fl + dirF * 0.4;
          if (okRect(wa, s0, s1) && okRect(wb, s0, s1)) { L.push(prismS(wa, s0, s1, col), prismS(wb, s0, s1, col)); n++; }
        });
        if (x1 - x0 >= 45) [1, -1].forEach(sg => { const mx = (x0 + x1) / 2, ey = sg > 0 ? y1 : y0; put(rect(mx - 3, ey + sg * cl, mx + 3, ey + sg * (cl + ribT)), mx, ey); });
        if (y1 - y0 >= 45) [1, -1].forEach(sg => { const my = (y0 + y1) / 2, ex = sg > 0 ? x1 : x0; put(rect(ex + sg * cl, my - 3, ex + sg * (cl + ribT), my + 3), ex, my); });
        return n;
      };
      const kind = BOARD_M.includes(m) ? 'board' : (m === 'cell' || m === 'motor' || m === 'byj') ? 'cyl' : m === 'pouch' ? 'pouch' : DISPLAY_M.includes(m) ? 'display' : 'generic';
      let why = null, label = null;
      if (kind === 'board') {
        const holes = sp_.holes, hd = sp_.holeD || 2.7, sd = hd >= 3.1 ? 3 : hd >= 2.6 ? 2.5 : 2;
        const pm = c.perm || { x: 'w', y: 'd', z: 'h' }, flat = pm[s] === 'h';
        if (holes && flat && !rot) {
          const bw_ = c.base ? c.base.w : sp_.w, bd_ = c.base ? c.base.d : sp_.d;
          const wAx = AXS.find(k => pm[k] === 'w'), dAx = AXS.find(k => pm[k] === 'd');
          const od = r1(MAT.abs.od * sd), ph = r1(M.hole * sd);
          if (gap >= 1.5) {
            holes.forEach(([hx, hy]) => { const w = {}; w[wAx] = c[wAx] + hx * (c[SZ[wAx]] / bw_); w[dAx] = c[dAx] + hy * (c[SZ[dAx]] / bd_); const fl = floorAt(...W2L(w[u], w[v])); L.push(ringS(w[u], w[v], od / 2, ph / 2, fl + dirF * 0.4, near, col)); });
            supported = held = true; label = T(`${holes.length} מעמדי בורג לחורי הכרטיס (בורג ${sd} mm)`, `${holes.length} screw standoffs at the board holes (${sd} mm screw)`);
            why = T(`גובה ${r1(gap)} mm, קוטר Ø${od}, חור קדם Ø${ph}. מיקומי החורים מתוך שרטוט היצרן.`, `${r1(gap)} mm tall, Ø${od}, pilot Ø${ph}. Hole positions from the maker's drawing.`);
            if (gap < 3) issue('info', `${nm(c, 'he')}: מרווח קטן מתחת לכרטיס`, `${nm(c, 'en')}: little room under the board`, `יש ${r1(gap)} mm מתחת לכרטיס. כרטיס עם רגליים מולחמות צריך בד״כ 3 mm ומעלה.`, `${r1(gap)} mm under the board. A board with soldered pins usually needs 3 mm or more.`, '', '', [c.uid]);
          } else {
            issue('warn', `${nm(c, 'he')}: הכרטיס יושב על הרצפה`, `${nm(c, 'en')}: the board sits on the floor`, `לכרטיס יש ${holes.length} חורי הרכבה - מקובל להרים אותו על מעמדי בורג כדי שהלחמות בצד התחתון לא ייגעו ברצפה.`, `It has ${holes.length} mounting holes - usually it is raised on screw standoffs so bottom solder joints clear the floor.`, 'הגביהי אותו ב-3 mm (כפתור למטה).', 'Raise it by 3 mm (button below).', [c.uid], { type: 'raise', uid: c.uid, mm: 3, dir: -dirF });
          }
        }
        if (!label) {
          // corner posts (if raised), corner locators and two edge snaps that hold the board down
          if (gap > 0.6) [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([su, sv]) => { const ex = su > 0 ? B.x1 : B.x0, ey = sv > 0 ? B.y1 : B.y0; const pr = rect(ex - su * 3, ey - sv * 3, ex - su * 0.3, ey - sv * 0.3).map(L2W); const fl = floorAt(ex, ey); if (okRect(pr, fl + dirF * 0.4, near)) { L.push(prismS(pr, fl + dirF * 0.4, near, col)); supported = true; } });
          const nl = locators(Math.min(pcbT + 1.2, 3 * t), near);
          let ns = 0;
          const longU = B.x1 - B.x0 >= B.y1 - B.y0;
          [1, -1].forEach(sd2 => {
            const bw2 = 4, cl = 0.2, hookH = 1.2, over = 0.7, ey = sd2 > 0 ? B.y1 : B.y0, ex = sd2 > 0 ? B.x1 : B.x0;
            const beam = (longU ? rect(Bc[0] - bw2 / 2, ey + sd2 * cl, Bc[0] + bw2 / 2, ey + sd2 * (cl + ribT)) : rect(ex + sd2 * cl, Bc[1] - bw2 / 2, ex + sd2 * (cl + ribT), Bc[1] + bw2 / 2)).map(L2W);
            const lip = (longU ? rect(Bc[0] - bw2 / 2, ey - sd2 * over, Bc[0] + bw2 / 2, ey + sd2 * (cl + ribT)) : rect(ex - sd2 * over, Bc[1] - bw2 / 2, ex + sd2 * (cl + ribT), Bc[1] + bw2 / 2)).map(L2W);
            const fl = floorAt(0, 0), top = sAt(near, pcbT + 0.15), s1 = top - dirF * hookH;
            if (okRect(beam, fl + dirF * 0.4, s1)) { L.push(prismS(beam, fl + dirF * 0.4, s1, col), prismS(lip, top, s1, col)); ns++; }
          });
          held = held || ns >= 2 || gap <= 0.6; supported = supported || gap <= 0.6;
          label = T(`מושב לכרטיס: ${nl} פינות מיקום${ns ? `, ${ns} תפסני לחיצה` : ''}${gap > 0.6 ? ', עמודי תמיכה בפינות' : ''}`, `Board seat: ${nl} corner locators${ns ? `, ${ns} press-in snaps` : ''}${gap > 0.6 ? ', corner posts' : ''}`);
          why = T(`כרטיס בלי חורי הרכבה (או לא שטוח) נתפס בצלעות מיקום ובתפסנים שנסגרים על שפת הכרטיס (עובי ~${pcbT} mm).`, `A board without holes (or not flat) is held by locating ribs and snaps over its edge (~${pcbT} mm PCB).`);
          if (gap <= 0.6 && ['devkit', 'uno', 'rpi', 'rpi0'].includes(m)) issue('warn', `${nm(c, 'he')}: רגליים מולחמות נוגעות ברצפה`, `${nm(c, 'en')}: solder pins touch the floor`, 'לכרטיס הזה יש רגליים/הלחמות בצד התחתון.', 'This board has pins/solder on the underside.', 'הגביהי אותו ב-3 mm.', 'Raise it by 3 mm.', [c.uid], { type: 'raise', uid: c.uid, mm: 3, dir: -dirF });
        }
      } else if (kind === 'cyl') {
        const sizes = { u: rotS ? 2 * fu : c[SZ[u]], v: rotS ? 2 * fv : c[SZ[v]], s: sizeS };
        const axk = sizes.u >= sizes.v && sizes.u >= sizes.s ? 'u' : sizes.v >= sizes.s ? 'v' : 's';
        if (axk === 's') {
          const R = Math.min(fu, fv), fl = floorAt(0, 0), hR = Math.min(3 * t, sizeS * 0.3);
          L.push(ringS(cc[u], cc[v], R + 0.25 + ribT, R + 0.25, fl + dirF * 0.4, sAt(near, hR), col));
          label = T('טבעת מיקום לגליל עומד', 'Locating ring for an upright cylinder'); why = T(`צלע עגולה בגובה ${r1(hR)} mm ומרווח 0.25 mm.`, `${r1(hR)} mm round rib, 0.25 mm clearance.`); held = true; supported = gap <= 0.6;
        } else {
          const Lc = axk === 'u' ? 2 * fu : 2 * fv, Dm = axk === 'u' ? 2 * fv : 2 * fu, R = Math.min(Dm, sizeS) / 2, Rc = R + 0.2;
          const ax3 = { x: 0, y: 0, z: 0 }, ac3 = { x: 0, y: 0, z: 0 };
          const lu = axk === 'u' ? [co, si] : [-si, co], la = axk === 'u' ? [-si, co] : [co, si];
          ax3[u] = lu[0]; ax3[v] = lu[1]; ac3[u] = la[0]; ac3[v] = la[1];
          const n = Lc < 35 ? 2 : 3, posK = n === 2 ? [-0.3, 0.3] : [-0.36, 0, 0.36];
          const fl = floorAt(0, 0), gC = Math.abs(near - fl), hc = gC + R;
          // saddle ribs that wrap ~40% of the diameter, measured from a floor at flS going in direction dS (into the cavity)
          const saddles = (flS, dS, gCv, colr, list) => {
            const hcv = gCv + R, ht = gCv + 0.42 * 2 * R, hb = Math.min(0, hcv - Rc - 0.8), hw = Rc + ribT + 0.8;
            const sAtV = h => flS + dS * h;
            const across = sg => { const p0 = P3(sAtV(Math.max(0.5, gCv + 0.5)), cc[u], cc[v]); let d = 0; for (; d < hw + 2; d += 0.25) { const q = Object.assign({}, p0); q[u] += ac3[u] * sg * d; q[v] += ac3[v] * sg * d; if (!inside(q)) break; } return d + 0.4; };
            const phiR = Math.asin(clamp((ht - hcv) / Rc, -1, 1)), cx0 = Rc * Math.cos(phiR) + 0.6;
            const hwR = Math.max(cx0, Math.min(hw, across(1))), hwL = Math.max(cx0, Math.min(hw, across(-1)));
            const prof = [[-hwL, hb], [hwR, hb], [hwR, ht], [Rc * Math.cos(phiR), ht]];
            for (let i = 1; i < 12; i++) { const ph = phiR - (Math.PI + 2 * phiR) * i / 12; prof.push([Rc * Math.cos(ph), hcv + Rc * Math.sin(ph)]); }
            prof.push([-Rc * Math.cos(phiR), ht], [-hwL, ht]);
            const to3 = (k, x, h) => { const p = {}; p[s] = sAtV(h); p[u] = cc[u] + ax3[u] * k + ac3[u] * x; p[v] = cc[v] + ax3[v] * k + ac3[v] * x; return p; };
            let n2 = 0;
            posK.forEach(f => {
              const k = f * Lc - ribT / 2, d3 = { x: ax3.x * ribT, y: ax3.y * ribT, z: ax3.z * ribT };
              const bb = [to3(k, -hwL, hb), to3(k + ribT, hwR, ht)];
              const bx = boxOf(Math.min(bb[0][u], bb[1][u]), Math.max(bb[0][u], bb[1][u]), Math.min(bb[0][v], bb[1][v]), Math.max(bb[0][v], bb[1][v]), bb[0][s], bb[1][s]);
              if (!comps.every(o2 => o2 === c || E.separation(bx, o2) >= 0.1)) return;
              list.push({ t: 'p', pts: prof.map(([x, h]) => to3(k, x, h)), dir: d3, c: colr }); n2++;
            });
            return { n: n2, to3 };
          };
          const sb = saddles(fl, -dirF, gC, col, L), ns = sb.n, to3 = sb.to3;
          // the split runs through the cylinder (drill motor, dryer heater): the other half closes on it with mirrored saddles
          const axisS = sAt(fl, hc), sp = spAt(cc[u], cc[v]);
          if (Math.abs(axisS - sp) < 0.6 * R || ((near - sp) * (far - sp) < 0 && Math.abs(axisS - sp) < R)) {
            const pF = P3(far - dirF * 0.05, cc[u], cc[v]), g2 = inside(pF) ? reach(pF, s, -dirF) + 0.05 : 0;
            if (g2 > 0) {
              const M2 = [], fl2 = far - dirF * g2, sb2 = saddles(fl2, dirF, g2, fcol(oh), M2);
              if (sb2.n >= 2) { feat('cradle2', oh, 'עריסה נגדית מהחצי השני - ' + nm(c, 'he'), 'Mirrored cradle from the other half - ' + nm(c, 'en'), T('קו החלוקה עובר דרך הגליל: החצי השני נסגר עליו בצלעות אוכף תואמות, כך שהוא נתפס בין שני החצאים (כמו המנוע במקדחה וגוף החימום במייבש שיער).', 'The split runs through the cylinder: the other half closes on it with matching saddles, so it is clamped between the halves (like a drill motor or a dryer heater).'), '', [c.uid], M2); captured = true; }
            }
          } else if (m === 'motor' && Math.abs(axisS - sp) < Es * 0.35) {
            issue('info', `${nm(c, 'he')}: שקלי להעביר את קו החלוקה דרך ציר המנוע`, `${nm(c, 'en')}: consider running the split through the motor axis`, 'במוצרים עם מנוע גלילי (מקדחה, מייבש שיער) קו החלוקה עובר במרכז המנוע, וכל חצי מחזיק מחצית ממנו - ההרכבה פשוטה והמנוע נעול.', 'In products with a cylindrical motor (drill, hair dryer) the split runs through the motor centre and each half holds half of it - simple assembly, the motor is locked.', 'כפתור למטה מזיז את קו החלוקה לציר.', 'The button moves the split to the axis.', [c.uid], { type: 'split', pos: Math.round(axisS * 2) / 2 });
          }
          // end stops
          [1, -1].forEach(sg => {
            const eg = c.userBattery ? 2.0 : 0.3, k0 = sg * (Lc / 2 + eg), k1 = sg * (Lc / 2 + eg + (c.userBattery ? Math.max(ribT, 1.5) : ribT)), w2 = c.userBattery ? R + 0.5 : Math.max(3, R * 0.6);
            const pts = [[k0, -w2], [k1, -w2], [k1, w2], [k0, w2]].map(([k, x]) => { const p = to3(k, x, 0); return [p[u], p[v]]; });
            const hE = c.userBattery ? gC + 2 * R * 0.9 : Math.min(hc, gC + R * 1.2); if (okRect(pts, fl + dirF * 0.4, sAt(fl, hE))) L.push(prismS(pts, fl + dirF * 0.4, sAt(fl, hE), col));
          });
          supported = held = ns >= 2;
          label = c.userBattery ? T(`תא סוללה: ${ns} צלעות אוכף + 2 דפנות למגעי קפיץ`, `Battery bay: ${ns} saddle ribs + 2 walls for spring contacts`) : T(`עריסה לגליל: ${ns} צלעות אוכף + 2 עצירות קצה`, `Cylinder cradle: ${ns} saddle ribs + 2 end stops`);
          why = c.userBattery ? T(`חיתוך אוכף ברדיוס ${r1(Rc)}; בכל קצה דופן בגובה כמעט מלא עם מרווח 2 mm למגע קפיץ (כמו בשלט ובעכבר) - לבדוק מול אורך הקפיץ הדחוס בגיליון היצרן. פתח הדלת מעל התא.`, `Saddle cut R${r1(Rc)}; at each end a near-full-height wall with 2 mm for a spring contact (like a remote or mouse) - check against the compressed spring length in the maker's sheet. The door opening goes above the bay.`) : T(`חיתוך אוכף ברדיוס ${r1(Rc)} (קוטר ${r1(2 * R)} + 0.4 מרווח), עוטף ~40% מהקוטר; עצירות בקצוות עם 0.3 mm מרווח אורך.${m === 'cell' ? ' לסוללות עם לשוניות מולחמות - בלי קפיצים.' : ' רכיב מסתובב/רוטט: שקלי שרוול גומי.'}`, `Saddle cut R${r1(Rc)} (Ø${r1(2 * R)} + 0.4), wraps ~40% of the diameter; end stops with 0.3 mm length clearance.${m === 'cell' ? ' For cells with welded tabs - no springs.' : ' Vibrating part: consider a rubber sleeve.'}`);
          if (ns < 2) issue('warn', `${nm(c, 'he')}: אין מקום לעריסה`, `${nm(c, 'en')}: no room for a cradle`, 'רכיבים אחרים צמודים מדי מתחת/ליד הגליל.', 'Other parts are too close below or beside it.', 'הרחיקי רכיבים ב-2 mm.', 'Give it 2 mm more room.', [c.uid]);
        }
      } else if (kind === 'pouch') {
        const thk = sizeS, hl = Math.min(2.5, Math.max(1.2, 0.6 * thk));
        const hx = (B.x1 - B.x0) / 2, hy = (B.y1 - B.y0) / 2;
        const Lw = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([su, sv]) => (su ? rect(Bc[0] + su * (hx + 0.5), Bc[1] - hy * 0.7, Bc[0] + su * (hx + 0.5 + ribT), Bc[1] + hy * 0.7) : rect(Bc[0] - hx * 0.7, Bc[1] + sv * (hy + 0.5), Bc[0] + hx * 0.7, Bc[1] + sv * (hy + 0.5 + ribT))).map(L2W));
        let n = 0; Lw.forEach(pl => { const fl = floorAt(0, 0); if (okRect(pl, fl + dirF * 0.4, sAt(near, hl))) { L.push(prismS(pl, fl + dirF * 0.4, sAt(near, hl), col)); n++; } });
        held = true; supported = gap <= 0.6 || supported;
        label = T(`מסגרת מיקום לסוללה שטוחה (${n} צלעות נמוכות)`, `Flat-battery frame (${n} low ribs)`);
        why = T(`צלעות בגובה ${r1(hl)} mm עם 0.5 mm מרווח; הצמדה בסרט דו-צדדי/ספוג - בלי לחץ נקודתי על התא.`, `${r1(hl)} mm ribs with 0.5 mm clearance; fix with tape/foam - no point pressure on the cell.`);
        const need = r1(0.1 * thk);
        if (opp < need) issue('warn', `${nm(c, 'he')}: אין מרווח להתנפחות`, `${nm(c, 'en')}: no swelling room`, `סוללת פאוץ׳ יכולה להתנפח ~10% (${need} mm כאן); יש ${r1(opp)} mm.`, `A pouch cell can swell ~10% (${need} mm here); there is ${r1(opp)} mm.`, `השאירי לפחות ${need} mm מעל התא.`, `Leave at least ${need} mm above it.`, [c.uid]);
      }
      if (!label) {
        // generic seat: locators (+ supports if raised)
        const hLoc = Math.min(ribHk * t, Math.max(1.5, 0.5 * sizeS), 6);
        if (BUTTON_M.includes(m) && !B.circle) {
          // switches sit in a closed pocket of ribs (hair dryer, drill trigger): it takes the push and the pull
          const hP = Math.min(ribHk * t, Math.max(2, 0.7 * sizeS), 8, B.lim - 0.3), cl = 0.2, s1 = sAt(near, hP);
          let np = 0;
          [[B.x0 - cl - ribT, B.y0 - cl - ribT, B.x1 + cl + ribT, B.y0 - cl], [B.x0 - cl - ribT, B.y1 + cl, B.x1 + cl + ribT, B.y1 + cl + ribT], [B.x0 - cl - ribT, B.y0 - cl, B.x0 - cl, B.y1 + cl], [B.x1 + cl, B.y0 - cl, B.x1 + cl + ribT, B.y1 + cl]].forEach(([a0, b0, a1, b1]) => {
            const w = rect(a0, b0, a1, b1).map(L2W), fl = floorAt((a0 + a1) / 2, (b0 + b1) / 2);
            if (okRect(w, fl + dirF * 0.4, s1)) { L.push(prismS(w, fl + dirF * 0.4, s1, col)); np++; }
          });
          if (np >= 3) { held = true; label = T(`כיס סגור למתג (${np} דפנות)`, `Closed pocket for the switch (${np} walls)`); why = T(`דפנות בעובי ${ribT} סביב ${r1(B.x1 - B.x0)}×${r1(B.y1 - B.y0)} mm, גובה ${r1(hP)} mm, מרווח 0.2 - המתג לא זז בלחיצה ולא בשליפה. השאירי חריץ לחוטים בדופן אחת.`, `${ribT} walls around ${r1(B.x1 - B.x0)}×${r1(B.y1 - B.y0)} mm, ${r1(hP)} mm tall, 0.2 clearance - the switch does not move when pressed or pulled. Leave a wire slot in one wall.`); }
        }
      }
      if (!label) {
        const hLoc = Math.min(ribHk * t, Math.max(1.5, 0.5 * sizeS), 6);
        const n = locators(hLoc, near);
        held = held || n >= 2;
        const hReal = r1(Math.min(hLoc, B.lim - 0.3));
        label = B.circle ? T(`${n} קשתות מיקום סביב ההיקף העגול`, `${n} locating arcs around the round outline`) : T(`${n} פינות מיקום לפי קו המתאר`, `${n} corner locators on the real outline`);
        why = T(`${B.circle ? `קשתות ברדיוס ${r1(B.circle.r + 0.2)}` : `צלעות L סביב ${r1(B.x1 - B.x0)}×${r1(B.y1 - B.y0)} mm (בסיס הרכיב, לא המעטפת שלו)`}, עובי ${ribT} (55% מהדופן), גובה ${hReal} mm${B.lim < 20 ? ' - נעצרות מתחת לחלק הרחב של הרכיב' : ''}, מרווח 0.2 mm.`, `${B.circle ? `Arcs at R${r1(B.circle.r + 0.2)}` : `L-ribs around ${r1(B.x1 - B.x0)}×${r1(B.y1 - B.y0)} mm (the part's foot, not its bounding box)`}, ${ribT} thick (55% of wall), ${hReal} mm tall${B.lim < 20 ? ' - they stop under the wider part above' : ''}, 0.2 mm clearance.`);
      }
      // parts that look out through a side wall are framed on that wall
      const opW = opens.find(op => op.uid === c.uid && op.ax !== s);
      if (opW) {
        const ax = opW.ax, sg = opW.sign, [a, b] = OTH[ax], rw = rot && rot.ax === ax ? rot : null;
        const wallIn = sg > 0 ? c[ax] + c[SZ[ax]] : c[ax];
        const ca = c[a] + c[SZ[a]] / 2, cb = c[b] + c[SZ[b]] / 2, ha = rw ? rw.u / 2 : c[SZ[a]] / 2, hb2 = rw ? rw.v / 2 : c[SZ[b]] / 2;
        const Aw = rw ? rw.a * Math.PI / 180 : 0, cw = Math.cos(Aw), sw = Math.sin(Aw), cl = 0.2;
        const toW = ([pa, pb]) => [ca + pa * cw - pb * sw, cb + pa * sw + pb * cw];
        const toLw = ([wa, wb]) => { const da = wa - ca, db = wb - cb; return [da * cw + db * sw, -da * sw + db * cw]; };
        const K = contour(ax, sg, wallIn, toLw, { x0: -ha, y0: -hb2, x1: ha, y1: hb2, circle: null, lim: Infinity });
        const depth = Math.min(3 * t, c[SZ[ax]] * 0.7, 6, K.lim - 0.3);
        const W0 = wallIn + sg * 0.4, W1 = wallIn - sg * depth;
        let nf = 0; const byHalf = { base: [], cover: [] };
        const fits = pl => { const bb = bbox2(pl), bx = { x: 0, y: 0, z: 0, w: 0, d: 0, h: 0 }; bx[ax] = Math.min(W0, W1); bx[SZ[ax]] = Math.abs(W1 - W0); bx[a] = bb[0]; bx[SZ[a]] = bb[2] - bb[0]; bx[b] = bb[1]; bx[SZ[b]] = bb[3] - bb[1]; const mid = {}; mid[a] = (bb[0] + bb[2]) / 2; mid[b] = (bb[1] + bb[3]) / 2; mid[ax] = wallIn - sg * 0.5; return freeOf(bx, 0.15, c) && inside(mid); };
        const add = pl => { const bb = bbox2(pl), k = OTH[ax].indexOf(s), sc2 = k === 0 ? (bb[0] + bb[2]) / 2 : (bb[1] + bb[3]) / 2; byHalf[inBase(sc2) ? 'base' : 'cover'].push(prismAx(ax, pl, W0, W1, fcol(inBase(sc2) ? 'base' : 'cover'))); };
        if (depth >= 0.8) {
          if (K.circle) {
            const [cx, cy] = K.circle.c, r = K.circle.r, hs = 24 * Math.PI / 180;
            [45, 135, 225, 315].forEach(dg => { const an = dg * Math.PI / 180, pl = arcPoly(cx, cy, r + cl, r + cl + ribT, an - hs, an + hs).map(toW); if (fits(pl)) { add(pl); nf++; } });
          } else {
            const Lg = Math.min(6, Math.max(2.5, 0.25 * Math.min(K.x1 - K.x0, K.y1 - K.y0)));
            [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([su, sv]) => {
              const ex = su > 0 ? K.x1 : K.x0, ey = sv > 0 ? K.y1 : K.y0;
              const pa = rect(ex - su * Lg, ey + sv * cl, ex + su * (cl + ribT), ey + sv * (cl + ribT)).map(toW), pb = rect(ex + su * cl, ey - sv * Lg, ex + su * (cl + ribT), ey + sv * (cl + ribT)).map(toW);
              if (fits(pa) && fits(pb)) { add(pa); add(pb); nf++; }
            });
          }
        }
        ['base', 'cover'].forEach(hx => { if (byHalf[hx].length) feat('frame', hx, 'מסגרת מיקום על הדופן - ' + nm(c, 'he'), 'Locating frame on the wall - ' + nm(c, 'en'), T(`${K.circle ? 'קשתות סביב ההיקף העגול' : 'צלעות L סביב קו המתאר של הרכיב'} בעומק ${r1(depth)} mm, צמודות לפתח; מאחור - צלעות לחיצה או ספוג שמצמידים אותו לדופן.`, `L-ribs ${r1(depth)} mm deep around the part at its opening; behind it, hold-down ribs or foam press it to the wall.`), '', [c.uid], byHalf[hx]); });
        if (nf >= 2) held = supported = true;
      }
      if (!supported && gap > 0.6 && !restOn) {
        const longU = fu >= fv, n0 = L.length;
        [-0.55, 0.55].forEach(f => {
          const hx = (B.x1 - B.x0) / 2, hy = (B.y1 - B.y0) / 2;
          const pl = (longU ? rect(Bc[0] - hx * 0.8, Bc[1] + f * hy - ribT / 2, Bc[0] + hx * 0.8, Bc[1] + f * hy + ribT / 2) : rect(Bc[0] + f * hx - ribT / 2, Bc[1] - hy * 0.8, Bc[0] + f * hx + ribT / 2, Bc[1] + hy * 0.8)).map(L2W);
          const fl = Math.max(...[[-0.8, f], [0.8, f]].map(([a, b]) => dirF * (longU ? floorAt(a * fu, b * fv) : floorAt(b * fu, a * fv)))) * dirF;
          if (okRect(pl, fl + dirF * 0.4, near)) L.push(prismS(pl, fl + dirF * 0.4, near, col));
        });
        supported = L.length > n0;
        if (!supported) {
          // a shelf from the nearest side wall, with a gusset under it
          const sMid = (sLo + sHi) / 2; let best = null;
          [[u, 1], [u, -1], [v, 1], [v, -1]].forEach(([ax, dir]) => {
            const face = dir > 0 ? c[ax] + c[SZ[ax]] : c[ax], p0 = P3(sMid, cc[u], cc[v]); p0[ax] = face + dir * 0.1;
            if (!inside(p0)) { best = best || { ax, dir, dist: 0, face }; return; }
            const dist = reach(p0, ax, dir); if (dist <= 15 && (!best || dist < best.dist)) best = { ax, dir, dist, face };
          });
          if (best) {
            const { ax, dir, dist, face } = best, other = ax === u ? v : u, wide = Math.min(c[SZ[other]] * 0.6, 22), oc = cc[other];
            const e0 = face - dir * 3, e1 = face + dir * (dist + 0.6), th = Math.max(t, 1.5), s0 = near, s1 = near + dirF * th;
            const pl = ax === u ? rect(e0, oc - wide / 2, e1, oc + wide / 2) : rect(oc - wide / 2, e0, oc + wide / 2, e1);
            const gl = Math.min(dist + 3, 10), gh = Math.min(10, gap - th);
            const gpts = gh > 1 ? [[face + dir * (dist + 0.6), 0], [face + dir * (dist + 0.6) - dir * gl, 0], [face + dir * (dist + 0.6), gh]].map(([q, hgt]) => { const r = P3(s1 + dirF * hgt, 0, 0); r[ax] = q; r[other] = oc - ribT / 2; return r; }) : null;
            const gdir = { x: 0, y: 0, z: 0 }; gdir[other] = ribT;
            if (okRect(pl, s0, s1)) {
              feat('shelf', hh, 'מדף תמיכה מהדופן - ' + nm(c, 'he'), 'Shelf from the wall - ' + nm(c, 'en'), T(`הרכיב ${r1(gap)} mm מעל הרצפה ומתחתיו רכיבים - מדף בעובי ${r1(th)} mm יוצא מהדופן הקרובה (${r1(dist)} mm), עם צלע משולשת מתחת.`, `It is ${r1(gap)} mm up with parts below - a ${r1(th)} mm shelf comes from the nearest wall (${r1(dist)} mm) with a gusset under it.`), '', [c.uid], [prismS(pl, s0, s1, col), gpts ? { t: 'p', pts: gpts, dir: gdir, c: col } : null], true);
              supported = true;
            }
          }
        }
        if (supported && L.length > n0) feat('support', hh, 'צלעות תמיכה מתחת לרכיב', 'Support ribs under the part', T(`הרכיב ${r1(gap)} mm מעל הרצפה - שתי צלעות בעובי ${ribT} נושאות אותו.${gap > 3 * t ? ' גבוה מפי 3 מהדופן: עדיף להנמיך את הרכיב או לתכנן מגש נפרד.' : ''}`, `${r1(gap)} mm above the floor - two ${ribT} ribs carry it.${gap > 3 * t ? ' Taller than 3× wall: better lower the part or design a separate tray.' : ''}`), `h ${r1(gap)}`, [c.uid], L.splice(n0), gap > 3 * t);
      }
      if (gapMax - gap > 2 && !restOn) res.notes.push(T(`${nm(c, 'he')}: הרצפה מתחתיו לא ישרה (פער ${r1(gapMax - gap)} mm) - התמיכות בגבהים שונים.`, `${nm(c, 'en')}: uneven floor below (${r1(gapMax - gap)} mm) - supports have different heights.`));
      feat(kind === 'board' ? 'board' : kind === 'cyl' ? 'cradle' : kind === 'pouch' ? 'pouch' : 'locator', hh, label.he + ' - ' + nm(c, 'he'), label.en + ' - ' + nm(c, 'en'), why, '', [c.uid], L);
      // hold-down from the other half (not for pouches, screwed or snapped boards)
      const fixedByBoard = (kind === 'board' && held && gap > 0.6) || captured;
      if (kind !== 'pouch' && !fixedByBoard && opp > 0.3 && opp <= 25) {
        const oppFloor = far - dirF * opp, s0 = oppFloor - dirF * 0.4 * -1, s1 = far - dirF * 0.3;
        const tx = (Bt.x0 + Bt.x1) / 2, ty = (Bt.y0 + Bt.y1) / 2, hx = (Bt.x1 - Bt.x0) / 2, hy = (Bt.y1 - Bt.y0) / 2, longU = hx >= hy, H2 = [];
        [-0.4, 0.4].forEach(f => {
          const pl = (longU ? rect(tx - hx * 0.3, ty + f * hy - ribT / 2, tx + hx * 0.3, ty + f * hy + ribT / 2) : rect(tx + f * hx - ribT / 2, ty - hy * 0.3, tx + f * hx + ribT / 2, ty + hy * 0.3)).map(L2W);
          if (okRect(pl, oppFloor - dirF * 0.4, s1)) H2.push(prismS(pl, oppFloor - dirF * 0.4, s1, fcol(oh)));
        });
        if (H2.length) feat('press', oh, 'צלעות לחיצה מהחלק השני - ' + nm(c, 'he'), 'Hold-down ribs from the other half - ' + nm(c, 'en'), T(`נעצרות 0.3 mm לפני הרכיב; שימי ביניהן לבין הרכיב רפידת ספוג 0.5-1 mm.`, `They stop 0.3 mm short; put a 0.5-1 mm foam pad in between.`), `${r1(opp)} mm`, [c.uid], H2);
        void s0;
      } else if (opp > 25 && !held && kind !== 'pouch') res.notes.push(T(`${nm(c, 'he')}: החלק השני רחוק (${r1(opp)} mm) - קיבוע בסרט דו-צדדי/דבק או תפס.`, `${nm(c, 'en')}: the other half is far (${r1(opp)} mm) - fix with tape/adhesive or a clip.`));
      // backing rib behind ports and buttons (insertion / press force)
      if ((c.role === 'port' || BUTTON_M.includes(m)) && c.out !== s && opens.some(op => op.uid === c.uid)) {
        const sg = ctx.outSign ? ctx.outSign(c) : 1, oax = c.out, k = oax === u ? 0 : 1;
        const back = (sg > 0 ? c[oax] : c[oax] + c[SZ[oax]]) - sg * 0.2, b0 = back - sg * ribT * 1.4;
        const other = k === 0 ? v : u, w0 = c[other] + c[SZ[other]] * 0.15, w1 = c[other] + c[SZ[other]] * 0.85;
        const pl = k === 0 ? rect(b0, w0, back, w1) : rect(w0, b0, w1, back);
        const fl = floorAt(0, 0);
        if (okRect(pl, fl + dirF * 0.4, sAt(near, sizeS * 0.8))) feat('backing', hh, 'צלע גיבוי מאחורי ' + nm(c, 'he'), 'Backing rib behind ' + nm(c, 'en'), T('קולטת את הכוח בהכנסת תקע / לחיצה כדי שהכרטיס וההלחמות לא יקבלו אותו.', 'Takes the plug-in / press force so the board and solder joints do not.'), '', [c.uid], [prismS(pl, fl + dirF * 0.4, sAt(near, sizeS * 0.8), col)]);
      }
      if (!supported && !held && !restOn) issue('error', `${nm(c, 'he')} מרחף`, `${nm(c, 'en')} is floating`, `לא נמצאה דרך לתמוך ברכיב (${r1(gap)} mm מהרצפה) - אין מקום לצלעות.`, `No way found to support it (${r1(gap)} mm off the floor) - no room for ribs.`, 'הורידי אותו לרצפה או לדופן, או פני סביבו 1-2 mm.', 'Move it onto the floor or a wall, or free 1-2 mm around it.', [c.uid]);
      if (restOn && gap > 0.6) res.notes.push(T(`${nm(c, 'he')} נשען על ${nm(restOn, 'he')} - קיבוע בסרט דו-צדדי או צלע לחיצה.`, `${nm(c, 'en')} rests on ${nm(restOn, 'en')} - fix with tape or a hold-down rib.`));
      res.nums.parts++;
      // diagonal: does laying the longest dimension at an angle shrink the product?
      if (!rot && !c.face && c.role !== 'port') {
        const sz = { x: c.w, y: c.d, z: c.h }, la = AXS.slice().sort((a, b) => sz[b] - sz[a])[0];
        AXS.filter(q => q !== la).forEach(q => {
          const rax = AXS.find(k2 => k2 !== la && k2 !== q), Ld = sz[la], tq = sz[q];
          if (Ld / tq < 2.2) return;
          const span = I[la + '1'] - I[la + '0'], room = I[q + '1'] - I[q + '0'] - 2 * E.GAP;
          if (Ld < 0.82 * span) return;
          const gn = E.diagonalGain(Ld, tq, room);
          if (gn && gn.save >= 3 && gn.deg >= 10 && gn.deg <= 75 && room < Ld + 0.5) res.diag.push({ uid: c.uid, ax: rax, deg: gn.deg, save: r1(gn.save), along: la, he: `${nm(c, 'he')} קובע את ${la === 'x' ? 'הרוחב' : la === 'y' ? 'העומק' : 'הגובה'}. באלכסון של ${gn.deg}° (סביב ציר ${rax.toUpperCase()}) הוא דורש ${r1(gn.need)} mm במקום ${r1(Ld)} - חיסכון של עד ${r1(gn.save)} mm.`, en: `${nm(c, 'en')} sets the ${la === 'x' ? 'width' : la === 'y' ? 'depth' : 'height'}. At ${gn.deg}° (around ${rax.toUpperCase()}) it needs ${r1(gn.need)} mm instead of ${r1(Ld)} - up to ${r1(gn.save)} mm saved.` });
        });
      }
    });

    /* ── three bodies: features belong to the body they grow from ── */
    if (nb === 3) {
      const q = sv => baseMin ? sv : Es - sv, j1 = q(sp), j2 = q(sp2);
      const sRange = p => { if (p.t === 'p') { const vs = p.pts.map(pt => pt[s]); const lo = Math.min(...vs), hi = Math.max(...vs); return [lo + Math.min(0, p.dir[s]), hi + Math.max(0, p.dir[s])]; } if (p.t === 'b') return [p.min[s], p.max[s]]; const e2 = p.ax === s ? p.l / 2 : p.r[s]; return [p.ctr[s] - e2, p.ctr[s] + e2]; };
      const fixed = new Set(['boss', 'snap']);
      ['base', 'cover'].forEach(h => {
        res.prims[h] = res.prims[h].filter(p => {
          if (p.housing || p.feat == null || fixed.has(res.feats[p.feat].kind)) return true;
          const [a0, a1] = sRange(p), lo = Math.min(q(a0), q(a1)), hi = Math.max(q(a0), q(a1));
          const body = lo < j1 - 0.01 ? 'base' : hi > j2 + 0.01 ? 'cover' : 'mid';
          if (body === h) return true;
          p.c = fcol(body); res.prims[body].push(p); p._moved = body; return false;
        });
      });
      res.feats.forEach((f, i) => { const all = ['base', 'mid', 'cover'].map(h => res.prims[h].filter(p => p.feat === i).length); const k = all.indexOf(Math.max(...all)); if (all[k]) f.half = ['base', 'mid', 'cover'][k]; });
      res.notes.push(T(`שלושה חלקי מעטפת: בסיס (עד ${r1(sp)} mm), צינור (עד ${r1(sp2)} mm) ומכסה. הבסיס נסגר לצינור ${o.join === 'snap' ? 'בתפסנים' : 'בברגים שנכנסים לבליטות על דופן הצינור'}; המכסה נתפס לצינור בתפסנים כדי שלא יראו ברגים מלמעלה. בכל חיבור - שפה (lip) לאיטום ולמירכוז.`, `Three shell parts: base (to ${r1(sp)} mm), tube (to ${r1(sp2)} mm) and cover. The base closes to the tube ${o.join === 'snap' ? 'with snaps' : 'with screws into bosses on the tube wall'}; the cover snaps onto the tube so no screws show on top. Each joint has a lip for sealing and centring.`));
    }

    // which shell body carries each part (it goes with that body when a body is hidden or lifted)
    res.partBody = {};
    comps.forEach(c => { const cnt = {}; res.feats.forEach(f => { if (f.uids.includes(c.uid) && f.kind !== 'press') cnt[f.half] = (cnt[f.half] || 0) + f.n; }); const best = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0]; res.partBody[c.uid] = best || 'base'; });

    /* ── the moulded parts and how they connect ── */
    const proc = im ? T('הזרקה', 'injection moulding') : T('הדפסה', '3D print');
    const closeTxt = o.join === 'snap' ? T(`${snaps} תפסנים + שפה`, `${snaps} snaps + lip`) : o.join === 'both' ? T(`${bosses.length} ברגי PT ‏${d} mm + תפסנים + שפה`, `${bosses.length} PT ${d} mm screws + snaps + lip`) : T(`${bosses.length} ברגי PT ‏${d} mm + שפה`, `${bosses.length} PT ${d} mm screws + lip`);
    const SN = { z: [T('תחתון', 'bottom'), T('עליון', 'top')], y: [T('חזית', 'front'), T('גב', 'back')], x: [T('שמאל', 'left'), T('ימין', 'right')] }[s];
    const bn = baseMin ? SN[0] : SN[1], cn = baseMin ? SN[1] : SN[0];
    res.molds = [{ n: T(`בסיס (${bn.he}) - נושא את הרכיבים`, `Base (${bn.en}) - carries the parts`), mat: M.n, proc, how: nb === 3 ? T('מתחבר לצינור: ' + closeTxt.he, 'Joins the tube: ' + closeTxt.en) : T('מתחבר למכסה: ' + closeTxt.he, 'Joins the cover: ' + closeTxt.en) }];
    if (nb === 3) res.molds.push({ n: T('צינור (גוף אמצעי)', 'Tube (middle body)'), mat: M.n, proc, how: T('בליטות ההברגה של הבסיס יושבות על הדופן שלו; למעלה - שפה ותפסנים למכסה', 'Carries the threaded bosses for the base on its wall; at the top - lip and snaps for the cover') });
    res.molds.push({ n: T(`מכסה (${cn.he})`, `Cover (${cn.en})`), mat: M.n, proc, how: nb === 3 ? T('נתפס לצינור בתפסנים', 'Snaps onto the tube') : T('מקבל את הברגים / התפסנים ואת השפה', 'Receives the screws / snaps and the lip') });
    if (comps.some(c => c.userBattery)) res.molds.push({ n: T('דלת סוללה', 'Battery door'), mat: M.n, proc, how: T('חלק נפרד עם לשונית ציר בצד אחד ותפס קפיצי בצד השני (כמו בעכבר או בשלט); בבסיס - מסגרת ומדף שהדלת נשענת עליהם, ומגעי קפיץ בקצות תא הסוללה. אם המוצר מיועד לילדים, בדרך כלל נדרש בורג לדלת - לבדוק מול התקן.', 'A separate part with a hinge tab on one side and a spring latch on the other (like a mouse or remote); in the base - a frame and ledge for the door, and spring contacts at the cell ends. For children\'s products a screw is usually required - check the standard.') });
    if (opens.some(op => op.kind === 'window')) res.molds.push({ n: T('חלון שקוף / מפזר אור', 'Clear window / light diffuser'), mat: T('PC או PMMA (שקוף/חלבי)', 'PC or PMMA (clear/frosted)'), proc: T('הזרקה נפרדת', 'separate moulding'), how: T('מודבק מבפנים בשקע סביב הפתח או נלחץ בין הדופן לרכיב - השאירי כ-1 mm בין הרכיב לדופן לעובי החלון', 'Glued into a recess around the opening from inside, or clamped between wall and part - leave ~1 mm between part and wall for it') });
    if (comps.some(c => BUTTON_M.includes(modelOf(c)) && opens.some(op => op.uid === c.uid))) res.molds.push({ n: T('כיסויי כפתורים', 'Button caps'), mat: T('ABS או TPE (גומי)', 'ABS or TPE (rubber)'), proc: T('הזרקה נפרדת', 'separate moulding'), how: T('עם שפה פנימית שעוצרת אותם בתוך הפתח; נוגעים במתג מאחור - השאירי ~1 mm בין הדופן למתג', 'A flange inside stops them in the hole; they press the switch behind - leave ~1 mm between wall and switch') });

    /* ── ventilation for warm products ── */
    const heat = comps.reduce((sum, c) => sum + (c.heat || 0), 0), hasFan = comps.some(c => modelOf(c) === 'fan' || modelOf(c) === 'blower');
    if (heat >= 2 && !hasFan) res.notes.push(T(`המוצר מפיק ~${r1(heat)} W חום בתוך מעטפת סגורה - תכנני חריצי אוורור למטה ולמעלה (זרימה טבעית) ובדקי טמפרטורה באב-טיפוס.`, `~${r1(heat)} W of heat inside a closed shell - plan low and high vent slots (natural draft) and check temperatures on a prototype.`));
    if (im) res.notes.push(T(`להזרקה: להוסיף שיפוע פירוק ${res.nums.draft} לדפנות ולצלעות, ורדיוס 0.25-0.5×דופן בבסיס כל צלע. המודל מוצג בלי שיפועים.`, `For moulding: add ${res.nums.draft} draft to walls and ribs, and 0.25-0.5× wall fillets at rib roots. The model is shown without draft.`));
    else res.notes.push(T('בהדפסה: הדפיסי כל חלק כשהצד הפתוח למעלה; צלעות דקות מ-1 mm עלולות לא לצאת.', 'For printing: print each half open side up; ribs under 1 mm may not print.'));
    res.nums.screws = bosses.length; res.nums.snaps = snaps;
    return res;
  }
  const nm = (c, lang) => (lang === 'he' ? c.he : c.en) || c.he || c.en || '';

  // shift prims (to lift the cover in an exploded view)
  function shiftPrims(list, ax, d) {
    return list.map(p => {
      const q = Object.assign({}, p);
      if (p.t === 'b') { q.min = Object.assign({}, p.min); q.max = Object.assign({}, p.max); q.min[ax] += d; q.max[ax] += d; }
      else if (p.t === 'p') q.pts = p.pts.map(pt => { const r = Object.assign({}, pt); r[ax] += d; return r; });
      else { q.ctr = Object.assign({}, p.ctr); q.ctr[ax] += d; }
      return q;
    });
  }
  g.TOCHEN_PLASTICS = { defaults, plan, whySplit, recBodies, whyBodies, shiftPrims, MAT, SOURCES, convexDecomp };
})(typeof window !== 'undefined' ? window : globalThis);
