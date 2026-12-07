/* Tochen — visual models: each part is built from simple solids (boxes and cylinders) so it looks like the
 * real thing in every view. Local axes: x = w (length), y = d (depth), z = h (up / outward).
 * Primitive formats:
 *   { t:'b', a:[x0,y0,z0], b:[x1,y1,z1], c:color }
 *   { t:'c', ax:'x'|'y'|'z', p:[cx,cy,cz] (centre), r: radius, l: length, c: color }
 */
(function (g) {
  const CAT = g.TOCHEN_CATALOG;
  const COL = {
    pcbG: '#1f6f3f', pcbB: '#1d4f9a', pcbK: '#1d1d1d', chip: '#18181a', metal: '#b9bec4', metalD: '#8d949b', gold: '#c9a646',
    white: '#efefea', black: '#202022', glass: '#0f1520', active: '#1b2a44', copper: '#b87333', rubber: '#2a2a2c'
  };
  const B = (x0, y0, z0, x1, y1, z1, c) => ({ t: 'b', a: [Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)], b: [Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)], c });
  const Cy = (ax, cx, cy, cz, r, l, c) => ({ t: 'c', ax, p: [cx, cy, cz], r, l, c });
  // annulus (ring) standing on z0 (axis z)
  const Rz = (cx, cy, z0, r, ri, h, c) => ({ t: 'r', ax: 'z', p: [cx, cy, z0 + h / 2], r, ri, l: h, c });
  // cylinder standing on z0 (axis z)
  const Cz = (cx, cy, z0, r, h, c) => Cy('z', cx, cy, z0 + h / 2, r, h, c);

  function board(W, D, H, o, P) {
    const pt = Math.min(1.6, H * 0.45);
    if (o.round) P.push(Cz(W / 2, D / 2, 0, Math.min(W, D) / 2, pt, o.pcb || COL.pcbB));
    else P.push(B(0, 0, 0, W, D, pt, o.pcb || COL.pcbB));
    const hr = Math.max(0.4, H - pt);
    (o.chips || []).forEach(([fx, fy, fs, round, shield]) => {
      const s = fs * Math.min(W, D);
      const hh = shield ? Math.min(hr, 3) : Math.min(hr, 1.2);
      const col = shield ? COL.metal : COL.chip;
      if (round) P.push(Cz(fx * W, fy * D, pt, s / 2, hh, shield ? COL.metal : '#c8c8c0'));
      else P.push(B(fx * W - s / 2, fy * D - s / 2, pt, fx * W + s / 2, fy * D + s / 2, pt + hh, col));
    });
    if (o.usb === 'c') P.push(B(W - Math.min(7.4, W * 0.3), D / 2 - 4.5, pt, W + 0.2, D / 2 + 4.5, pt + Math.min(3.2, hr), COL.metal));
    if (o.pot) { P.push(B(W * 0.62, D * 0.15, pt, W * 0.9, D * 0.55, pt + Math.min(hr, 4), '#2f57c6')); P.push(Cz(W * 0.69, D * 0.25, pt + Math.min(hr, 4), 1.1, 0.4, COL.gold)); }
    if (o.inductor) P.push(B(W * 0.08, D * 0.2, pt, W * 0.38, D * 0.8, pt + Math.min(hr, 7), '#2b2b2b'));
    if (o.caps) for (let i = 0; i < o.caps; i++) P.push(Cz(W * (0.5 + i * 0.22), D * 0.7, pt, Math.min(4, D * 0.18), Math.min(hr, H - pt), '#22314f'));
    if (o.term) P.push(B(0, D * 0.15, pt, Math.min(7.5, W * 0.35), D * 0.85, pt + Math.min(hr, 6), '#2d7fd0'));
    if (o.pad) P.push(Cz(W * 0.68, D / 2, pt, Math.min(W, D) * 0.33, 0.2, COL.gold));
    if (o.trace) for (let i = 0; i < 4; i++) P.push(B(W * 0.78, D * (0.15 + i * 0.2), pt, W * 0.97, D * (0.15 + i * 0.2) + 0.6, pt + 0.1, COL.gold));
    if (o.sd) P.push(B(W * 0.2, D * 0.05, pt, W * 0.85, D * 0.4, pt + Math.min(hr, 2), COL.metal));
    if (o.sim) P.push(B(W * 0.05, D * 0.05, pt, W * 0.6, D * 0.55, pt + Math.min(hr, 2.5), COL.metal));
    if (o.leds) { P.push(Cz(W * 0.25, D * 0.5, pt, 1, 0.8, '#fff7cf')); P.push(Cz(W * 0.75, D * 0.5, pt, 1, 0.8, '#fff7cf')); }
    if (o.pins) P.push(B(0, D * 0.1, -0, W * 0.25, D * 0.9, pt + Math.min(hr, 2.5), COL.black));
    return pt;
  }
  function headers(W, D, pt, H, P, rows = 2) {
    const hh = Math.min(2.5, Math.max(0.6, H - pt - 1));
    P.push(B(W * 0.12, 0.4, pt, W * 0.92, 2.9, pt + hh, COL.black));
    if (rows > 1) P.push(B(W * 0.12, D - 2.9, pt, W * 0.92, D - 0.4, pt + hh, COL.black));
  }
  function dome(cx, cy, z0, r, h, c, P) {
    const n = 4;
    for (let i = 0; i < n; i++) { const f = i / n; P.push(Cz(cx, cy, z0 + h * f, r * Math.sqrt(1 - f * f), h / n + 0.01, c)); }
  }

  const M = {
    block(W, D, H, o, P) { P.push(B(0, 0, 0, W, D, H, o.col || (CAT.CATS[o.cat] || CAT.CATS.custom).color)); },
    board(W, D, H, o, P) { board(W, D, H, o, P); },
    mini(W, D, H, o, P) {
      const pt = board(W, D, H, { pcb: o.pcb || COL.pcbK, usb: 'c' }, P);
      if (o.shield) P.push(B(W * 0.08, D * 0.15, pt, W * 0.6, D * 0.85, Math.min(H, pt + 2.2), COL.metal));
      else { P.push(B(W * 0.3, D * 0.3, pt, W * 0.55, D * 0.7, pt + 0.9, COL.chip)); P.push(B(W * 0.02, D * 0.1, pt, W * 0.14, D * 0.35, pt + 1, '#d9d9d0')); }
    },
    devkit(W, D, H, o, P) {
      const pt = Math.min(1.6, H * 0.3);
      P.push(B(0, 0, 0, W, D, pt, o.pcb || COL.pcbK));
      headers(W, D, pt, H, P);
      if (o.shield) { P.push(B(0, D * 0.2, pt, W * 0.33, D * 0.8, Math.min(H, pt + 3.2), COL.metal)); P.push(B(W * 0.33, D * 0.2, pt, W * 0.42, D * 0.8, pt + 0.8, '#1a1a1a')); }
      else P.push(B(W * 0.35, D * 0.3, pt, W * 0.6, D * 0.7, pt + 1, COL.chip));
      P.push(B(W - 6, D / 2 - 4, pt, W + 0.3, D / 2 + 4, Math.min(H, pt + 3), COL.metal));
    },
    uno(W, D, H, o, P) {
      P.push(B(0, 0, 0, W, D, 1.6, o.pcb));
      P.push(B(-6, D * 0.6, 1.6, 10, D * 0.83, 12.5, COL.metal)); // USB-B
      P.push(B(-2, D * 0.06, 1.6, 12, D * 0.24, 12.5, COL.black)); // DC jack
      P.push(B(W * 0.25, 0.5, 1.6, W * 0.98, 3, 10, COL.black));
      P.push(B(W * 0.38, D - 3, 1.6, W * 0.98, D - 0.5, 10, COL.black));
      P.push(B(W * 0.45, D * 0.3, 1.6, W * 0.9, D * 0.42, 5, COL.chip));
      P.push(B(W * 0.22, D * 0.38, 1.6, W * 0.3, D * 0.5, 4, COL.metal));
    },
    rpi(W, D, H, o, P) {
      P.push(B(0, 0, 0, W, D, 1.4, o.pcb));
      P.push(B(W * 0.3, D * 0.33, 1.4, W * 0.47, D * 0.62, 2.8, COL.metal));
      P.push(B(W * 0.5, D * 0.36, 1.4, W * 0.62, D * 0.58, 2.6, COL.chip));
      P.push(B(W - 21, 2, 1.4, W + 2, 15.5, Math.min(H, 15.5), COL.metal)); // ethernet / usb stacks
      P.push(B(W - 17, 20.5, 1.4, W + 2, 34, Math.min(H, 17), COL.metal));
      P.push(B(W - 17, 38.5, 1.4, W + 2, 52, Math.min(H, 17), COL.metal));
      P.push(B(W * 0.08, D - 6, 1.4, W * 0.68, D - 1, 9.9, COL.black)); // GPIO header
      P.push(B(W * 0.15, -1, 1.4, W * 0.24, 7, 4.5, COL.metal)); P.push(B(W * 0.35, -1, 1.4, W * 0.44, 7, 4.5, COL.metal)); // micro HDMI
      P.push(B(W * 0.02, -1, 1.4, W * 0.11, 7, 4.5, COL.metal)); // USB-C
    },
    rpi0(W, D, H, o, P) {
      P.push(B(0, 0, 0, W, D, 1.2, o.pcb));
      P.push(B(W * 0.38, D * 0.3, 1.2, W * 0.56, D * 0.72, 2.6, COL.metal));
      for (let i = 0; i < 20; i++) P.push(Cz(W * 0.12 + i * 2.54, D - 3.5, 1.2, 0.5, 0.1, COL.gold));
      P.push(B(W * 0.08, -0.5, 1.2, W * 0.2, 4, 4.4, COL.metal)); P.push(B(W * 0.62, -0.5, 1.2, W * 0.72, 4, 3.5, COL.metal)); P.push(B(W * 0.78, -0.5, 1.2, W * 0.88, 4, 3.5, COL.metal));
    },
    camboard(W, D, H, o, P) {
      const pt = 1.4;
      P.push(B(0, 0, 0, W, D, pt, o.pcb || COL.pcbK));
      P.push(B(W * 0.05, D * 0.15, pt, W * 0.4, D * 0.85, pt + 2.8, COL.metal));
      const cs = Math.min(W, D) * 0.45;
      P.push(B(W * 0.62 - cs / 2, D / 2 - cs / 2, pt, W * 0.62 + cs / 2, D / 2 + cs / 2, pt + 3.5, COL.black));
      P.push(Cz(W * 0.62, D / 2, pt + 3.5, cs * 0.35, Math.max(0.5, H - pt - 3.5), '#111'));
      P.push(Cz(W * 0.62, D / 2, H - 0.3, cs * 0.18, 0.3, '#3d5a8a'));
    },
    perf(W, D, H, o, P) {
      P.push(B(0, 0, 0, W, D, 1.6, '#b5833f'));
      P.push(B(W * 0.1, D * 0.15, 1.6, W * 0.35, D * 0.4, 6, COL.chip));
      P.push(Cz(W * 0.55, D * 0.3, 1.6, 4, H - 1.6, '#22314f'));
      P.push(B(W * 0.65, D * 0.55, 1.6, W * 0.92, D * 0.85, 8, '#2d7fd0'));
      P.push(B(W * 0.12, D * 0.6, 1.6, W * 0.5, D * 0.68, 4, COL.black));
    },
    display(W, D, H, o, P) {
      const pt = 1.6;
      P.push(B(0, 0, 0, W, D, pt, o.pcb || COL.pcbB));
      const [fx, fy, fw, fh] = o.scr || [0.05, 0.1, 0.9, 0.8];
      const gz = Math.max(pt + 0.6, H);
      P.push(B(W * fx, D * fy, pt, W * (fx + fw), D * (fy + fh), gz - 0.2, COL.glass));
      P.push(B(W * (fx + fw * 0.05), D * (fy + fh * 0.07), gz - 0.2, W * (fx + fw * 0.95), D * (fy + fh * 0.93), gz, COL.active));
      P.push(B(W * 0.02, D * 0.3, pt, W * (fx > 0.07 ? fx * 0.8 : 0.03), D * 0.7, pt + 0.2, COL.gold));
    },
    round(W, D, H, o, P) {
      const r = Math.min(W, D) / 2;
      P.push(Cz(W / 2, D / 2, 0, r, 1.6, o.pcb || COL.pcbK));
      P.push(Cz(W / 2, D / 2, 1.6, r * 0.9, H - 1.8, COL.glass));
      P.push(Cz(W / 2, D / 2, H - 0.2, r * 0.84, 0.2, COL.active));
    },
    epaper(W, D, H, o, P) {
      P.push(B(0, 0, 0, W, D, 1, COL.pcbK));
      P.push(B(W * 0.04, D * 0.06, 1, W * 0.9, D * 0.94, H - 0.1, '#d6d6cf'));
      P.push(B(W * 0.08, D * 0.12, H - 0.1, W * 0.86, D * 0.88, H, '#eeeeE8'));
      P.push(B(W * 0.08, D * 0.3, H, W * 0.5, D * 0.36, H + 0.01, '#3a3a3a'));
    },
    lcd(W, D, H, o, P) {
      P.push(B(W * 0.15, D * 0.2, 0, W * 0.75, D * 0.8, H - 9.5, '#1d4f9a')); // I2C backpack
      P.push(B(0, 0, H - 9.5, W, D, H - 7.9, COL.pcbG));
      P.push(B(W * 0.05, D * 0.12, H - 7.9, W * 0.95, D * 0.88, H - 0.5, COL.black));
      P.push(B(W * 0.1, D * 0.24, H - 0.5, W * 0.9, D * 0.76, H, '#9bb53a'));
    },
    seg7(W, D, H, o, P) {
      P.push(B(0, 0, 0, W, D, 1.6, COL.pcbB));
      P.push(B(W * 0.08, D * 0.18, 1.6, W * 0.92, D * 0.82, H, '#141414'));
      for (let i = 0; i < 4; i++) P.push(B(W * (0.14 + i * 0.2), D * 0.28, H, W * (0.14 + i * 0.2) + W * 0.11, D * 0.72, H + 0.05, '#b3262b'));
    },
    dotmatrix(W, D, H, o, P) {
      P.push(B(0, 0, 0, W, D, 1.6, COL.pcbB));
      P.push(B(0, 0, 1.6, W, D, H, '#141414'));
      const n = o.n || 8, nx = o.nx || n, sx = W / nx, sy = D / n;
      for (let i = 0; i < nx; i++) for (let j = 0; j < n; j++) if ((i + j) % 1 === 0) P.push(B(i * sx + sx * 0.25, j * sy + sy * 0.25, H, i * sx + sx * 0.75, j * sy + sy * 0.75, H + 0.05, '#5a1a1a'));
    },
    tact(W, D, H, o, P) {
      const bh = Math.min(3.5, H * 0.55);
      P.push(B(0, 0, 0, W, D, bh, COL.black));
      P.push(B(W * 0.05, D * 0.05, bh - 0.3, W * 0.95, D * 0.95, bh, COL.metal));
      P.push(Cz(W / 2, D / 2, bh, Math.min(W, D) * (W > 8 ? 0.4 : 0.28), H - bh, W > 8 ? '#8a8f96' : COL.black));
    },
    metalbtn(W, D, H, o, P) {
      const r = Math.min(W, D) / 2;
      P.push(Cz(W / 2, D / 2, 0, r * 0.8, H - 2.5, '#9aa0a6'));
      P.push(Cz(W / 2, D / 2, H - 2.5, r, 2, COL.metal));
      P.push(Cz(W / 2, D / 2, H - 0.5, r * 0.65, 0.5, '#d4d8dc'));
    },
    arcade(W, D, H, o, P) {
      const r = Math.min(W, D) / 2;
      P.push(B(W * 0.25, D * 0.3, 0, W * 0.75, D * 0.7, H * 0.35, COL.black));
      P.push(Cz(W / 2, D / 2, H * 0.35, r * 0.72, H * 0.4, '#e2e2dc'));
      P.push(Cz(W / 2, D / 2, H * 0.75, r, 2.5, '#e63946'));
      P.push(Cz(W / 2, D / 2, H * 0.75 + 2.5, r * 0.78, H * 0.25 - 2.5, '#ef5b67'));
    },
    knob(W, D, H, o, P) {
      const bh = Math.min(7, H * 0.3);
      P.push(B(0, 0, 0, W, D, bh, o.id === 'pot-16' ? COL.metal : COL.metalD));
      P.push(B(0, D * 0.3, -0, W * 0.1, D * 0.7, bh * 0.5, COL.gold));
      P.push(Cz(W / 2, D / 2, bh, 3.5, Math.min(7, H * 0.3), '#c0c4c8'));
      P.push(Cz(W / 2, D / 2, bh + Math.min(7, H * 0.3), 3, H - bh - Math.min(7, H * 0.3), '#d9d9d0'));
    },
    slidepot(W, D, H, o, P) {
      P.push(B(0, 0, 0, W, D, 7, COL.metal));
      P.push(B(W * 0.08, D * 0.35, 7, W * 0.92, D * 0.65, 7.2, COL.black));
      P.push(B(W * 0.42, D * 0.3, 7, W * 0.5, D * 0.7, H - 4, '#555'));
      P.push(B(W * 0.38, 0, H - 4, W * 0.54, D, H, COL.black));
    },
    slidesw(W, D, H, o, P) { P.push(B(0, 0, 0, W, D, H * 0.55, COL.metal)); P.push(B(W * 0.35, D * 0.25, H * 0.55, W * 0.65, D * 0.75, H, COL.black)); },
    toggle(W, D, H, o, P) { P.push(B(0, 0, 0, W, D, 10, COL.black)); P.push(Cz(W / 2, D / 2, 10, 3, 9, COL.metal)); P.push(Cz(W / 2, D / 2, 19, 1.2, H - 19, '#d4d8dc')); },
    rocker(W, D, H, o, P) { P.push(B(W * 0.08, D * 0.08, 0, W * 0.92, D * 0.92, H - 5, COL.black)); P.push(B(0, 0, H - 5, W, D, H - 3, COL.black)); P.push(B(W * 0.1, D * 0.12, H - 3, W * 0.9, D * 0.88, H, '#c62828')); },
    microsw(W, D, H, o, P) { P.push(B(0, 0, 0, W, D, H, COL.black)); P.push(B(W * 0.1, D * 0.3, H, W * 0.95, D * 0.7, H + 0.4, COL.metal)); P.push(B(W * 0.62, D * 0.35, H - 0.5, W * 0.72, D * 0.65, H + 0.2, '#c62828')); },
    joystick(W, D, H, o, P) {
      P.push(B(0, 0, 0, W, D, 1.6, '#1d1d1d'));
      P.push(B(W * 0.18, D * 0.12, 1.6, W * 0.82, D * 0.88, 12, COL.black));
      P.push(Cz(W / 2, D / 2, 12, 4, H - 18, '#777'));
      P.push(Cz(W / 2, D / 2, H - 6, Math.min(W, D) * 0.42, 6, '#2b2b2b'));
    },
    keypad(W, D, H, o, P) {
      P.push(B(0, 0, 0, W, D, H, '#1d1d1d'));
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) P.push(B(W * (0.06 + i * 0.235), D * (0.06 + j * 0.235), H, W * (0.06 + i * 0.235) + W * 0.2, D * (0.06 + j * 0.235) + D * 0.2, H + 0.05, i === 3 ? '#c62828' : '#e8e8e2'));
    },
    pir(W, D, H, o, P) {
      P.push(B(0, 0, 0, W, D, 1.6, '#1f6f3f'));
      P.push(B(W * 0.1, D * 0.1, 1.6, W * 0.9, D * 0.9, 4, '#f2f2ec'));
      dome(W / 2, D / 2, 4, Math.min(W, D) * 0.47, H - 4, '#f7f7f2', P);
    },
    pirmini(W, D, H, o, P) { P.push(Cz(W / 2, D / 2, 0, Math.min(W, D) * 0.42, H * 0.55, '#f2f2ec')); dome(W / 2, D / 2, H * 0.55, Math.min(W, D) * 0.5, H * 0.45, '#ffffff', P); },
    ultrasonic(W, D, H, o, P) {
      P.push(B(0, 0, 0, W, D, 1.6, COL.pcbB));
      [0.24, 0.76].forEach(f => { P.push(Cz(W * f, D / 2, 1.6, 8, H - 1.6, COL.metal)); P.push(Cz(W * f, D / 2, H - 0.2, 6.5, 0.2, '#3a3a3a')); });
      P.push(B(W * 0.44, D * 0.1, 1.6, W * 0.56, D * 0.3, 5, COL.metal));
    },
    irrx(W, D, H, o, P) { P.push(B(0, 0, 0, W, D, H * 0.7, '#111')); dome(W / 2, D * 0.5, H * 0.7, Math.min(W, D) * 0.4, H * 0.3, '#222', P); },
    dht(W, D, H, o, P) {
      P.push(B(0, 0, 0, W, D, H, '#f2f2ec'));
      for (let i = 0; i < 5; i++) P.push(B(W * 0.12 + i * W * 0.15, D * 0.15, H, W * 0.12 + i * W * 0.15 + W * 0.07, D * 0.65, H + 0.05, '#bdbdb5'));
    },
    probe(W, D, H, o, P) { P.push(Cy('x', W * 0.35, D / 2, H / 2, Math.min(D, H) / 2, W * 0.7, COL.metal)); P.push(Cy('x', W * 0.85, D / 2, H / 2, Math.min(D, H) * 0.35, W * 0.3, COL.black)); },
    metalbox(W, D, H, o, P) { P.push(B(0, 0, 0, W, D, H, COL.metal)); P.push(Cz(W * 0.3, D * 0.5, H, Math.min(W, D) * 0.28, 0.1, '#2b2b2b')); P.push(B(W * 0.65, D * 0.2, H, W * 0.9, D * 0.4, H + 0.1, '#2b2b2b')); },
    mq(W, D, H, o, P) { P.push(B(0, 0, 0, W, D, 1.6, COL.pcbB)); P.push(Cz(W / 2, D / 2, 1.6, 9.5, 6, '#e3d7b0')); P.push(Cz(W / 2, D / 2, 7.6, 9, H - 7.6, '#c9ccd0')); },
    micamp(W, D, H, o, P) { P.push(B(0, 0, 0, W, D, 1.6, '#1d1d1d')); P.push(Cz(W * 0.72, D / 2, 1.6, 4.85, H - 1.6, '#202020')); P.push(B(W * 0.15, D * 0.3, 1.6, W * 0.4, D * 0.7, 2.6, COL.chip)); },
    camera(W, D, H, o, P) {
      P.push(B(0, 0, 0, W, D, 1, COL.pcbG));
      P.push(B(W * 0.3, D * 0.32, 1, W * 0.7, D * 0.72, 4.5, COL.black));
      P.push(Cz(W / 2, D * 0.52, 4.5, 3.5, H - 4.5, '#141414'));
      P.push(Cz(W / 2, D * 0.52, H - 0.1, 1.8, 0.1, '#2c4a7a'));
      P.push(B(W * 0.25, -0.5, 1, W * 0.75, 4, 3, '#e8e8e0'));
    },
    ldr(W, D, H, o, P) { P.push(Cz(W / 2, D / 2, 0, W / 2, H, '#e8c38a')); P.push(B(W * 0.2, D * 0.45, H, W * 0.8, D * 0.55, H + 0.05, '#b3262b')); },
    loadcell(W, D, H, o, P) { P.push(B(0, 0, 0, W, D, H, '#c3c8cc')); P.push(B(W * 0.38, -0.05, H * 0.25, W * 0.62, D + 0.05, H * 0.75, '#f0f0f0')); P.push(Cy('y', W * 0.44, D / 2, H / 2, H * 0.22, D + 0.1, '#8d949b')); P.push(Cy('y', W * 0.56, D / 2, H / 2, H * 0.22, D + 0.1, '#8d949b')); },
    loadfoot(W, D, H, o, P) { P.push(B(0, 0, 0, W, D, H * 0.6, '#c3c8cc')); P.push(Cz(W / 2, D / 2, H * 0.6, W * 0.2, H * 0.4, '#8d949b')); },
    fsr(W, D, H, o, P) { P.push(Cz(W / 2, D / 2, 0, W / 2, H, '#2b2b2b')); P.push(Cz(W / 2, D / 2, H, W * 0.38, 0.05, '#4a4a4a')); },
    gps(W, D, H, o, P) { P.push(B(0, 0, 0, W, D, 1.6, COL.pcbB)); const s = Math.min(25, W * 0.7, D); P.push(B(W / 2 - s / 2, D / 2 - s / 2, 1.6, W / 2 + s / 2, D / 2 + s / 2, H - 0.2, '#c9b48a')); P.push(B(W / 2 - s * 0.3, D / 2 - s * 0.3, H - 0.2, W / 2 + s * 0.3, D / 2 + s * 0.3, H, COL.metal)); },
    soil(W, D, H, o, P) { P.push(B(0, 0, 0, W, D, 1.6, '#1d1d1d')); P.push(B(W * 0.05, D * 0.2, 1.6, W * 0.25, D * 0.8, 3.2, COL.chip)); P.push(B(W * 0.35, D * 0.45, 1.6, W * 0.95, D * 0.55, 1.7, '#f2f2ec')); },
    speaker(W, D, H, o, P) {
      const r = Math.min(W, D) / 2;
      P.push(Cz(W / 2, D / 2, 0, r * 0.45, H * 0.45, '#1b1b1b'));
      P.push(Cz(W / 2, D / 2, H * 0.45, r * 0.92, H * 0.4, COL.metalD));
      P.push(Cz(W / 2, D / 2, H * 0.85, r, H * 0.15, '#262626'));
      P.push(Cz(W / 2, D / 2, H - 0.05, r * 0.8, 0.05, '#3a3a3a'));
      P.push(Cz(W / 2, D / 2, H, r * 0.3, 0.05, '#151515'));
    },
    spkbox(W, D, H, o, P) { P.push(B(0, 0, 0, W, D, H, '#1b1b1b')); for (let i = 0; i < 6; i++) P.push(B(W * (0.12 + i * 0.13), D * 0.2, H, W * (0.12 + i * 0.13) + W * 0.06, D * 0.8, H + 0.05, '#3a3a3a')); },
    buzzer(W, D, H, o, P) { P.push(Cz(W / 2, D / 2, 0, W / 2, H, '#141414')); P.push(Cz(W / 2, D / 2, H, 1, 0.05, '#555')); },
    jack35(W, D, H, o, P) { P.push(B(0, 0, 0, W - 2, D, H, COL.black)); P.push(Cy('x', W - 1, D / 2, H / 2, Math.min(D, H) * 0.45, 2, COL.metal)); },
    'port-usbc'(W, D, H, o, P) { P.push(B(0, 0, 0, W, D, 1.2, '#1d1d1d')); P.push(B(W - 7.4, D / 2 - 4.5, 1.2, W, D / 2 + 4.5, Math.min(H, 4.4), COL.metal)); P.push(B(W - 0.05, D / 2 - 3.4, 2, W + 0.05, D / 2 + 3.4, Math.min(H, 4.4) - 0.6, '#1d1d1d')); },
    'port-usba'(W, D, H, o, P) { P.push(B(0, 0, 0, W, D, H, COL.metal)); P.push(B(W - 0.05, D * 0.1, H * 0.2, W + 0.05, D * 0.9, H * 0.8, '#1d1d1d')); },
    'jack-dc'(W, D, H, o, P) { P.push(B(0, 0, 0, W, D, H, COL.black)); P.push(Cy('x', W - 0.5, D / 2, H * 0.55, Math.min(D, H) * 0.32, 1, '#d4d8dc')); },
    iec(W, D, H, o, P) { P.push(B(W * 0.1, D * 0.1, 0, W * 0.9, D * 0.9, H - 3, COL.black)); P.push(B(0, 0, H - 3, W, D, H, COL.black)); for (let i = 0; i < 3; i++) P.push(B(W * (0.28 + i * 0.18), D * 0.4, H, W * (0.28 + i * 0.18) + 1.2, D * 0.62, H + 0.05, COL.metal)); },
    coil(W, D, H, o, P) { P.push(B(0, 0, 0, W, D, H * 0.5, '#1a1a1a')); P.push(Cz(W / 2, D / 2, H * 0.5, Math.min(W, D) * 0.47, H * 0.5, COL.copper)); P.push(Cz(W / 2, D / 2, H, Math.min(W, D) * 0.15, 0.05, '#1a1a1a')); },
    brick(W, D, H, o, P) { P.push(B(0, 0, 0, W, D, H, o.col || COL.white)); P.push(B(W * 0.1, D * 0.25, H, W * 0.9, D * 0.75, H + 0.05, o.col === '#1d1d1d' ? '#333' : '#d6d6d0')); },
    psubox(W, D, H, o, P) {
      P.push(B(0, 0, 0, W, D, H, COL.metal));
      for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) P.push(Cz(W * (0.2 + i * 0.12), D * (0.2 + j * 0.2), H, 2.2, 0.05, '#3a3a3a'));
      P.push(B(-0.1, D * 0.05, H * 0.15, 0, D * 0.95, H * 0.75, '#2d7fd0'));
    },
    cell(W, D, H, o, P) {
      const r = Math.min(D, H) / 2;
      const col = o.id === 'cell-cr123' ? '#e2e2dc' : o.wh > 15 ? '#2f7d4a' : '#2b5fae';
      P.push(Cy('x', W / 2 - 0.6, D / 2, H / 2, r, W - 1.2, col));
      P.push(Cy('x', W - 0.6, D / 2, H / 2, r * 0.35, 1.2, COL.metal));
      P.push(Cy('x', 0.25, D / 2, H / 2, r * 0.9, 0.5, COL.metalD));
    },
    pack2(W, D, H, o, P) {
      const r = Math.min(D / 2, H) / 2;
      [r, D - r].forEach(cy => P.push(Cy('x', W / 2, cy, H / 2, r, W, '#2b6cb0')));
      P.push(B(W * 0.02, D / 2 - 1, H - 0.4, W * 0.98, D / 2 + 1, H, '#2b6cb0'));
      P.push(B(W - 1, D * 0.15, H * 0.15, W, D * 0.85, H * 0.85, COL.metalD));
    },
    holder(W, D, H, o, P) {
      const n = o.cells || 2, cd = o.cellD || 14.5;
      P.push(B(0, 0, 0, W, D, 1.2, COL.black));
      P.push(B(0, 0, 0, 2.5, D, H * 0.85, COL.black)); P.push(B(W - 2.5, 0, 0, W, D, H * 0.85, COL.black));
      const sp = D / n;
      for (let i = 0; i < n; i++) P.push(Cy('x', W / 2, sp * (i + 0.5), 1.2 + cd / 2, Math.min(cd / 2, sp / 2 - 0.3), W - 5.5, cd > 15 ? '#2b5fae' : i % 2 ? '#c49a2c' : '#1d1d1d'));
    },
    pouch(W, D, H, o, P) {
      P.push(B(0, 0, 0, W - 3, D, H, '#c9ccd1'));
      P.push(B(W - 3, D * 0.1, H * 0.3, W, D * 0.9, H * 0.7, '#1f6f3f'));
      P.push(B(W * 0.62, -0.05, -0.05, W * 0.72, D + 0.05, H + 0.05, '#e3b23c'));
      P.push(B(W - 1.5, D * 0.3, H * 0.4, W, D * 0.38, H * 0.6, '#c62828')); P.push(B(W - 1.5, D * 0.62, H * 0.4, W, D * 0.7, H * 0.6, COL.black));
    },
    coin(W, D, H, o, P) { P.push(B(0, 0, 0, W, D, H * 0.5, COL.black)); P.push(Cz(W / 2, D / 2, H * 0.45, Math.min(W, D) / 2 * 0.95, H * 0.55, COL.metal)); },
    bat9v(W, D, H, o, P) { P.push(B(0, 0, 0, W - 3, D, H, '#222')); P.push(B(W * 0.3, -0.05, -0.05, W * 0.75, D + 0.05, H + 0.05, '#c49a2c')); P.push(Cy('x', W - 1.5, D * 0.3, H / 2, 3, 3, COL.metal)); P.push(B(W - 3, D * 0.6, H * 0.3, W, D * 0.85, H * 0.7, COL.metal)); },
    'coin-vib'(W, D, H, o, P) { P.push(Cz(W / 2, D / 2, 0, W / 2, H, COL.metal)); P.push(B(W * 0.4, D - 1, H * 0.3, W * 0.5, D, H * 0.7, '#c62828')); },
    motor(W, D, H, o, P) {
      const r = Math.min(D, H) / 2, L = W * (o.can || 0.75);
      P.push(Cy('x', L / 2, D / 2, H / 2, r, L, COL.metal));
      P.push(Cy('x', L + 1.5, D / 2, H / 2, r * 0.85, 3, '#8a5a2b'));
      P.push(Cy('x', (W + L + 3) / 2, D / 2, H / 2, Math.max(0.6, r * 0.12), W - L - 3, '#d9d9d0'));
    },
    n20(W, D, H, o, P) {
      P.push(B(0, 0, 0, 9, D, H, '#c9a646'));
      P.push(B(9, 0.5, 0.5, 24, D - 0.5, H - 0.5, COL.metal));
      P.push(B(24, 1.5, 1.5, 26, D - 1.5, H - 1.5, '#1a1a1a'));
      P.push(Cy('x', -0, D / 2, H / 2, 1.5, 0.1, '#d9d9d0'));
      P.push(Cy('x', 29.5, D / 2, H / 2, 1.5, 7, '#d9d9d0'));
    },
    tt(W, D, H, o, P) {
      const by = (D - 22.5) / 2;
      P.push(B(0, by, 0, W * 0.68, by + 22.5, H, '#f2c230'));
      P.push(Cy('x', W * 0.84, D / 2, H / 2, Math.min(9.5, H / 2), W * 0.32, COL.metal));
      P.push(Cy('y', W * 0.15, D / 2, H / 2, 2.7, D, '#f5f5ef'));
    },
    gearmotor(W, D, H, o, P) { const r = Math.min(D, H) / 2; P.push(Cy('x', 10.5, D / 2, H / 2, r, 21, '#c9a646')); P.push(Cy('x', 21 + 15, D / 2, H / 2, r * 0.96, 30, COL.metal)); P.push(Cy('x', 21 + 30 + 7.5, D / 2, H / 2, r * 0.5, W - 51, '#1a1a1a')); },
    servo(W, D, H, o, P) {
      const tab = (W - (W * 0.7)) / 2;
      P.push(B(tab, 0, 0, W - tab, D, H * 0.78, o.col || '#2e5ec9'));
      P.push(B(0, 0, H * 0.55, W, D, H * 0.6, o.col || '#2e5ec9'));
      P.push(Cz(tab + W * 0.18, D / 2, H * 0.78, D * 0.42, H * 0.12, o.col || '#2e5ec9'));
      P.push(Cz(tab + W * 0.18, D / 2, H * 0.9, 2.4, H * 0.06, '#f2f2ec'));
      P.push(B(tab + W * 0.05, D * 0.3, H * 0.96, tab + W * 0.45, D * 0.7, H, '#f2f2ec'));
    },
    byj(W, D, H, o, P) {
      const r = Math.min(D, W) / 2;
      P.push(Cz(W / 2, D / 2, 0, r, H * 0.82, COL.metal));
      P.push(B(0, D / 2 - 3.5, H * 0.72, W, D / 2 + 3.5, H * 0.8, COL.metal));
      P.push(B(W / 2 - 8.5, D - 3, 0, W / 2 + 8.5, D + 0.5, H * 0.6, '#2e5ec9'));
      P.push(Cz(W / 2, D / 2 - 8, H * 0.82, 4.5, 1.5, COL.metal));
      P.push(Cz(W / 2, D / 2 - 8, H * 0.82 + 1.5, 2.5, H * 0.18 - 1.5, COL.gold));
    },
    stepper(W, D, H, o, P) {
      const sh = Math.min(5, H * 0.2), body = H - sh;
      P.push(B(0, 0, 0, W, D, body * 0.18, COL.metal));
      P.push(B(0.6, 0.6, body * 0.18, W - 0.6, D - 0.6, body * 0.82, COL.black));
      P.push(B(0, 0, body * 0.82, W, D, body, COL.metal));
      P.push(Cz(W / 2, D / 2, body, 11, 0.8, '#d4d8dc'));
      P.push(Cz(W / 2, D / 2, body + 0.8, 2.5, sh - 0.8, '#d9d9d0'));
    },
    pump(W, D, H, o, P) {
      if (o.big) { P.push(Cy('x', W * 0.32, D / 2, H / 2, Math.min(D, H) * 0.45, W * 0.64, COL.metal)); P.push(B(W * 0.64, 0, 0, W * 0.9, D, H, '#1a1a1a')); P.push(Cy('x', W * 0.95, D * 0.3, H * 0.5, 3, W * 0.1, '#1a1a1a')); P.push(Cy('z', W * 0.77, D * 0.5, H, 3, 0.1, '#333')); return; }
      P.push(Cy('x', W * 0.4, D / 2, H / 2, Math.min(D, H) / 2, W * 0.8, '#1d1d1d'));
      P.push(Cy('x', W * 0.9, D / 2, H * 0.62, 3.2, W * 0.2, '#1d1d1d'));
      P.push(Cy('z', W * 0.25, D / 2, H * 0.06, 4, H * 0.12, '#555'));
    },
    peri(W, D, H, o, P) { P.push(B(0, 0, 0, W * 0.55, D, H, '#1a1a1a')); P.push(Cy('x', W * 0.55 + W * 0.22, D / 2, H / 2, Math.min(D, H) * 0.45, W * 0.44, '#e6e6e0')); P.push(Cy('x', W - 1, D / 2, H / 2, Math.min(D, H) * 0.3, 2, '#bdbdb5')); },
    mistdisc(W, D, H, o, P) { P.push(Cz(W / 2, D / 2, 0, W / 2, H * 0.6, COL.metal)); P.push(Cz(W / 2, D / 2, H * 0.6, W * 0.32, H * 0.4, '#f2f2ec')); },
    solenoid(W, D, H, o, P) { P.push(B(0, 0, 0, W * 0.75, D, H, COL.metal)); P.push(Cy('x', W * 0.2, D / 2, H / 2, Math.min(D, H) * 0.38, W * 0.4, '#b87333')); P.push(Cy('x', W * 0.87, D / 2, H / 2, 2.5, W * 0.26, '#d4d8dc')); },
    l298(W, D, H, o, P) { P.push(B(0, 0, 0, W, D, 1.6, '#b3262b')); P.push(B(W * 0.25, D * 0.05, 1.6, W * 0.75, D * 0.3, H, '#1a1a1a')); for (let i = 0; i < 7; i++) P.push(B(W * (0.27 + i * 0.07), D * 0.05, H - 0.1, W * (0.27 + i * 0.07) + 1, D * 0.3, H, '#333')); P.push(B(0, D * 0.4, 1.6, W * 0.2, D * 0.95, 11, '#2d7fd0')); P.push(B(W * 0.8, D * 0.4, 1.6, W, D * 0.95, 11, '#2d7fd0')); P.push(Cz(W * 0.5, D * 0.7, 1.6, 4, 10, '#22314f')); },
    stepdrv(W, D, H, o, P) { P.push(B(0, 0, 0, W, D, 1.6, o.pcb)); P.push(B(0, 0, -0, W, 2.5, 1.6 + 0.1, COL.black)); P.push(B(W * 0.3, D * 0.25, 1.6, W * 0.7, D * 0.75, 2.6, '#bfc5cc')); for (let i = 0; i < 5; i++) P.push(B(W * 0.3 + i * W * 0.08, D * 0.25, 2.6, W * 0.3 + i * W * 0.08 + 0.8, D * 0.75, H, '#bfc5cc')); },
    relay(W, D, H, o, P) {
      const n = o.n || 1;
      P.push(B(0, 0, 0, W, D, 1.6, COL.pcbB));
      for (let i = 0; i < n; i++) { const x0 = W * (0.06 + i * (0.9 / n)); P.push(B(x0, D * 0.2, 1.6, x0 + Math.min(19, W * 0.8 / n), D * 0.78, H, '#2d5bd0')); P.push(B(x0, D * 0.8, 1.6, x0 + Math.min(15, W * 0.8 / n), D, 10, '#2d7fd0')); }
    },
    fan(W, D, H, o, P) {
      P.push(B(0, 0, 0, W, D, H, '#1f1f21'));
      P.push(Cz(W / 2, D / 2, H - 0.05, Math.min(W, D) * 0.46, 0.1, '#3c3c40'));
      P.push(Cz(W / 2, D / 2, H, Math.min(W, D) * 0.17, 0.1, '#141414'));
      for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.6, rr = Math.min(W, D) * 0.31; P.push(B(W / 2 + Math.cos(a) * rr - W * 0.07, D / 2 + Math.sin(a) * rr - D * 0.07, H, W / 2 + Math.cos(a) * rr + W * 0.07, D / 2 + Math.sin(a) * rr + D * 0.07, H + 0.08, '#2a2a2e')); }
    },
    blower(W, D, H, o, P) { P.push(B(0, 0, 0, W, D * 0.82, H, '#1f1f21')); P.push(B(W * 0.62, D * 0.6, 0, W, D, H, '#1f1f21')); P.push(Cz(W * 0.45, D * 0.42, H, Math.min(W, D) * 0.25, 0.08, '#3c3c40')); },
    heatsink(W, D, H, o, P) { const n = Math.max(4, Math.round(W / 4)); P.push(B(0, 0, 0, W, D, H * 0.2, '#c0c5ca')); for (let i = 0; i < n; i++) P.push(B(i * W / n + W / n * 0.25, 0, H * 0.2, i * W / n + W / n * 0.75, D, H, '#c9ced3')); },
    film(W, D, H, o, P) { P.push(B(0, 0, 0, W, D, H, o.col || '#c9821d')); for (let i = 0; i < 5; i++) P.push(B(W * 0.1, D * (0.12 + i * 0.17), H, W * 0.9, D * (0.12 + i * 0.17) + 0.8, H + 0.01, '#8a4f12')); },
    ptc(W, D, H, o, P) { P.push(B(0, 0, 0, W, D, H, '#c0c5ca')); for (let i = 0; i < 6; i++) P.push(B(W * 0.08, D * (0.1 + i * 0.14), H, W * 0.92, D * (0.1 + i * 0.14) + 1, H + 0.05, '#9aa0a6')); P.push(B(-0.05, D * 0.3, H * 0.3, 0, D * 0.4, H * 0.7, '#c62828')); },
    peltier(W, D, H, o, P) { P.push(B(0, 0, 0, W, D, H * 0.25, '#f2f2ec')); P.push(B(0.5, 0.5, H * 0.25, W - 0.5, D - 0.5, H * 0.75, '#555')); P.push(B(0, 0, H * 0.75, W, D, H, '#f2f2ec')); P.push(B(-0.05, D * 0.2, H * 0.3, 0, D * 0.28, H * 0.7, '#c62828')); },
    led(W, D, H, o, P) { const r = Math.min(W, D) / 2; P.push(Cz(W / 2, D / 2, 0, r, 1, '#d9e8ff')); P.push(Cz(W / 2, D / 2, 1, r * 0.85, H - 1 - r * 0.6, '#e7f1ff')); dome(W / 2, D / 2, H - r * 0.6, r * 0.85, r * 0.6, '#f4f8ff', P); },
    pixel(W, D, H, o, P) { P.push(B(0, 0, 0, W, D, 1.6, COL.pcbK)); P.push(B(W * 0.25, D * 0.25, 1.6, W * 0.75, D * 0.75, H, '#f7f7f2')); },
    ring(W, D, H, o, P) {
      const R = Math.min(W, D) / 2, n = o.n || 12, wdt = Math.max(3.5, R * 0.24);
      P.push(Rz(W / 2, D / 2, 0, R, R - wdt, 1.6, COL.pcbK));
      for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, cx = W / 2 + Math.cos(a) * (R - wdt / 2), cy = D / 2 + Math.sin(a) * (R - wdt / 2), s = Math.min(2.5, wdt * 0.36); P.push(B(cx - s, cy - s, 1.6, cx + s, cy + s, H, '#f7f7f2')); }
    },
    strip(W, D, H, o, P) { const n = o.n || 6; P.push(B(0, 0, 0, W, D, 0.8, '#f2f2ec')); for (let i = 0; i < n; i++) { const cx = W * (i + 0.5) / n; P.push(B(cx - 2.5, D / 2 - 2.5, 0.8, cx + 2.5, D / 2 + 2.5, H, '#fbfbf7')); } },
    matrix(W, D, H, o, P) { const n = o.n || 8; P.push(B(0, 0, 0, W, D, 1.6, COL.pcbK)); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const cx = W * (i + 0.5) / n, cy = D * (j + 0.5) / n; P.push(B(cx - 2.5, cy - 2.5, 1.6, cx + 2.5, cy + 2.5, H, '#f7f7f2')); } },
    powerled(W, D, H, o, P) { P.push(B(0, 0, 0, W, D, H * 0.55, '#c0c5ca')); for (let i = 0; i < 4; i++) P.push(B(i * W / 4 + 1, 0, 0, i * W / 4 + 3, D, H * 0.55, '#a8aeb4')); P.push(Cz(W / 2, D / 2, H * 0.55, W * 0.45, 1.5, '#e9e9e4')); P.push(Cz(W / 2, D / 2, H * 0.55 + 1.5, W * 0.2, H * 0.45 - 1.5, '#fff6c4')); },
    shieldmod(W, D, H, o, P) { P.push(B(0, 0, 0, W, D, 0.8, COL.pcbG)); P.push(B(W * 0.1, D * 0.1, 0.8, W * 0.9, D * 0.9, H, COL.metal)); },
    nfc(W, D, H, o, P) {
      P.push(B(0, 0, 0, W, D, 1.6, o.pcb || '#b3262b'));
      const L = (x0, y0, x1, y1) => P.push(B(x0, y0, 1.6, x1, y1, 1.7, COL.gold));
      L(W * 0.08, D * 0.08, W * 0.92, D * 0.08 + 0.8); L(W * 0.08, D * 0.92 - 0.8, W * 0.92, D * 0.92); L(W * 0.08, D * 0.08, W * 0.08 + 0.8, D * 0.92); L(W * 0.92 - 0.8, D * 0.08, W * 0.92, D * 0.92);
      P.push(B(W * 0.4, D * 0.4, 1.6, W * 0.6, D * 0.6, 2.6, COL.chip));
      P.push(B(W * 0.05, D * 0.4, 1.6, W * 0.12, D * 0.6, H, COL.black));
    },
    sdmod(W, D, H, o, P) { P.push(B(0, 0, 0, W, D, 1.6, COL.pcbB)); P.push(B(W * 0.62, D * 0.2, 1.6, W + 0.3, D * 0.8, 4, COL.metal)); P.push(B(W * 0.2, D * 0.3, 1.6, W * 0.45, D * 0.7, 3, COL.chip)); P.push(B(0, D * 0.15, 1.6, W * 0.1, D * 0.85, H, COL.black)); },
    rtc(W, D, H, o, P) { P.push(B(0, 0, 0, W, D, 1.6, COL.pcbB)); P.push(B(W * 0.08, D * 0.15, 1.6, W * 0.45, D * 0.85, 3, COL.chip)); P.push(Cz(W * 0.72, D * 0.5, 1.6, 9.5, 3.5, '#1d1d1d')); P.push(Cz(W * 0.72, D * 0.5, 5.1, 8.5, Math.min(1.2, H - 5.1), COL.metal)); },
    disc(W, D, H, o, P) { P.push(Cz(W / 2, D / 2, 0, Math.min(W, D) / 2, H, o.col || COL.metal)); }
  };

  const cache = {};
  // Primitives of a catalog part in its own base dimensions
  function modelFor(catId) {
    if (cache[catId]) return cache[catId];
    const c = CAT.BY_ID[catId];
    const P = [];
    const fn = (c && M[c.m]) || M.block;
    try { fn(c.w, c.d, c.h, c, P); } catch (e) { P.length = 0; M.block(c.w, c.d, c.h, c, P); }
    cache[catId] = P;
    return P;
  }
  function modelForComp(comp) {
    if (comp.catId && CAT.BY_ID[comp.catId]) return modelFor(comp.catId);
    const b = comp.base || { w: comp.w, d: comp.d, h: comp.h };
    if (comp.m && M[comp.m]) {
      const key = 'custom:' + comp.m + ':' + b.w + ':' + b.d + ':' + b.h;
      if (cache[key]) return cache[key];
      const P = [];
      try { M[comp.m](b.w, b.d, b.h, { cat: comp.cat, n: 12, scr: [0.05, 0.1, 0.9, 0.8], pcb: '#1f6f3f', chips: [[0.5, 0.5, 0.3]], cells: Math.max(1, Math.round(b.d / 15)), cellD: Math.min(b.d, b.h) }, P); } catch (e) { P.length = 0; }
      if (!P.length) M.block(b.w, b.d, b.h, { cat: comp.cat }, P);
      return (cache[key] = P);
    }
    const P = []; M.block(comp.base ? comp.base.w : comp.w, comp.base ? comp.base.d : comp.d, comp.base ? comp.base.h : comp.h, { cat: comp.cat }, P); return P;
  }
  g.TOCHEN_MODELS = { modelFor, modelForComp, COL };
})(typeof window !== 'undefined' ? window : globalThis);
