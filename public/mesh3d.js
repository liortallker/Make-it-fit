/* Tochen — reading 3D files other than STL.
   Every reader returns a flat Float32Array of triangles (9 numbers each), the same as parseSTL.
   Mesh formats are read here in the browser. CAD formats (SolidWorks, STEP, IGES…) hold exact
   surfaces, not triangles — they need a CAD kernel, so the user gets clear export steps instead. */
(function (g) {
  const STL = g.TOCHEN_STL;
  const ext = n => (String(n).toLowerCase().match(/\.([a-z0-9_]+)$/) || [])[1] || '';
  const MESH_EXT = ['stl', '3mf'];
  const CAD_EXT = ['sldprt', 'sldasm', 'step', 'stp', 'iges', 'igs', 'x_t', 'x_b', 'sat', 'f3d', 'ipt', 'iam', 'prt', 'catpart', 'catproduct', 'par', 'asm', '3dm', 'skp', 'dwg', 'dxf'];
  const ACCEPT = MESH_EXT.map(e => '.' + e).join(',') + ',' + CAD_EXT.map(e => '.' + e).join(',');

  // fan-triangulate polygon faces given as vertex-index lists
  function fromFaces(V, F) {
    let n = 0; F.forEach(f => { if (f.length >= 3) n += f.length - 2; });
    const t = new Float32Array(n * 9); let o = 0;
    const put = i => { t[o++] = V[i * 3]; t[o++] = V[i * 3 + 1]; t[o++] = V[i * 3 + 2]; };
    F.forEach(f => { for (let k = 1; k < f.length - 1; k++) { put(f[0]); put(f[k]); put(f[k + 1]); } });
    return t;
  }
  const txt = buf => new TextDecoder().decode(new Uint8Array(buf));

  function parseOBJ(buf) {
    const V = [], F = [];
    txt(buf).split(/\r?\n/).forEach(l => {
      if (l.startsWith('v ')) { const p = l.trim().split(/\s+/); V.push(+p[1], +p[2], +p[3]); }
      else if (l.startsWith('f ')) {
        const nv = V.length / 3;
        F.push(l.trim().split(/\s+/).slice(1).map(s => { const i = parseInt(s, 10); return i < 0 ? nv + i : i - 1; }));
      }
    });
    if (!F.length) throw new Error('no faces');
    return fromFaces(V, F);
  }
  function parseOFF(buf) {
    const tk = txt(buf).replace(/#.*$/gm, '').trim().split(/\s+/); let i = 0;
    if (/OFF$/i.test(tk[0])) i = 1;
    const nv = +tk[i++], nf = +tk[i++]; i++;
    const V = []; for (let k = 0; k < nv * 3; k++) V.push(+tk[i++]);
    const F = []; for (let k = 0; k < nf; k++) { const c = +tk[i++], f = []; for (let j = 0; j < c; j++) f.push(+tk[i++]); F.push(f); }
    return fromFaces(V, F);
  }
  function parsePLY(buf) {
    const u8 = new Uint8Array(buf), head = new TextDecoder().decode(u8.subarray(0, Math.min(u8.length, 4096)));
    const he = head.indexOf('end_header'); if (he < 0) throw new Error('bad ply');
    const hdr = head.slice(0, he), fmt = (hdr.match(/format\s+(\S+)/) || [])[1];
    // elements and their properties, in order
    const els = []; hdr.split(/\r?\n/).forEach(l => {
      const p = l.trim().split(/\s+/);
      if (p[0] === 'element') els.push({ name: p[1], n: +p[2], props: [] });
      else if (p[0] === 'property' && els.length) els[els.length - 1].props.push(p[1] === 'list' ? { list: true, ct: p[2], it: p[3], name: p[4] } : { t: p[1], name: p[2] });
    });
    let start = he + 'end_header'.length; while (u8[start] === 13 || u8[start] === 10) { start++; if (u8[start - 1] === 10) break; }
    const V = [], F = [];
    if (fmt === 'ascii') {
      const tk = new TextDecoder().decode(u8.subarray(start)).trim().split(/\s+/); let i = 0;
      els.forEach(e => { for (let r = 0; r < e.n; r++) { const row = {}; e.props.forEach(p => { if (p.list) { const c = +tk[i++], a = []; for (let j = 0; j < c; j++) a.push(+tk[i++]); row[p.name] = a; } else row[p.name] = +tk[i++]; }); if (e.name === 'vertex') V.push(row.x, row.y, row.z); else if (e.name === 'face') F.push(row.vertex_indices || row.vertex_index); } });
    } else {
      const le = fmt === 'binary_little_endian', dv = new DataView(buf); let o = start;
      const SZ = { char: 1, int8: 1, uchar: 1, uint8: 1, short: 2, int16: 2, ushort: 2, uint16: 2, int: 4, int32: 4, uint: 4, uint32: 4, float: 4, float32: 4, double: 8, float64: 8 };
      const rd = t => { let v; switch (t) { case 'char': case 'int8': v = dv.getInt8(o); break; case 'uchar': case 'uint8': v = dv.getUint8(o); break; case 'short': case 'int16': v = dv.getInt16(o, le); break; case 'ushort': case 'uint16': v = dv.getUint16(o, le); break; case 'int': case 'int32': v = dv.getInt32(o, le); break; case 'uint': case 'uint32': v = dv.getUint32(o, le); break; case 'float': case 'float32': v = dv.getFloat32(o, le); break; default: v = dv.getFloat64(o, le); } o += SZ[t]; return v; };
      els.forEach(e => { for (let r = 0; r < e.n; r++) { const row = {}; e.props.forEach(p => { if (p.list) { const c = rd(p.ct), a = []; for (let j = 0; j < c; j++) a.push(rd(p.it)); row[p.name] = a; } else row[p.name] = rd(p.t); }); if (e.name === 'vertex') V.push(row.x, row.y, row.z); else if (e.name === 'face') F.push(row.vertex_indices || row.vertex_index); } });
    }
    if (!F.length) throw new Error('no faces');
    return fromFaces(V, F);
  }

  // minimal ZIP reader (stored + deflate), for 3MF
  async function unzip(buf) {
    const dv = new DataView(buf), u8 = new Uint8Array(buf), out = {};
    let e = buf.byteLength - 22; while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--;
    if (e < 0) throw new Error('not a zip');
    let p = dv.getUint32(e + 16, true); const n = dv.getUint16(e + 10, true);
    for (let i = 0; i < n; i++) {
      const meth = dv.getUint16(p + 10, true), csz = dv.getUint32(p + 20, true), fnl = dv.getUint16(p + 28, true), exl = dv.getUint16(p + 30, true), cml = dv.getUint16(p + 32, true), lho = dv.getUint32(p + 42, true);
      const name = new TextDecoder().decode(u8.subarray(p + 46, p + 46 + fnl));
      const ds = lho + 30 + dv.getUint16(lho + 26, true) + dv.getUint16(lho + 28, true), data = u8.subarray(ds, ds + csz);
      out[name] = meth === 0 ? data : meth === 8 ? new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()) : null;
      p += 46 + fnl + exl + cml;
    }
    return out;
  }
  const UNIT_3MF = { micron: 0.001, millimeter: 1, centimeter: 10, inch: 25.4, foot: 304.8, meter: 1000 };
  async function parse3MF(buf) {
    const files = await unzip(buf), names = Object.keys(files).filter(k => /\.model$/i.test(k) && files[k]);
    if (!names.length) throw new Error('no model in 3mf');
    const all = []; let unit = 'millimeter';
    names.forEach(k => {
      const x = new DOMParser().parseFromString(new TextDecoder().decode(files[k]), 'application/xml');
      const root = x.documentElement; if (root && root.getAttribute('unit')) unit = root.getAttribute('unit');
      // place each object as the build items do (transforms included)
      const objs = {}; [...x.getElementsByTagName('object')].forEach(o => { objs[o.getAttribute('id')] = o; });
      const meshTris = (o, M) => {
        const mesh = o.getElementsByTagName('mesh')[0];
        if (mesh) {
          const V = []; [...mesh.getElementsByTagName('vertex')].forEach(v => { const p = [+v.getAttribute('x'), +v.getAttribute('y'), +v.getAttribute('z')]; V.push(M[0] * p[0] + M[3] * p[1] + M[6] * p[2] + M[9], M[1] * p[0] + M[4] * p[1] + M[7] * p[2] + M[10], M[2] * p[0] + M[5] * p[1] + M[8] * p[2] + M[11]); });
          const F = [...mesh.getElementsByTagName('triangle')].map(t => [+t.getAttribute('v1'), +t.getAttribute('v2'), +t.getAttribute('v3')]);
          all.push(fromFaces(V, F));
        }
        [...o.getElementsByTagName('component')].forEach(c => { const sub = objs[c.getAttribute('objectid')]; if (sub && sub !== o) meshTris(sub, mul(M, mat(c.getAttribute('transform')))); });
      };
      const items = [...x.getElementsByTagName('item')];
      if (items.length) items.forEach(it => { const o = objs[it.getAttribute('objectid')]; if (o) meshTris(o, mat(it.getAttribute('transform'))); });
      else Object.values(objs).forEach(o => meshTris(o, mat(null)));
    });
    const s = UNIT_3MF[unit] || 1, t = join(all); if (s !== 1) for (let i = 0; i < t.length; i++) t[i] *= s;
    return t;
  }
  // 3MF transforms: 12 numbers, column-major 3x4
  function mat(s) { const a = s ? s.trim().split(/\s+/).map(Number) : null; return a && a.length === 12 ? a : [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]; }
  function mul(A, B) { // A·B for 3x4 affine, same layout
    const r = new Array(12);
    for (let c = 0; c < 3; c++) for (let k = 0; k < 3; k++) r[c * 3 + k] = A[k] * B[c * 3] + A[3 + k] * B[c * 3 + 1] + A[6 + k] * B[c * 3 + 2];
    for (let k = 0; k < 3; k++) r[9 + k] = A[k] * B[9] + A[3 + k] * B[10] + A[6 + k] * B[11] + A[9 + k];
    return r;
  }
  function join(list) { let n = 0; list.forEach(a => n += a.length); const t = new Float32Array(n); let o = 0; list.forEach(a => { t.set(a, o); o += a.length; }); return t; }

  // glTF / GLB: every triangle primitive of every mesh, placed by its node's transform
  function parseGLTF(json, bin) {
    const J = typeof json === 'string' ? JSON.parse(json) : json;
    const bufs = (J.buffers || []).map((b, i) => {
      if (!b.uri) return bin;
      const m = /^data:.*?;base64,(.*)$/.exec(b.uri); if (!m) throw Object.assign(new Error('external buffer'), { code: 'gltfext' });
      const s = atob(m[1]), u = new Uint8Array(s.length); for (let k = 0; k < s.length; k++) u[k] = s.charCodeAt(k); return u.buffer;
    });
    const acc = i => {
      const a = J.accessors[i], bv = J.bufferViews[a.bufferView], buf = bufs[bv.buffer], off = (bv.byteOffset || 0) + (a.byteOffset || 0);
      const nc = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[a.type], T = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }[a.componentType];
      const stride = bv.byteStride || nc * T.BYTES_PER_ELEMENT, out = new Array(a.count * nc), dv = new DataView(buf, off);
      const rd = { 5120: 'getInt8', 5121: 'getUint8', 5122: 'getInt16', 5123: 'getUint16', 5125: 'getUint32', 5126: 'getFloat32' }[a.componentType];
      for (let k = 0; k < a.count; k++) for (let c = 0; c < nc; c++) out[k * nc + c] = dv[rd](k * stride + c * T.BYTES_PER_ELEMENT, true);
      return out;
    };
    const m4 = n => {
      if (n.matrix) return n.matrix;
      const [tx, ty, tz] = n.translation || [0, 0, 0], [qx, qy, qz, qw] = n.rotation || [0, 0, 0, 1], [sx, sy, sz] = n.scale || [1, 1, 1];
      return [(1 - 2 * (qy * qy + qz * qz)) * sx, 2 * (qx * qy + qz * qw) * sx, 2 * (qx * qz - qy * qw) * sx, 0, 2 * (qx * qy - qz * qw) * sy, (1 - 2 * (qx * qx + qz * qz)) * sy, 2 * (qy * qz + qx * qw) * sy, 0, 2 * (qx * qz + qy * qw) * sz, 2 * (qy * qz - qx * qw) * sz, (1 - 2 * (qx * qx + qy * qy)) * sz, 0, tx, ty, tz, 1];
    };
    const mm = (A, B) => { const r = new Array(16); for (let c = 0; c < 4; c++) for (let k = 0; k < 4; k++) r[c * 4 + k] = A[k] * B[c * 4] + A[4 + k] * B[c * 4 + 1] + A[8 + k] * B[c * 4 + 2] + A[12 + k] * B[c * 4 + 3]; return r; };
    const all = [];
    const visit = (ni, M) => {
      const n = J.nodes[ni], W = mm(M, m4(n));
      if (n.mesh != null) J.meshes[n.mesh].primitives.forEach(p => {
        if (p.mode != null && p.mode !== 4) return;
        const P = acc(p.attributes.POSITION), V = [];
        for (let k = 0; k < P.length; k += 3) V.push(W[0] * P[k] + W[4] * P[k + 1] + W[8] * P[k + 2] + W[12], W[1] * P[k] + W[5] * P[k + 1] + W[9] * P[k + 2] + W[13], W[2] * P[k] + W[6] * P[k + 1] + W[10] * P[k + 2] + W[14]);
        const I = p.indices != null ? acc(p.indices) : [...Array(P.length / 3).keys()], F = [];
        for (let k = 0; k + 2 < I.length; k += 3) F.push([I[k], I[k + 1], I[k + 2]]);
        all.push(fromFaces(V, F));
      });
      (n.children || []).forEach(c => visit(c, W));
    };
    const I4 = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
    const roots = J.scenes ? J.scenes[J.scene || 0].nodes : (J.nodes || []).map((_, i) => i);
    roots.forEach(r => visit(r, I4));
    if (!all.length) throw new Error('no meshes');
    // glTF is Y-up: turn it to Z-up like the rest of the tool
    const t = join(all); for (let i = 0; i < t.length; i += 3) { const y = t[i + 1], z = t[i + 2]; t[i + 1] = -z; t[i + 2] = y; }
    return t;
  }
  function parseGLB(buf) {
    const dv = new DataView(buf); if (dv.getUint32(0, true) !== 0x46546c67) throw new Error('not glb');
    let o = 12, json = null, bin = null;
    while (o < buf.byteLength) { const len = dv.getUint32(o, true), type = dv.getUint32(o + 4, true); if (type === 0x4e4f534a) json = new TextDecoder().decode(new Uint8Array(buf, o + 8, len)); else if (type === 0x004e4942) bin = buf.slice(o + 8, o + 8 + len); o += 8 + len; }
    return parseGLTF(json, bin);
  }

  // one entry point for every file the user drops
  async function parse3D(buf, name) {
    const e = ext(name);
    if (CAD_EXT.includes(e)) throw Object.assign(new Error('cad format'), { code: 'cad', ext: e });
    let t;
    if (e && !MESH_EXT.includes(e)) throw Object.assign(new Error('format'), { code: 'cad', ext: e });
    if (e === '3mf') t = await parse3MF(buf);
    else t = STL.parseSTL(buf);
    if (!t || t.length < 9) throw new Error('empty');
    return t;
  }
  g.TOCHEN_MESH3D = { parse3D, ext, MESH_EXT, CAD_EXT, ACCEPT, isCAD: n => !!ext(n) && !MESH_EXT.includes(ext(n)) };
})(window);
