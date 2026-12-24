/* ============================================================
   3D props - every object is built from real geometry.
   Each builder returns a THREE.Group that faces +Z (origin at its back / base).
   ============================================================ */
(function () {
  'use strict';
  const T = THREE, RM = window.RM, P = (RM.P = {});
  RM.anim = []; // per-frame updaters: fn(time, dt)
  const TAU = Math.PI * 2;

  function std(o) {
    const m = new T.MeshStandardMaterial(o);
    m.envMapIntensity = o.envMapIntensity !== undefined ? o.envMapIntensity : (o.metalness > 0.5 ? 1.1 : 0.35);
    return m;
  }
  P.std = std;
  function mk(geo, mat, x, y, z, parent, shadow) {
    const m = new T.Mesh(geo, mat);
    m.position.set(x || 0, y || 0, z || 0);
    m.castShadow = shadow !== false; m.receiveShadow = true;
    if (parent) parent.add(m);
    return m;
  }
  const box = (w, h, d, mat, x, y, z, p, s) => mk(new T.BoxGeometry(w, h, d), mat, x, y, z, p, s);
  const cyl = (rt, rb, h, mat, x, y, z, p, seg, s) => mk(new T.CylinderGeometry(rt, rb, h, seg || 20), mat, x, y, z, p, s);
  const sph = (r, mat, x, y, z, p, s) => mk(new T.SphereGeometry(r, 20, 14), mat, x, y, z, p, s);

  let _M = null;
  function MAT() {
    if (_M) return _M;
    _M = {
      woodDark: std({ map: RM.wood([74, 48, 30], 3), roughness: 0.75 }),
      woodMid: std({ map: RM.wood([120, 84, 52], 4), roughness: 0.7 }),
      woodLight: std({ map: RM.wood([160, 120, 78], 5), roughness: 0.7 }),
      woodOld: std({ map: RM.wood([96, 104, 98], 6), roughness: 0.9 }),
      gold: std({ color: 0xd9a826, metalness: 1, roughness: 0.28 }),
      silver: std({ color: 0xc9ced4, metalness: 1, roughness: 0.3 }),
      bronze: std({ color: 0xb4783c, metalness: 1, roughness: 0.35 }),
      brass: std({ color: 0xb08d3c, metalness: 1, roughness: 0.38 }),
      iron: std({ color: 0x2a2c30, metalness: 0.8, roughness: 0.5 }),
      black: std({ color: 0x0f1012, roughness: 0.6 }),
      white: std({ color: 0xe8e4da, roughness: 0.8 }),
      paper: std({ color: 0xe9dfc6, roughness: 0.95 }),
      rubber: std({ color: 0x151515, roughness: 0.9 }),
      glass: new T.MeshStandardMaterial({ color: 0xcfe6f5, transparent: true, opacity: 0.1, roughness: 0.05, metalness: 0.2, depthWrite: false })
    };
    return _M;
  }
  P.MAT = MAT;

  const glowTex = () => (P._glow = P._glow || RM.glow());
  function glowSprite(color, size, opacity) {
    const s = new T.Sprite(new T.SpriteMaterial({ map: glowTex(), color: color, transparent: true, opacity: opacity === undefined ? 0.9 : opacity, blending: T.AdditiveBlending, depthWrite: false }));
    s.scale.set(size, size, 1); return s;
  }
  P.glowSprite = glowSprite;

  /* ---------------- DOOR ---------------- */
  function doorTex() {
    const w = 512, h = 1024, c = RM.mkc(w, h), x = c.getContext('2d'), r = RM.rng(5);
    const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#4c6674'); g.addColorStop(1, '#3a4f5a'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    const panels = [[70, 70, 170, 340], [272, 70, 170, 340], [70, 560, 170, 360], [272, 560, 170, 360]];
    panels.forEach(p => {
      x.fillStyle = 'rgba(0,0,0,.28)'; x.fillRect(p[0], p[1], p[2], p[3]);
      x.fillStyle = 'rgba(255,255,255,.12)'; x.fillRect(p[0], p[1], p[2], 4); x.fillRect(p[0], p[1], 4, p[3]);
      x.fillStyle = 'rgba(0,0,0,.5)'; x.fillRect(p[0] + p[2] - 4, p[1], 4, p[3]); x.fillRect(p[0], p[1] + p[3] - 4, p[2], 4);
    });
    for (let i = 0; i < 70; i++) { x.strokeStyle = r() > 0.5 ? 'rgba(0,0,0,.1)' : 'rgba(255,255,255,.06)'; x.lineWidth = 1 + r() * 2; const gx = r() * w; x.beginPath(); x.moveTo(gx, 0); x.lineTo(gx + (r() - 0.5) * 8, h); x.stroke(); }
    for (let i = 0; i < 60; i++) {
      const cx = r() * w, cy = r() * h, rx = 6 + r() * 40, ry = 6 + r() * 70; x.beginPath();
      for (let k = 0; k <= 12; k++) { const a = k / 12 * TAU, q = 0.5 + r() * 0.9; x.lineTo(cx + Math.cos(a) * rx * q, cy + Math.sin(a) * ry * q); }
      x.fillStyle = 'rgba(150,118,80,' + (0.4 + r() * 0.45) + ')'; x.fill(); x.strokeStyle = 'rgba(190,210,215,.35)'; x.lineWidth = 2; x.stroke();
    }
    x.fillStyle = 'rgba(0,0,0,.3)'; x.fillRect(0, 960, w, 64);
    return RM.tex(c);
  }

  P.door = function () {
    const M = MAT(), g = new T.Group(), dm = std({ map: doorTex(), color: 0xb8b8b8, roughness: 0.75 });
    // door leaf pivots at its left hinge (x=-0.48)
    const pivot = new T.Group(); pivot.position.set(-0.48, 0, 0); g.add(pivot);
    const leaf = box(0.96, 2.14, 0.06, dm, 0.48, 1.07, 0, pivot);
    cyl(0.032, 0.032, 0.02, M.brass, 0.84, 1.0, 0.04, pivot, 16).rotation.x = Math.PI / 2;
    sph(0.028, M.brass, 0.84, 1.0, 0.065, pivot);
    cyl(0.032, 0.032, 0.02, M.brass, 0.84, 1.0, -0.04, pivot, 16).rotation.x = Math.PI / 2;
    sph(0.028, M.brass, 0.84, 1.0, -0.065, pivot);
    box(0.06, 0.16, 0.012, M.brass, 0.84, 1.0, 0.035, pivot);
    [0.3, 1.05, 1.85].forEach(y => { cyl(0.012, 0.012, 0.1, M.iron, 0, y, 0.035, pivot, 8); cyl(0.012, 0.012, 0.1, M.iron, 0, y, -0.035, pivot, 8); });
    // frame
    const fm = M.woodOld;
    [-1, 1].forEach(s => {
      box(0.04, 2.18, 0.2, fm, s * 0.5, 1.09, 0, g);
      [0.115, -0.115].forEach(z => box(0.09, 2.3, 0.03, fm, s * 0.56, 1.15, z, g));
    });
    box(1.22, 0.04, 0.2, fm, 0, 2.2, 0, g);
    [0.115, -0.115].forEach(z => box(1.22, 0.09, 0.03, fm, 0, 2.26, z, g));
    // dark gap behind door (threshold)
    box(1.0, 0.03, 0.22, M.woodDark, 0, 0.015, 0, g);
    g.userData.pivot = pivot;
    return g;
  };

  P.signBoard = function (cfg) {
    const w = 1024, h = 300, c = RM.mkc(w, h), x = c.getContext('2d'), r = RM.rng(15);
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#8a7556'); g.addColorStop(1, '#6e5b40'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 110; i++) { x.strokeStyle = r() > 0.5 ? 'rgba(0,0,0,.14)' : 'rgba(255,235,200,.08)'; x.lineWidth = 1 + r() * 2.2; const y = r() * h; x.beginPath(); x.moveTo(0, y); x.lineTo(w, y + (r() - 0.5) * 10); x.stroke(); }
    x.fillStyle = 'rgba(0,0,0,.55)'; x.fillRect(0, 0, w, 6); x.fillRect(0, h - 6, w, 6);
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#1f1710';
    x.font = '700 118px ' + RM.F.title; x.fillText(cfg.top, w / 2, 112, w - 100);
    x.font = '88px ' + RM.F.hand; x.fillText(cfg.bottom, w / 2, 226, w - 100);
    for (let i = 0; i < 700; i++) { x.fillStyle = 'rgba(140,115,80,' + r() * 0.5 + ')'; x.fillRect(r() * w, r() * h, 2 + r() * 5, 1 + r() * 2); }
    const m = std({ map: RM.tex(c), roughness: 0.85 });
    const grp = new T.Group();
    box(2.3, 0.62, 0.07, m, 0, 0, 0, grp);
    [-1, 1].forEach(s => box(0.12, 0.7, 0.1, MAT().woodOld, s * 1.2, 0, 0, grp));
    box(2.6, 0.06, 0.16, MAT().woodOld, 0, 0.38, 0.02, grp);
    [-0.95, 0.95].forEach(s => { cyl(0.012, 0.012, 0.5, MAT().iron, s, 0.62, 0, grp, 6); });
    return grp;
  };

  P.nameplate = function (lines) {
    const w = 512, h = 288, c = RM.mkc(w, h), x = c.getContext('2d'), r = RM.rng(17);
    const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#e3c36c'); g.addColorStop(0.5, '#b8923a'); g.addColorStop(1, '#8e6c22'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(70,45,10,.8)'; x.lineWidth = 6; x.strokeRect(14, 14, w - 28, h - 28); x.lineWidth = 2; x.strokeRect(26, 26, w - 52, h - 52);
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#2d1f08';
    x.font = '700 64px ' + RM.F.title; x.fillText(lines[0], w / 2, 100, w - 80);
    x.font = '34px ' + RM.F.title; x.fillText(lines[1] || '', w / 2, 168, w - 70);
    x.font = '28px ' + RM.F.title; x.fillText(lines[2] || '', w / 2, 220, w - 70);
    for (let i = 0; i < 900; i++) { x.fillStyle = 'rgba(255,255,255,' + r() * 0.12 + ')'; x.fillRect(r() * w, r() * h, 2, 1); }
    const grp = new T.Group();
    box(0.62, 0.36, 0.03, MAT().woodDark, 0, 0, 0, grp);
    const pm = new T.Mesh(new T.PlaneGeometry(0.54, 0.3), std({ map: RM.tex(c), metalness: 0.6, roughness: 0.4, envMapIntensity: 0.9 }));
    pm.position.z = 0.017; pm.receiveShadow = true; grp.add(pm);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(s => cyl(0.012, 0.012, 0.01, MAT().iron, s[0] * 0.28, s[1] * 0.15, 0.02, grp, 8).rotation.x = Math.PI / 2);
    return grp;
  };

  P.sconce = function () {
    const M = MAT(), g = new T.Group();
    box(0.08, 0.2, 0.03, M.iron, 0, 0, 0, g);
    const arm = cyl(0.01, 0.01, 0.3, M.iron, 0, 0.12, 0.14, g, 8); arm.rotation.x = Math.PI / 2;
    const bulbMat = new T.MeshBasicMaterial({ color: 0xffe7b0 });
    const bulb = sph(0.045, bulbMat, 0, 0.12, 0.3, g, false);
    const cage = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 0.13, 8, 3, true), new T.MeshStandardMaterial({ color: 0x111111, wireframe: true }));
    cage.position.set(0, 0.12, 0.3); g.add(cage);
    const gsp = glowSprite(0xffd9a0, 0.8, 0.8); gsp.position.set(0, 0.12, 0.3); g.add(gsp);
    g.userData.bulb = bulbMat; g.userData.glow = gsp;
    return g;
  };

  P.pendant = function (len) {
    const M = MAT(), g = new T.Group();
    const cord = cyl(0.008, 0.008, len, M.black, 0, -len / 2, 0, g, 6, false);
    cyl(0.03, 0.03, 0.09, M.iron, 0, -len - 0.04, 0, g, 12);
    const bm = new T.MeshBasicMaterial({ color: 0xffe2a8 });
    const bulb = sph(0.075, bm, 0, -len - 0.14, 0, g, false);
    bulb.scale.set(1, 1.2, 1);
    const fil = new T.Mesh(new T.TorusGeometry(0.02, 0.003, 6, 12), new T.MeshBasicMaterial({ color: 0xffffff })); fil.position.set(0, -len - 0.14, 0); g.add(fil);
    const gs = glowSprite(0xffcf8a, 1.5, 0.75); gs.position.set(0, -len - 0.14, 0); g.add(gs);
    g.userData = { bulbMat: bm, glow: gs, bulbY: -len - 0.14 };
    return g;
  };

  /* ---------------- ACHIEVEMENTS ---------------- */
  P.medal = function (kind, ribbon) {
    const M = MAT(), g = new T.Group(), mat = M[kind] || M.gold;
    const rc = ribbon || [0xe8731f, 0xffffff, 0x138808];
    // ribbon: two angled strips
    [-1, 1].forEach((s, i) => {
      const r = box(0.04, 0.26, 0.008, std({ color: rc[i % rc.length], roughness: 0.9 }), s * 0.035, -0.12, 0, g); r.rotation.z = -s * 0.2;
    });
    const mid = box(0.012, 0.24, 0.008, std({ color: rc[1], roughness: 0.9 }), 0, -0.12, 0.002, g);
    const disc = cyl(0.1, 0.1, 0.014, mat, 0, -0.3, 0.02, g, 40); disc.rotation.x = Math.PI / 2;
    const ring = new T.Mesh(new T.TorusGeometry(0.082, 0.007, 8, 40), mat); ring.position.set(0, -0.3, 0.03); ring.castShadow = true; g.add(ring);
    const star = cyl(0.04, 0.04, 0.008, mat, 0, -0.3, 0.032, g, 5); star.rotation.x = Math.PI / 2;
    const eye = cyl(0.012, 0.012, 0.016, mat, 0, -0.18, 0.02, g, 12); eye.rotation.x = Math.PI / 2;
    return g;
  };

  P.medalRack = function () {
    const M = MAT(), g = new T.Group();
    box(2.5, 0.16, 0.05, M.woodDark, 0, 0, 0.025, g);
    box(2.56, 0.03, 0.08, M.woodMid, 0, 0.095, 0.04, g);
    const kinds = ['gold', 'silver', 'bronze', 'gold', 'silver', 'gold', 'bronze', 'silver'];
    const ribs = [[0xe8731f, 0xffffff, 0x138808], [0x1b3a8a, 0xffffff, 0x1b3a8a], [0xb8362f, 0xf0d77a, 0xb8362f], [0x138808, 0xffffff, 0x138808]];
    kinds.forEach((k, i) => {
      const x = -1.05 + i * 0.3;
      cyl(0.012, 0.012, 0.05, M.brass, x, -0.02, 0.07, g, 8).rotation.x = Math.PI / 2;
      const m = P.medal(k, ribs[i % ribs.length]); m.position.set(x, -0.04, 0.08); m.userData.phase = i; g.add(m);
      RM.anim.push((t) => { m.rotation.z = Math.sin(t * 0.8 + i) * 0.012; });
    });
    return g;
  };

  P.frame = function (w, h, tex, opts) {
    opts = opts || {};
    const M = MAT(), g = new T.Group(), fw = opts.border || 0.055, fm = opts.mat || M.woodDark;
    box(w + fw * 2, fw, 0.05, fm, 0, h / 2 + fw / 2, 0.025, g); box(w + fw * 2, fw, 0.05, fm, 0, -h / 2 - fw / 2, 0.025, g);
    box(fw, h, 0.05, fm, -w / 2 - fw / 2, 0, 0.025, g); box(fw, h, 0.05, fm, w / 2 + fw / 2, 0, 0.025, g);
    const back = box(w, h, 0.01, M.white, 0, 0, 0.012, g);
    const mp = opts.matte === false ? 0 : 0.07;
    const pic = new T.Mesh(new T.PlaneGeometry(w - mp * 2, h - mp * 2), std({ map: tex, roughness: 0.55 }));
    pic.position.z = 0.022; pic.receiveShadow = true; g.add(pic);
    const gl = new T.Mesh(new T.PlaneGeometry(w, h), M.glass); gl.position.z = 0.04; g.add(gl);
    if (opts.nail !== false) { cyl(0.008, 0.008, 0.04, M.iron, 0, h / 2 + 0.07, 0.01, g, 6).rotation.x = Math.PI / 2; }
    return g;
  };

  P.trophy = function (h, mat) {
    const M = MAT(), g = new T.Group(); mat = mat || M.gold;
    const pts = [[0, 0], [0.06, 0], [0.065, 0.015], [0.02, 0.05], [0.015, 0.12], [0.04, 0.14], [0.07, 0.2], [0.09, 0.3], [0.08, 0.34], [0.07, 0.34], [0.065, 0.3], [0.03, 0.2], [0, 0.18]].map(p => new T.Vector2(p[0], p[1]));
    const cup = new T.Mesh(new T.LatheGeometry(pts, 28), mat); cup.castShadow = cup.receiveShadow = true; g.add(cup);
    [-1, 1].forEach(s => { const hnd = new T.Mesh(new T.TorusGeometry(0.06, 0.008, 8, 16, Math.PI), mat); hnd.position.set(s * 0.085, 0.27, 0); hnd.rotation.z = s > 0 ? -Math.PI / 2 : Math.PI / 2; hnd.castShadow = true; g.add(hnd); });
    box(0.17, 0.04, 0.17, M.woodDark, 0, -0.02, 0, g); box(0.12, 0.03, 0.12, M.woodMid, 0, 0.015, 0, g).position.y = 0.015;
    cup.position.y = 0.03; g.scale.setScalar(h / 0.4);
    return g;
  };

  P.plaque = function (title, sub) {
    const w = 400, h = 480, c = RM.mkc(w, h), x = c.getContext('2d');
    x.fillStyle = '#d9b86a'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#4a2f18'; x.fillRect(16, 16, w - 32, h - 32); x.fillStyle = '#e6c878'; x.textAlign = 'center';
    x.font = '700 46px ' + RM.F.title; x.fillText('★', w / 2, 100); x.font = '700 34px ' + RM.F.title; RM.wrapText(x, title.toUpperCase(), w / 2, 190, w - 80, 40);
    x.font = '24px ' + RM.F.type; RM.wrapText(x, sub, w / 2, 360, w - 80, 30);
    const g = new T.Group(); box(0.32, 0.38, 0.03, MAT().woodDark, 0, 0.19, 0, g);
    const pm = new T.Mesh(new T.PlaneGeometry(0.28, 0.34), std({ map: RM.tex(c), metalness: 0.4, roughness: 0.5 })); pm.position.set(0, 0.19, 0.016); g.add(pm);
    const st = box(0.06, 0.2, 0.03, MAT().woodDark, 0, 0.1, -0.05, g); st.rotation.x = 0.4; g.rotation.x = -0.12;
    return g;
  };

  const spineCache = [];
  function spineMats() {
    if (spineCache.length) return spineCache;
    const cols = ['#7a2e2e', '#2e4a7a', '#2e6a4a', '#6a5a2e', '#4a2e6a', '#8a5a2a', '#2a5a6a', '#6a2a4a', '#3a3a44', '#a0452e'];
    const titles = ['Circuits', 'Machines', 'Signals', 'Control', 'Power', 'Maths', 'C++', 'Physics', 'Python', 'MATLAB', 'Electro-magnetics', 'Analog', 'Digital', 'Embedded'];
    cols.forEach((c, i) => spineCache.push(std({ map: RM.bookSpine(c, titles[(i * 3) % titles.length], i + 1), roughness: 0.8 })));
    return spineCache;
  }
  P.book = function (w, h, d, idx) {
    const M = MAT(), sp = spineMats()[idx % 10], cov = [0x7a2e2e, 0x2e4a7a, 0x2e6a4a, 0x6a5a2e, 0x4a2e6a, 0x8a5a2a, 0x2a5a6a, 0x6a2a4a, 0x3a3a44, 0xa0452e][idx % 10];
    const cm = std({ color: cov, roughness: 0.8 });
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), [cm, cm, M.paper, M.paper, sp, M.paper]);
    m.castShadow = m.receiveShadow = true; return m;
  };
  P.bookRow = function (n, seed, maxH) {
    const r = RM.rng(seed), g = new T.Group(); let x = 0;
    for (let i = 0; i < n; i++) {
      const w = 0.035 + r() * 0.035, h = (maxH || 0.28) * (0.75 + r() * 0.25), d = 0.2 + r() * 0.05;
      const b = P.book(w, h, d, (r() * 10) | 0); b.position.set(x + w / 2, h / 2, 0); b.rotation.z = (r() > 0.92) ? 0.2 : 0; g.add(b); x += w + 0.002;
      if (r() > 0.9) x += 0.12;
    }
    g.userData.width = x; return g;
  };

  P.cabinet = function (w, h, d) {
    const M = MAT(), g = new T.Group();
    box(w, h, d, M.woodMid, 0, h / 2, d / 2, g);
    box(w + 0.04, 0.04, d + 0.04, M.woodDark, 0, h + 0.02, d / 2, g);
    [-1, 1].forEach(s => {
      box(w / 2 - 0.04, h - 0.14, 0.02, M.woodDark, s * (w / 4), h / 2, d + 0.005, g);
      box(w / 2 - 0.1, h - 0.2, 0.012, M.woodMid, s * (w / 4), h / 2, d + 0.02, g);
      sph(0.022, M.brass, s * 0.05, h / 2, d + 0.04, g);
    });
    return g;
  };

  P.shelf = function (w, d) {
    const M = MAT(), g = new T.Group();
    box(w, 0.04, d, M.woodMid, 0, 0, d / 2, g);
    [-1, 1].forEach(s => { box(0.03, 0.2, 0.03, M.iron, s * (w / 2 - 0.2), -0.1, 0.02, g); const b = box(0.03, 0.03, d - 0.04, M.iron, s * (w / 2 - 0.2), -0.03, d / 2, g); });
    return g;
  };

  P.plant = function (s) {
    const M = MAT(), g = new T.Group(), pot = cyl(0.07 * s, 0.05 * s, 0.1 * s, std({ color: 0x9a5a3a, roughness: 0.9 }), 0, 0.05 * s, 0, g, 14);
    const lm = std({ color: 0x3f7a35, roughness: 0.7, side: T.DoubleSide });
    for (let i = 0; i < 9; i++) {
      const l = new T.Mesh(new T.SphereGeometry(0.06 * s, 10, 6), lm); l.scale.set(0.4, 1.4, 0.15);
      const a = i / 9 * TAU; l.position.set(Math.cos(a) * 0.05 * s, 0.2 * s, Math.sin(a) * 0.05 * s); l.rotation.set(Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7); l.castShadow = true; g.add(l);
    }
    return g;
  };

  /* ---------------- BED ---------------- */
  P.bed = function () {
    const M = MAT(), g = new T.Group(), r = RM.rng(77);
    const ticking = std({ color: 0xaeb8c4, roughness: 0.95 });
    [[-0.46, 0.04], [0.46, 0.04], [-0.46, 1.96], [0.46, 1.96]].forEach(p => box(0.07, 0.3, 0.07, M.woodMid, p[0], 0.15, p[1], g));
    [-1, 1].forEach(s => box(0.05, 0.14, 2.0, M.woodMid, s * 0.49, 0.3, 1.0, g));
    box(1.04, 0.14, 0.05, M.woodMid, 0, 0.3, 1.97, g);
    box(1.06, 0.85, 0.06, M.woodMid, 0, 0.52, 0.0, g); box(1.1, 0.05, 0.1, M.woodDark, 0, 0.97, 0, g);
    box(1.06, 0.42, 0.05, M.woodMid, 0, 0.38, 2.0, g);
    // mattress with lumps
    const mg = new T.BoxGeometry(0.93, 0.2, 1.94, 10, 2, 22), pa = mg.attributes.position;
    for (let i = 0; i < pa.count; i++) if (pa.getY(i) > 0) pa.setY(i, pa.getY(i) + Math.sin(pa.getX(i) * 8 + pa.getZ(i) * 5) * 0.012 + (r() - 0.5) * 0.008);
    mg.computeVertexNormals(); mk(mg, ticking, 0, 0.4, 1.0, g);
    // pillows
    function pillow(x, y, z, ry, rz, col) {
      const pg = new T.SphereGeometry(0.5, 28, 18), p = pg.attributes.position;
      for (let i = 0; i < p.count; i++) { const k = 1 + Math.sin(p.getX(i) * 9) * 0.05 + Math.sin(p.getZ(i) * 7) * 0.05; p.setY(i, p.getY(i) * k); }
      pg.computeVertexNormals(); const m = mk(pg, std({ color: col, roughness: 0.95 }), x, y, z, g); m.scale.set(0.62, 0.17, 0.44); m.rotation.set(0, ry, rz); return m;
    }
    pillow(-0.1, 0.57, 0.3, 0.15, 0.05, 0xd9d2c4); pillow(0.32, 0.63, 0.72, -0.5, 0.35, 0x8fa5b8);
    // messy blanket: displaced sheet draped over the sides
    const bw = 1.75, bl = 1.45, sx = 70, sz = 56, bg = new T.PlaneGeometry(bw, bl, sx, sz), bp = bg.attributes.position, top = 0.505;
    for (let i = 0; i < bp.count; i++) {
      const u = bp.getX(i), v = bp.getY(i) + bl / 2; // v 0..bl
      const wr = 0.028 * Math.sin(u * 7 + v * 5) + 0.022 * Math.sin(v * 11 - u * 3) + 0.016 * Math.sin(u * 17 + v * 13) + 0.012 * Math.sin(v * 25 + u * 9);
      const fold = 0.1 * Math.exp(-Math.pow((v - 0.22) / 0.14, 2)) * (0.6 + 0.4 * Math.sin(u * 5));
      const twist = 0.09 * Math.exp(-Math.pow((u - 0.2) / 0.22, 2) - Math.pow((v - 0.95) / 0.2, 2));
      const au = Math.abs(u), hw = 0.47;
      let x = u, y = top + (wr + fold + twist) * (au < hw ? 1 : 0.5);
      if (au > hw) { const d = au - hw; x = Math.sign(u) * (hw + Math.min(d, 0.6) * 0.07 + 0.015 * Math.sin(v * 9)); y = top - d * 1.0 + wr * 0.5; if (y < 0.12) y = 0.12; }
      bp.setXYZ(i, x, y, v);
    }
    bg.computeVertexNormals();
    const pl = RM.plaid('#3b5a7a', '#c9a45a', 3);
    const bm = mk(bg, std({ map: pl, side: T.DoubleSide, roughness: 0.95, bumpMap: pl, bumpScale: 1.2 }), 0.03, 0, 0.62, g); bm.rotation.y = -0.07;
    // hoodie lump, book, headphones
    const hg = new T.SphereGeometry(0.2, 20, 14), hp = hg.attributes.position; for (let i = 0; i < hp.count; i++) { const k = 1 + (r() - 0.5) * 0.35; hp.setXYZ(i, hp.getX(i) * k, hp.getY(i) * k, hp.getZ(i) * k); } hg.computeVertexNormals();
    const hood = mk(hg, std({ color: 0x2a2f3a, roughness: 0.95 }), -0.15, 0.6, 1.72, g); hood.scale.set(1.1, 0.45, 0.8); hood.rotation.y = 0.5;
    const ob = P.book(0.2, 0.03, 0.28, 3); ob.position.set(0.25, 0.64, 1.25); ob.rotation.set(0, 0.7, 0.08); g.add(ob);
    const hpn = new T.Mesh(new T.TorusGeometry(0.08, 0.012, 8, 20, Math.PI), M.black); hpn.position.set(-0.28, 0.66, 1.05); hpn.rotation.set(Math.PI / 2, 0.2, 0); g.add(hpn);
    [-1, 1].forEach(s => cyl(0.04, 0.04, 0.03, M.black, -0.28 + s * 0.08, 0.64, 1.05, g, 14).rotation.z = Math.PI / 2);
    g.userData.length = 2.0; return g;
  };

  /* ---------------- DESK / LAPTOP ---------------- */
  P.laptop = function () {
    const M = MAT(), g = new T.Group();
    const alu = std({ color: 0xb9bdc4, metalness: 0.85, roughness: 0.35 });
    box(0.34, 0.014, 0.23, alu, 0, 0.007, 0, g);
    const kb = new T.Mesh(new T.PlaneGeometry(0.31, 0.12), new T.MeshStandardMaterial({ map: RM.keyboard(), roughness: 0.6 })); kb.rotation.x = -Math.PI / 2; kb.position.set(0, 0.0145, -0.02); g.add(kb);
    box(0.1, 0.0015, 0.06, std({ color: 0x9a9ea6, metalness: 0.8, roughness: 0.4 }), 0, 0.015, 0.075, g);
    const lid = new T.Group(); lid.position.set(0, 0.014, -0.115); lid.rotation.x = -0.3; g.add(lid);
    box(0.34, 0.225, 0.009, alu, 0, 0.1125, 0, lid);
    // live screen
    const sc = RM.mkc(640, 400), sx = sc.getContext('2d'), st = new T.CanvasTexture(sc); st.encoding = T.sRGBEncoding; st.anisotropy = 4;
    const sm = new T.Mesh(new T.PlaneGeometry(0.315, 0.197), new T.MeshBasicMaterial({ map: st, toneMapped: false }));
    sm.position.set(0, 0.113, 0.0052); lid.add(sm);
    const lg = new T.PointLight(0x8fc0ff, 0.55, 2.6, 2); lg.position.set(0, 0.2, 0.35); g.add(lg);
    g.userData = { ctx: sx, tex: st, light: lg };
    return g;
  };

  P.drawScreen = function (x, t) {
    const w = 640, h = 400;
    x.fillStyle = '#0d1117'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#161b22'; x.fillRect(0, 0, w, 26); x.fillStyle = '#ff5f56'; x.fillRect(10, 9, 9, 9); x.fillStyle = '#ffbd2e'; x.fillRect(26, 9, 9, 9); x.fillStyle = '#27c93f'; x.fillRect(42, 9, 9, 9);
    x.fillStyle = '#8b949e'; x.font = '13px monospace'; x.fillText('research_notes — PowerGrid_Sim.ipynb', 70, 18);
    x.fillStyle = '#010409'; x.fillRect(0, 26, 330, h - 26);
    const code = ['import numpy as np', 'import matplotlib.pyplot as plt', '', '# 3-phase load-flow study', 'f, Vm = 50, 230*np.sqrt(2)', 't = np.linspace(0, 0.06, 2000)', 'va = Vm*np.sin(2*np.pi*f*t)', 'vb = Vm*np.sin(2*np.pi*f*t - 2.094)', 'vc = Vm*np.sin(2*np.pi*f*t + 2.094)', '', 'def thd(v):', '    F = np.abs(np.fft.rfft(v))', '    return np.sqrt(sum(F[2:]**2))/F[1]', '', 'print("THD =", thd(va + noise))', '# TODO: add harmonic filter', 'sim.run(steps=10_000)'];
    x.font = '13px monospace';
    const scroll = Math.floor(t * 1.4) % code.length;
    for (let i = 0; i < 17; i++) {
      const line = code[(i + scroll) % code.length];
      x.fillStyle = '#4a5260'; x.fillText(String(i + 1 + scroll).padStart(2, ' '), 8, 48 + i * 19);
      x.fillStyle = /^\s*#/.test(line) ? '#6e7f8f' : (/^(import|def|print)/.test(line) ? '#ff7b72' : '#a5d6ff');
      x.fillText(line, 34, 48 + i * 19);
    }
    if (Math.floor(t * 2) % 2) { x.fillStyle = '#58a6ff'; x.fillRect(34 + 8 * ((Math.floor(t * 3)) % 20), 38 + 16 * 19, 8, 14); }
    // plot
    x.fillStyle = '#0d1117'; x.fillRect(336, 32, 298, 190);
    x.strokeStyle = 'rgba(110,200,255,.12)'; x.lineWidth = 1; for (let i = 0; i < 10; i++) { x.beginPath(); x.moveTo(336 + i * 33, 32); x.lineTo(336 + i * 33, 222); x.stroke(); }
    for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(336, 32 + i * 38); x.lineTo(634, 32 + i * 38); x.stroke(); }
    [['#ff6b6b', 0], ['#4dff9a', 2.094], ['#58a6ff', -2.094]].forEach((p, k) => {
      x.strokeStyle = p[0]; x.lineWidth = 2; x.beginPath();
      for (let i = 0; i <= 290; i += 3) { const y = 127 + Math.sin((i + t * 90) * 0.045 - p[1]) * 70 + Math.sin((i + t * 40) * 0.4) * 3; i ? x.lineTo(340 + i, y) : x.moveTo(340 + i, y); }
      x.stroke();
    });
    x.fillStyle = '#c9d1d9'; x.font = '11px monospace'; x.fillText('Va  Vb  Vc   [V]', 342, 46);
    // FFT bars
    x.fillStyle = '#0d1117'; x.fillRect(336, 228, 298, 120);
    for (let i = 0; i < 40; i++) { const v = i === 1 ? 100 : (i === 5 ? 28 : (i === 7 ? 20 : 5 + 4 * Math.abs(Math.sin(i * 3.1 + t * 3)))) * (1 + 0.05 * Math.sin(t * 5 + i)); x.fillStyle = 'hsl(' + (190 + i * 3) + ',80%,60%)'; x.fillRect(342 + i * 7.2, 344 - v, 5, v); }
    x.fillStyle = '#c9d1d9'; x.fillText('Harmonic spectrum (FFT)', 342, 242);
    // status
    const prog = (t * 0.07) % 1;
    x.fillStyle = '#161b22'; x.fillRect(0, h - 40, w, 40); x.fillStyle = '#21262d'; x.fillRect(12, h - 24, 400, 10); x.fillStyle = '#3fb950'; x.fillRect(12, h - 24, 400 * prog, 10);
    x.fillStyle = '#8b949e'; x.font = '12px monospace'; x.fillText('Simulating...  ' + Math.floor(prog * 100) + '%    THD = ' + (3.2 + Math.sin(t) * 0.2).toFixed(2) + ' %', 12, h - 30);
    x.fillStyle = '#3fb950'; x.fillText('● running', w - 80, h - 16);
  };

  P.desk = function () {
    const M = MAT(), g = new T.Group();
    box(1.8, 0.05, 0.85, M.woodLight, 0, 0.76, 0, g);
    [[-0.85, -0.38], [0.85, -0.38], [-0.85, 0.38], [0.85, 0.38]].forEach(p => box(0.06, 0.75, 0.06, M.woodDark, p[0], 0.375, p[1], g));
    box(1.7, 0.3, 0.02, M.woodDark, 0, 0.58, -0.4, g);
    box(0.5, 0.35, 0.7, M.woodMid, 0.55, 0.55, 0, g);
    [0.45, 0.62].forEach(y => { box(0.44, 0.14, 0.01, M.woodDark, 0.55, y - 0.04, 0.355, g); box(0.1, 0.015, 0.02, M.brass, 0.55, y - 0.02, 0.37, g); });
    // laptop
    const lp = P.laptop(); lp.position.set(-0.15, 0.785, 0.05); lp.rotation.y = 0.05; g.add(lp); g.userData.laptop = lp;
    // books
    const b1 = new T.Group(); [[0.28, 0.04, 0.2, 1], [0.26, 0.05, 0.19, 4], [0.24, 0.035, 0.18, 7], [0.22, 0.04, 0.17, 2]].forEach((b, i) => { const bk = P.book(b[0], b[1], b[2], b[3]); bk.rotation.x = Math.PI / 2; bk.rotation.y = 0; }); // placeholder
    let by = 0.785; [[0.3, 0.045, 0.22, 1, 0.1], [0.28, 0.05, 0.2, 4, -0.15], [0.26, 0.04, 0.19, 7, 0.2], [0.24, 0.035, 0.17, 2, -0.05]].forEach(b => {
      const bk = new T.Mesh(new T.BoxGeometry(b[0], b[1], b[2]), [std({ color: [0x7a2e2e, 0x2e4a7a, 0x2e6a4a, 0x6a5a2e][b[3] % 4], roughness: 0.8 }), std({ color: 0x333333 }), M.paper, M.paper, M.paper, M.paper]);
      bk.geometry = new T.BoxGeometry(b[0], b[1], b[2]); bk.material = [M.paper, std({ color: [0x7a2e2e, 0x2e4a7a, 0x2e6a4a, 0x6a5a2e][b[3] % 4], roughness: 0.8 }), std({ color: [0x7a2e2e, 0x2e4a7a, 0x2e6a4a, 0x6a5a2e][b[3] % 4], roughness: 0.8 }), M.paper, spineMats()[b[3] % 10], M.paper];
      bk.position.set(-0.72, by + b[1] / 2, -0.1); bk.rotation.y = b[4]; bk.castShadow = bk.receiveShadow = true; g.add(bk); by += b[1];
    });
    // open notebook with sketch
    const nb = RM.mkc(512, 340), nx = nb.getContext('2d'); nx.fillStyle = '#f2ecd8'; nx.fillRect(0, 0, 512, 340); nx.fillStyle = 'rgba(0,0,0,.12)'; nx.fillRect(254, 0, 4, 340);
    nx.strokeStyle = 'rgba(80,110,160,.35)'; for (let i = 0; i < 14; i++) { nx.beginPath(); nx.moveTo(10, 30 + i * 22); nx.lineTo(250, 30 + i * 22); nx.moveTo(262, 30 + i * 22); nx.lineTo(502, 30 + i * 22); nx.stroke(); }
    nx.strokeStyle = '#223a8a'; nx.lineWidth = 2.5; nx.font = '30px ' + RM.F.hand; nx.fillStyle = '#223a8a'; nx.fillText('V = I R', 30, 60); nx.fillText('Z = R + jX', 30, 100); nx.fillText('3φ  Δ - Y', 280, 60);
    nx.beginPath(); nx.moveTo(290, 200); nx.lineTo(330, 200); for (let i = 0; i < 6; i++) nx.lineTo(336 + i * 9, 200 + (i % 2 ? 14 : -14)); nx.lineTo(400, 200); nx.lineTo(450, 200); nx.stroke(); nx.beginPath(); nx.arc(290, 250, 6, 0, TAU); nx.stroke();
    const notebook = new T.Mesh(new T.PlaneGeometry(0.34, 0.225), std({ map: RM.tex(nb), roughness: 0.9 })); notebook.rotation.set(-Math.PI / 2, 0, 0.18); notebook.position.set(0.28, 0.787, 0.18); notebook.receiveShadow = true; g.add(notebook);
    box(0.36, 0.008, 0.24, M.paper, 0.285, 0.783, 0.19, g).rotation.y = 0.18;
    cyl(0.004, 0.004, 0.15, std({ color: 0xd9b62a }), 0.42, 0.79, 0.3, g, 6).rotation.set(Math.PI / 2, 0, 0.5);
    // mug + steam
    const mug = new T.Group(); mug.position.set(0.12, 0.785, -0.2); g.add(mug);
    cyl(0.04, 0.036, 0.09, std({ color: 0xe7e2d6, roughness: 0.5 }), 0, 0.045, 0, mug, 20);
    cyl(0.034, 0.034, 0.004, std({ color: 0x3a1f10, roughness: 0.3 }), 0, 0.087, 0, mug, 20, false);
    const hd = new T.Mesh(new T.TorusGeometry(0.025, 0.005, 8, 14, Math.PI), std({ color: 0xe7e2d6 })); hd.position.set(0.04, 0.045, 0); hd.rotation.z = -Math.PI / 2; mug.add(hd);
    const steamTex = RM.glow([[0, 'rgba(255,255,255,.35)'], [1, 'rgba(255,255,255,0)']]);
    const steam = []; for (let i = 0; i < 6; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: steamTex, transparent: true, opacity: 0.3, depthWrite: false })); mug.add(s); steam.push(s); }
    RM.anim.push((t) => steam.forEach((s, i) => { const k = ((t * 0.25 + i / 6) % 1); s.position.set(Math.sin(t * 1.3 + i) * 0.015 * k * 3, 0.1 + k * 0.25, 0); s.scale.setScalar(0.04 + k * 0.1); s.material.opacity = 0.3 * (1 - k); }));
    // desk lamp
    const lamp = new T.Group(); lamp.position.set(0.78, 0.785, -0.28); g.add(lamp);
    cyl(0.07, 0.08, 0.02, M.iron, 0, 0.01, 0, lamp, 20);
    const a1 = cyl(0.006, 0.006, 0.32, M.iron, 0.04, 0.17, 0, lamp, 8); a1.rotation.z = -0.25;
    const a2 = cyl(0.006, 0.006, 0.3, M.iron, -0.04, 0.4, 0, lamp, 8); a2.rotation.z = 0.5;
    const shade = new T.Mesh(new T.ConeGeometry(0.08, 0.11, 20, 1, true), std({ color: 0x2f5a46, side: T.DoubleSide, roughness: 0.6, metalness: 0.3 })); shade.position.set(-0.13, 0.5, 0); shade.rotation.z = 0.5; shade.castShadow = true; lamp.add(shade);
    const lb = sph(0.025, new T.MeshBasicMaterial({ color: 0xffe2a8 }), -0.115, 0.47, 0, lamp, false); const lgs = glowSprite(0xffcf8a, 0.5, 0.6); lgs.position.copy(lb.position); lamp.add(lgs);
    g.userData.lampGlow = lgs; g.userData.lampBulb = lb;
    // breadboard + LEDs
    const bb = new T.Group(); bb.position.set(-0.55, 0.787, 0.26); bb.rotation.y = 0.15; g.add(bb);
    box(0.22, 0.012, 0.075, std({ color: 0xe9e6dc, roughness: 0.6 }), 0, 0.006, 0, bb);
    const leds = [];
    [0xff3030, 0x30ff60, 0xffc030, 0x3080ff].forEach((c, i) => {
      const lm = new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1, roughness: 0.3 }); cyl(0.006, 0.006, 0.014, lm, -0.075 + i * 0.05, 0.019, -0.018, bb, 10); leds.push(lm);
      RM.anim.push((t) => { lm.emissiveIntensity = 0.3 + 1.2 * Math.max(0, Math.sin(t * (1.5 + i * 0.9) + i)); });
    });
    [0xd32f2f, 0x1976d2, 0xfbc02d, 0x2e7d32].forEach((c, i) => {
      const cur = new T.CatmullRomCurve3([new T.Vector3(-0.09 + i * 0.05, 0.013, 0.01), new T.Vector3(-0.09 + i * 0.05, 0.035, 0.03), new T.Vector3(-0.06 + i * 0.05, 0.035, 0.03), new T.Vector3(-0.06 + i * 0.05, 0.013, 0.012)]);
      mk(new T.TubeGeometry(cur, 12, 0.002, 5), std({ color: c, roughness: 0.5 }), 0, 0, 0, bb, false);
    });
    // multimeter
    const mm = new T.Group(); mm.position.set(-0.25, 0.787, -0.28); mm.rotation.y = -0.3; g.add(mm);
    box(0.09, 0.03, 0.17, std({ color: 0xf3c314, roughness: 0.6 }), 0, 0.015, 0, mm);
    const dp = new T.Mesh(new T.PlaneGeometry(0.06, 0.04), new T.MeshBasicMaterial({ color: 0x9fb89a })); dp.rotation.x = -Math.PI / 2; dp.position.set(0, 0.0305, -0.045); mm.add(dp);
    cyl(0.025, 0.025, 0.006, M.black, 0, 0.033, 0.03, mm, 20);
    // pencil cup + pens
    cyl(0.035, 0.035, 0.09, std({ color: 0x555a66, metalness: 0.5, roughness: 0.5 }), 0.7, 0.83, 0.2, g, 16);
    for (let i = 0; i < 5; i++) { const p = cyl(0.004, 0.004, 0.14, std({ color: [0xd32f2f, 0x1976d2, 0xfbc02d, 0x2e7d32, 0x222222][i] }), 0.7, 0.9, 0.2, g, 6); p.rotation.set((i - 2) * 0.12, 0, (i - 2) * 0.1); p.position.x += (i - 2) * 0.008; }
    // crumpled paper balls
    for (let i = 0; i < 3; i++) { const pg = new T.IcosahedronGeometry(0.03, 1), pp = pg.attributes.position; for (let k = 0; k < pp.count; k++) { const s = 1 + (Math.sin(k * 12.9898) * 43758 % 1) * 0.2; pp.setXYZ(k, pp.getX(k) * s, pp.getY(k) * s, pp.getZ(k) * s); } pg.computeVertexNormals(); mk(pg, M.paper, 0.05 + i * 0.12, 0.8, 0.4 - i * 0.05, g); }
    return g;
  };

  P.chair = function () {
    const M = MAT(), g = new T.Group();
    box(0.44, 0.04, 0.44, M.woodMid, 0, 0.46, 0, g);
    [[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]].forEach(p => box(0.04, 0.45, 0.04, M.woodDark, p[0], 0.225, p[1], g));
    [-0.19, 0.19].forEach(x => box(0.04, 0.5, 0.04, M.woodDark, x, 0.73, -0.19, g));
    [0.62, 0.74, 0.86].forEach(y => box(0.38, 0.07, 0.025, M.woodMid, 0, y, -0.19, g));
    const bp = new T.Group(); bp.position.set(0, 0.7, -0.27); bp.rotation.x = -0.12; g.add(bp);
    const bm = std({ color: 0x3a4a6a, roughness: 0.85 });
    box(0.32, 0.42, 0.14, bm, 0, 0, 0, bp); box(0.26, 0.2, 0.05, std({ color: 0x2c3850, roughness: 0.85 }), 0, -0.07, 0.09, bp);
    box(0.02, 0.1, 0.02, M.silver, 0, 0.05, 0.1, bp);
    return g;
  };

  P.bookcase = function (w, h, d) {
    const M = MAT(), g = new T.Group(), rows = 5, r = RM.rng(31);
    [-1, 1].forEach(s => box(0.04, h, d, M.woodDark, s * (w / 2 - 0.02), h / 2, d / 2, g));
    box(w, h, 0.02, M.woodOld, 0, h / 2, 0.01, g); box(w + 0.04, 0.04, d + 0.02, M.woodDark, 0, h + 0.02, d / 2, g);
    for (let i = 0; i <= rows; i++) box(w - 0.04, 0.03, d - 0.02, M.woodMid, 0, 0.1 + i * ((h - 0.14) / rows), d / 2, g);
    for (let i = 0; i < rows; i++) {
      const y = 0.115 + i * ((h - 0.14) / rows), row = P.bookRow(Math.floor(w / 0.06), 100 + i, (h - 0.14) / rows - 0.06);
      row.position.set(-w / 2 + 0.05, y, d * 0.55); if (row.userData.width > w - 0.1) row.scale.x = (w - 0.1) / row.userData.width; g.add(row);
      if (i === 1) { const bx = box(0.2, 0.16, 0.2, std({ color: 0x8a6a4a, roughness: 0.9 }), w / 2 - 0.2, y + 0.08, d * 0.55, g); }
    }
    return g;
  };

  P.whiteboard = function () {
    const g = new T.Group(), M = MAT();
    box(1.5, 1.0, 0.04, std({ color: 0xaaaaaa, metalness: 0.7, roughness: 0.4 }), 0, 0, 0.02, g);
    const p = new T.Mesh(new T.PlaneGeometry(1.42, 0.94), std({ map: RM.whiteboard(), color: 0xb4b4b4, roughness: 0.3, envMapIntensity: 0.5 })); p.position.z = 0.042; g.add(p);
    box(1.2, 0.03, 0.06, std({ color: 0xaaaaaa, metalness: 0.7, roughness: 0.4 }), 0, -0.53, 0.06, g);
    [0xc43a2f, 0x1d3f8f, 0x1a7a3a].forEach((c, i) => cyl(0.012, 0.012, 0.12, std({ color: c }), -0.3 + i * 0.1, -0.505, 0.075, g, 10).rotation.z = Math.PI / 2);
    return g;
  };

  P.almirah = function () {
    const M = MAT(), g = new T.Group(), steel = std({ color: 0x5c7a7c, roughness: 0.55, metalness: 0.4 });
    box(0.95, 1.95, 0.5, steel, 0, 0.975, 0.25, g);
    const f = new T.Mesh(new T.PlaneGeometry(0.93, 1.9), std({ map: RM.steel(), roughness: 0.55, metalness: 0.3 })); f.position.set(0, 0.97, 0.502); g.add(f);
    [-1, 1].forEach(s => box(0.05, 0.1, 0.04, M.iron, s * 0.08 * 0, 0.1, 0.4, g).visible = false);
    return g;
  };

  P.switchboard = function () {
    const M = MAT(), g = new T.Group();
    box(0.22, 0.3, 0.03, std({ color: 0xcfc8b4, roughness: 0.5 }), 0, 0, 0.015, g);
    [-0.06, 0.06].forEach(x => { box(0.035, 0.06, 0.012, M.white, x, 0.08, 0.036, g); const sw = box(0.02, 0.035, 0.012, M.black, x, 0.085, 0.045, g); sw.rotation.x = 0.4; });
    const sk = cyl(0.045, 0.045, 0.012, M.white, 0, -0.06, 0.036, g, 24); sk.rotation.x = Math.PI / 2;
    [-0.014, 0.014].forEach(x => box(0.006, 0.016, 0.005, M.black, x, -0.06, 0.044, g));
    const led = new T.MeshStandardMaterial({ color: 0xff3a2a, emissive: 0xff3a2a, emissiveIntensity: 1 }); sph(0.008, led, 0.085, 0.1, 0.042, g, false);
    RM.anim.push((t) => { led.emissiveIntensity = 0.6 + 0.6 * Math.sin(t * 3); });
    return g;
  };

  P.clock = function () {
    const M = MAT(), g = new T.Group(), c = RM.mkc(512, 512), x = c.getContext('2d');
    x.fillStyle = '#efe7d2'; x.beginPath(); x.arc(256, 256, 250, 0, TAU); x.fill();
    x.strokeStyle = '#2b2118'; x.fillStyle = '#2b2118'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 48px ' + RM.F.title;
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU - Math.PI / 2; x.lineWidth = i % 3 ? 4 : 8; x.beginPath(); x.moveTo(256 + Math.cos(a) * 218, 256 + Math.sin(a) * 218); x.lineTo(256 + Math.cos(a) * 240, 256 + Math.sin(a) * 240); x.stroke(); x.fillText(String(i === 0 ? 12 : i), 256 + Math.cos(a) * 180, 258 + Math.sin(a) * 180); }
    const face = new T.Mesh(new T.CircleGeometry(0.2, 40), std({ map: RM.tex(c), roughness: 0.6 })); face.position.z = 0.04; face.receiveShadow = true; g.add(face);
    const rim = new T.Mesh(new T.TorusGeometry(0.205, 0.016, 10, 40), M.woodDark); rim.position.z = 0.035; rim.castShadow = true; g.add(rim);
    cyl(0.2, 0.2, 0.04, M.woodDark, 0, 0, 0.02, g, 40).rotation.x = Math.PI / 2;
    function hand(len, wd, col) { const p = new T.Group(); const b = box(wd, len, 0.004, std({ color: col, roughness: 0.5 }), 0, len / 2 - 0.02, 0, p, false); p.position.z = 0.046; g.add(p); return p; }
    const hh = hand(0.11, 0.012, 0x1a1a1a), mh = hand(0.16, 0.008, 0x1a1a1a), sh = hand(0.17, 0.003, 0xb8362f); sh.position.z = 0.05;
    sph(0.012, M.iron, 0, 0, 0.052, g, false);
    RM.anim.push((t) => { const n = new Date(), s = n.getSeconds() + n.getMilliseconds() / 1000, m = n.getMinutes() + s / 60, h = (n.getHours() % 12) + m / 60; sh.rotation.z = -s / 60 * TAU; mh.rotation.z = -m / 60 * TAU; hh.rotation.z = -h / 12 * TAU; });
    return g;
  };

  P.fan = function () {
    const M = MAT(), g = new T.Group(), spin = new T.Group(); spin.position.y = -0.3; g.add(spin);
    cyl(0.02, 0.02, 0.3, M.iron, 0, -0.15, 0, g, 8);
    cyl(0.1, 0.12, 0.08, M.iron, 0, 0, 0, spin, 24);
    for (let i = 0; i < 3; i++) {
      const arm = new T.Group(); arm.rotation.y = i * TAU / 3; spin.add(arm);
      box(0.14, 0.012, 0.04, M.iron, 0.16, 0, 0, arm); const bl = box(0.62, 0.012, 0.12, std({ color: 0xcdbf98, roughness: 0.7 }), 0.58, 0.0, 0, arm); bl.rotation.x = 0.12;
    }
    sph(0.07, std({ color: 0xcdbf98, roughness: 0.5 }), 0, -0.06, 0, spin);
    RM.anim.push((t, dt) => { spin.rotation.y += dt * 4.0; });
    return g;
  };

  /* ---------------- CABLES / LIGHTS ---------------- */
  P.cable = function (pts, r, color, seg) {
    const curve = new T.CatmullRomCurve3(pts), m = mk(new T.TubeGeometry(curve, seg || 60, r || 0.006, 6), std({ color: color, roughness: 0.55 }), 0, 0, 0, null, true);
    m.userData.curve = curve; return m;
  };
  P.clip = function (pos, nrm) {
    const m = box(0.03, 0.012, 0.014, MAT().white, pos.x, pos.y, pos.z, null, false);
    m.lookAt(pos.clone().add(nrm)); return m;
  };
  // draped cable between two points on a wall (sag in y), clipped to the wall at both ends
  P.swag = function (parent, a, b, sag, color, r, nrm, clips) {
    const n = 14, pts = [];
    for (let i = 0; i <= n; i++) { const k = i / n; const p = a.clone().lerp(b, k); p.y -= Math.sin(k * Math.PI) * sag; p.add(nrm.clone().multiplyScalar(0.02 + Math.sin(k * Math.PI) * 0.03)); pts.push(p); }
    const c = P.cable(pts, r || 0.006, color, 50); parent.add(c);
    if (clips) { [0, 1].forEach(k => { const p = P.clip(a.clone().lerp(b, k).add(nrm.clone().multiplyScalar(0.012)), nrm); parent.add(p); }); }
    return c;
  };

  P.fairy = function (parent, a, b, sag, n, nrm, tint) {
    const pts = [], bulbs = [];
    const mats = [0xffd27a, 0xffb27a, 0xfff0c0].map(c => new T.MeshBasicMaterial({ color: c }));
    for (let i = 0; i <= 24; i++) { const k = i / 24, p = a.clone().lerp(b, k); p.y -= Math.sin(k * Math.PI) * sag; p.add(nrm.clone().multiplyScalar(0.04)); pts.push(p); }
    const wire = P.cable(pts, 0.004, 0x151515, 60); parent.add(wire);
    const curve = wire.userData.curve;
    for (let i = 1; i < n; i++) {
      const p = curve.getPoint(i / n), m = mats[i % 3], b1 = new T.Mesh(new T.SphereGeometry(0.018, 10, 8), m); b1.position.copy(p); b1.position.y -= 0.02; parent.add(b1);
      const gs = glowSprite(tint || 0xffc878, 0.16, 0.7); gs.position.copy(b1.position); parent.add(gs); bulbs.push(gs);
    }
    RM.anim.push((t) => bulbs.forEach((s, i) => { s.material.opacity = 0.45 + 0.35 * Math.sin(t * 1.6 + i * 1.7); }));
    return wire;
  };

  P.beam = function (rectPts, dir, len, color, intensity) {
    // prism from a rectangle (4 pts, ccw) extruded along dir; alpha fades with length
    const verts = [], alpha = [], nrm = [];
    const far = rectPts.map(p => p.clone().add(dir.clone().multiplyScalar(len)));
    const faces = [];
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; faces.push([rectPts[i], rectPts[j], far[j], far[i], 1, 1, 0, 0]); }
    faces.forEach(f => {
      const idx = [0, 1, 2, 0, 2, 3], al = [f[4], f[5], f[6], f[7]];
      idx.forEach(i => { verts.push(f[i].x, f[i].y, f[i].z); alpha.push(al[i]); });
    });
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(verts, 3)); geo.setAttribute('aA', new T.Float32BufferAttribute(alpha, 1)); geo.computeVertexNormals();
    const mat = new T.ShaderMaterial({
      uniforms: { uColor: { value: new T.Color(color) }, uI: { value: intensity }, uT: { value: 0 } },
      vertexShader: 'varying vec3 vN; varying vec3 vV; varying float vA; attribute float aA; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); vA = aA; gl_Position = projectionMatrix*mv; }',
      fragmentShader: 'uniform vec3 uColor; uniform float uI; uniform float uT; varying vec3 vN; varying vec3 vV; varying float vA; void main(){ float f = abs(dot(normalize(vN), normalize(vV))); float a = pow(f, 1.4) * vA * vA * uI * (0.85 + 0.15*sin(uT*1.7)); gl_FragColor = vec4(uColor, a); }',
      transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide
    });
    const m = new T.Mesh(geo, mat); m.renderOrder = 5; m.frustumCulled = false;
    RM.anim.push((t) => { mat.uniforms.uT.value = t; });
    return m;
  };

  P.dust = function (box3, count, size, color) {
    const pos = new Float32Array(count * 3), seeds = [], r = RM.rng(5);
    for (let i = 0; i < count; i++) { pos[i * 3] = box3.min.x + r() * (box3.max.x - box3.min.x); pos[i * 3 + 1] = box3.min.y + r() * (box3.max.y - box3.min.y); pos[i * 3 + 2] = box3.min.z + r() * (box3.max.z - box3.min.z); seeds.push(r() * 100); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3));
    const pts = new T.Points(geo, new T.PointsMaterial({ map: glowTex(), size: size, color: color || 0xffe2b0, transparent: true, opacity: 0.55, blending: T.AdditiveBlending, depthWrite: false, sizeAttenuation: true }));
    pts.frustumCulled = false;
    const base = pos.slice();
    RM.anim.push((t) => { const a = geo.attributes.position.array; for (let i = 0; i < count; i++) { a[i * 3] = base[i * 3] + Math.sin(t * 0.15 + seeds[i]) * 0.25; a[i * 3 + 1] = base[i * 3 + 1] + Math.sin(t * 0.2 + seeds[i] * 1.3) * 0.15 - ((t * 0.01 * (1 + seeds[i] % 1)) % 0.4); a[i * 3 + 2] = base[i * 3 + 2] + Math.cos(t * 0.13 + seeds[i]) * 0.25; } geo.attributes.position.needsUpdate = true; });
    return pts;
  };

  P.curtain = function (w, h) {
    const g = new T.Group(), M = MAT(), geo = new T.PlaneGeometry(w, h, 14, 8), base = geo.attributes.position.array.slice();
    const mat = std({ map: RM.curtain(), side: T.DoubleSide, roughness: 0.95 });
    const m = mk(geo, mat, 0, -h / 2, 0, g);
    const pa = geo.attributes.position;
    for (let i = 0; i < pa.count; i++) pa.setZ(i, Math.sin(base[i * 3] * 22) * 0.03);
    geo.computeVertexNormals();
    RM.anim.push((t) => { for (let i = 0; i < pa.count; i++) { const y = (base[i * 3 + 1] + h / 2) / h; pa.setZ(i, Math.sin(base[i * 3] * 22) * 0.03 + Math.sin(t * 0.9 + base[i * 3] * 3) * 0.012 * (1 - y)); } pa.needsUpdate = true; });
    return g;
  };

  /* ---------------- OUTSIDE ---------------- */
  P.palm = function (seed) {
    const r = RM.rng(seed), g = new T.Group(), M = MAT();
    const lean = (r() - 0.5) * 1.2, H = 4 + r() * 1.6;
    const curve = new T.CatmullRomCurve3([new T.Vector3(0, 0, 0), new T.Vector3(lean * 0.15, H * 0.4, 0), new T.Vector3(lean * 0.5, H * 0.8, 0), new T.Vector3(lean, H, 0)]);
    const trunk = mk(new T.TubeGeometry(curve, 24, 0.13, 8), std({ color: 0x7a6040, emissive: 0x2a1c0e, roughness: 0.95 }), 0, 0, 0, g);
    const top = curve.getPoint(1), ft = RM.frond(); const fm = new T.MeshStandardMaterial({ map: ft, emissiveMap: ft, emissive: 0x2a3a18, side: T.DoubleSide, transparent: true, alphaTest: 0.35, roughness: 0.8 });
    const crown = new T.Group(); crown.position.copy(top); g.add(crown);
    for (let i = 0; i < 9; i++) {
      const fg = new T.PlaneGeometry(0.9, 2.6, 4, 10), p = fg.attributes.position;
      for (let k = 0; k < p.count; k++) { const v = (p.getY(k) + 1.3) / 2.6; p.setZ(k, -Math.pow(v, 2) * 1.2); p.setY(k, (p.getY(k) + 1.3) * (1 - 0.1 * v)); }
      fg.computeVertexNormals(); const f = new T.Mesh(fg, fm); f.castShadow = true;
      const arm = new T.Group(); arm.rotation.y = i / 9 * TAU + r() * 0.3; f.rotation.x = -0.45 - r() * 0.25; f.rotation.z = 0; const holder = new T.Group(); holder.rotation.x = -Math.PI / 2 + 0.5; holder.add(f); arm.add(holder); crown.add(arm);
    }
    for (let i = 0; i < 3; i++) sph(0.1, std({ color: 0x5a3a1a }), (r() - 0.5) * 0.2, -0.1, (r() - 0.5) * 0.2, crown);
    RM.anim.push((t) => { crown.rotation.z = Math.sin(t * 0.7 + seed) * 0.03; crown.rotation.x = Math.cos(t * 0.6 + seed) * 0.02; });
    return g;
  };

  P.bird = function () {
    const g = new T.Group(), m = new T.MeshBasicMaterial({ color: 0x1a1420, side: T.DoubleSide });
    const body = new T.Mesh(new T.ConeGeometry(0.06, 0.4, 6), m); body.rotation.z = -Math.PI / 2; g.add(body);
    const wings = [];
    [-1, 1].forEach(s => {
      const wg = new T.BufferGeometry(); wg.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, 0.2, 0, -s * 0.9, -0.2, 0, -s * 0.8], 3)); wg.setIndex([0, 1, 2]); wg.computeVertexNormals();
      const w = new T.Mesh(wg, m); g.add(w); wings.push({ w: w, s: s });
    });
    g.userData.flap = (t, ph) => wings.forEach(o => { o.w.rotation.x = o.s * Math.sin(t * 7 + ph) * 0.7; });
    return g;
  };

  P.boat = function () {
    const g = new T.Group(), m = new T.MeshBasicMaterial({ color: 0x1c1a28 });
    const hull = new T.Mesh(new T.BoxGeometry(2.4, 0.4, 0.7), m); g.add(hull);
    const s1 = new T.BufferGeometry(); s1.setAttribute('position', new T.Float32BufferAttribute([0, 0.2, 0, 0, 3.6, 0, 1.3, 0.2, 0], 3)); const sail = new T.Mesh(s1, new T.MeshBasicMaterial({ color: 0xf2d8b0, side: T.DoubleSide })); g.add(sail);
    const s2 = new T.BufferGeometry(); s2.setAttribute('position', new T.Float32BufferAttribute([-0.1, 0.2, 0, -0.1, 3.0, 0, -1.1, 0.2, 0], 3)); g.add(new T.Mesh(s2, new T.MeshBasicMaterial({ color: 0xe8b890, side: T.DoubleSide })));
    return g;
  };

  P.rock = function (s, seed) {
    const r = RM.rng(seed), geo = new T.IcosahedronGeometry(s, 2), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const px = p.getX(i), py = p.getY(i), pz = p.getZ(i), k = 0.88 + 0.2 * Math.sin(px * 3.1 / s + seed) * Math.cos(pz * 2.7 / s + seed * 2) + 0.06 * Math.sin(py * 6 / s); p.setXYZ(i, px * k, py * k * 0.65, pz * k); }
    geo.computeVertexNormals(); return mk(geo, std({ color: 0x7a736a, roughness: 0.95, envMapIntensity: 0.1 }), 0, 0, 0);
  };

  P.beachBoard = function (cfg) {
    const g = new T.Group(), M = MAT();
    const stex = RM.woodSign(cfg), sign = box(4.4, 2.5, 0.12, std({ map: stex, emissiveMap: stex, emissive: 0x3a3430, roughness: 0.85 }), 0, 0, 0, g);
    // front face only gets the painted texture; give the rest plain wood
    sign.material = [M.woodOld, M.woodOld, M.woodOld, M.woodOld, sign.material, M.woodOld];
    [-1.9, 1.9].forEach(x => { const p = cyl(0.11, 0.13, 3.8, M.woodDark, x, -1.2, -0.2, g, 10); p.rotation.z = (x > 0 ? 1 : -1) * 0.015; });
    const rope = P.cable([new T.Vector3(-1.9, 1.15, 0.1), new T.Vector3(-1.2, 0.95, 0.12), new T.Vector3(0, 1.0, 0.12), new T.Vector3(1.2, 0.95, 0.12), new T.Vector3(1.9, 1.15, 0.1)], 0.025, 0x8a7a55, 20); g.add(rope);
    return g;
  };
})();
