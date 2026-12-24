/* ============================================================
   World builder - hallway, room, furniture placement, beach outside.
   Coordinates: Y up. Hallway z>0, room z in [-10,0], beach at x<-5.
   ============================================================ */
(function () {
  'use strict';
  const T = THREE, RM = window.RM, P = RM.P, C = window.CONFIG;
  const V3 = (x, y, z) => new T.Vector3(x, y, z);
  const H = 3.4;

  function shadowy(o) { o.castShadow = true; o.receiveShadow = true; return o; }

  function holeWall(W, Hh, hole, mat) {
    const s = new T.Shape(); s.moveTo(-W / 2, 0); s.lineTo(W / 2, 0); s.lineTo(W / 2, Hh); s.lineTo(-W / 2, Hh); s.closePath();
    if (hole) { const h = new T.Path(); h.moveTo(hole.x0, hole.y0); h.lineTo(hole.x0, hole.y1); h.lineTo(hole.x1, hole.y1); h.lineTo(hole.x1, hole.y0); h.closePath(); s.holes.push(h); }
    const g = new T.ShapeGeometry(s), p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + W / 2) / W, p.getY(i) / Hh);
    return shadowy(new T.Mesh(g, mat));
  }
  function wallMat(t, bs, rough) {
    return new T.MeshStandardMaterial({ map: t.map, bumpMap: t.bump, bumpScale: (bs || 2) * 0.45, roughness: rough || 0.92, side: T.DoubleSide, envMapIntensity: 0.25 });
  }
  function plane(w, h, mat, x, y, z, rx, ry) {
    const m = shadowy(new T.Mesh(new T.PlaneGeometry(w, h), mat)); m.position.set(x, y, z); m.rotation.set(rx || 0, ry || 0, 0); return m;
  }

  // place an object on a wall.  wall: far | right | near | left ; u = coordinate along the wall
  function onWall(scene, obj, wall, u, y, off) {
    off = off || 0;
    if (wall === 'far') { obj.position.set(u, y, -10 + off); obj.rotation.y = 0; }
    else if (wall === 'right') { obj.position.set(5 - off, y, u); obj.rotation.y = -Math.PI / 2; }
    else if (wall === 'near') { obj.position.set(u, y, -0.1 - off); obj.rotation.y = Math.PI; }
    else if (wall === 'left') { obj.position.set(-5 + off, y, u); obj.rotation.y = Math.PI / 2; }
    scene.add(obj); return obj;
  }
  const NRM = { far: V3(0, 0, 1), right: V3(-1, 0, 0), near: V3(0, 0, -1), left: V3(1, 0, 0) };
  // point on wall surface in world coords
  function wp(wall, u, y) {
    if (wall === 'far') return V3(u, y, -10);
    if (wall === 'right') return V3(5, y, u);
    if (wall === 'near') return V3(u, y, -0.1);
    return V3(-5, y, u);
  }

  function makeEnv(renderer) {
    const es = new T.Scene(), c = RM.mkc(512, 256), x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#4a3c2e'); g.addColorStop(0.5, '#241c15'); g.addColorStop(1, '#0c0907');
    x.fillStyle = g; x.fillRect(0, 0, 512, 256);
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding;
    es.add(new T.Mesh(new T.SphereGeometry(20, 32, 16), new T.MeshBasicMaterial({ map: t, side: T.BackSide })));
    [[0xffb070, 6, 0, 10, 8], [0xa8c8ff, 3, -12, 3, -2], [0xffd9a0, 2, 4, 12, -8]].forEach(l => {
      const m = new T.Mesh(new T.PlaneGeometry(l[1] * 1.4, l[1]), new T.MeshBasicMaterial({ color: new T.Color(l[0]).multiplyScalar(1.3), side: T.DoubleSide }));
      m.position.set(l[2], l[3], l[4]); m.lookAt(0, 0, 0); es.add(m);
    });
    const pm = new T.PMREMGenerator(renderer), rt = pm.fromScene(es, 0.04); pm.dispose();
    return rt.texture;
  }

  RM.buildWorld = function (scene, renderer, onStep) {
    const W = {}, M = P.MAT();
    scene.environment = makeEnv(renderer);
    scene.background = new T.Color(0x050608);
    const step = onStep || function () {};

    /* ---------- shells ---------- */
    const hallWallTex = RM.planks({ w: 2048, h: 700, rows: 17, base: [50, 60, 70], seed: 2, peelCount: 55 });
    const hallWallTex2 = RM.planks({ w: 2048, h: 700, rows: 17, base: [46, 55, 64], seed: 12, peelCount: 40 });
    const hallDoorWall = RM.planks({ w: 2048, h: 700, rows: 17, base: [54, 64, 76], seed: 4, peelCount: 70 });
    const hm = wallMat(hallWallTex, 2.4), hm2 = wallMat(hallWallTex2, 2.4), hdm = wallMat(hallDoorWall, 2.4);
    const hf = RM.floor({ base: [66, 54, 44], seed: 8, cols: 34 });
    const hfm = new T.MeshStandardMaterial({ map: hf.map, bumpMap: hf.bump, bumpScale: 2, roughness: 0.6, envMapIntensity: 0.3 });
    // hall
    scene.add(plane(10, 9.9, hfm, 0, 0, 5.05, -Math.PI / 2, 0));
    scene.add(plane(10, 9.9, wallMat(RM.plaster({ base: [70, 66, 60], seed: 6, repeat: [3, 3] }), 2), 0, H, 5.05, Math.PI / 2, 0));
    scene.add(plane(9.9, H, hm2, -5, H / 2, 5.05, 0, Math.PI / 2));
    scene.add(plane(9.9, H, hm, 5, H / 2, 5.05, 0, -Math.PI / 2));
    scene.add(plane(10, H, hm2, 0, H / 2, 10, 0, Math.PI));
    const hallFace = holeWall(10, H, { x0: -0.5, x1: 0.5, y0: 0.03, y1: 2.18 }, hdm); hallFace.position.set(0, 0, 0.1); scene.add(hallFace);
    step();
    // room
    const rw = { far: RM.roomWall({ seed: 21, bricks: 3 }), right: RM.roomWall({ seed: 22, bricks: 4, wain: [64, 82, 96], plaster: [190, 176, 148] }), near: RM.roomWall({ seed: 23, bricks: 3 }), left: RM.roomWall({ seed: 24, bricks: 3, wain: [70, 84, 70] }) };
    const rf = RM.floor({ base: [98, 70, 46], seed: 5, cols: 38 });
    scene.add(plane(10, 9.9, new T.MeshStandardMaterial({ map: rf.map, bumpMap: rf.bump, bumpScale: 2.2, roughness: 0.5, envMapIntensity: 0.45 }), 0, 0, -5.05, -Math.PI / 2, 0));
    scene.add(plane(10, 9.9, wallMat(RM.plaster({ base: [96, 86, 72], seed: 7, repeat: [3, 3] }), 2), 0, H, -5.05, Math.PI / 2, 0));
    scene.add(plane(10, H, wallMat(rw.far, 2.5), 0, H / 2, -10, 0, 0));
    scene.add(plane(10, H, wallMat(rw.right, 2.5), 5, H / 2, -5, 0, -Math.PI / 2));
    const nearFace = holeWall(10, H, { x0: -0.5, x1: 0.5, y0: 0.03, y1: 2.18 }, wallMat(rw.near, 2.5)); nearFace.position.set(0, 0, -0.1); nearFace.rotation.y = Math.PI; scene.add(nearFace);
    const leftWall = holeWall(10, H, { x0: -1.1, x1: 1.1, y0: 0.95, y1: 2.75 }, wallMat(rw.left, 2.5)); leftWall.position.set(-5, 0, -5); leftWall.rotation.y = Math.PI / 2; scene.add(leftWall);
    // wall thickness fillers (so light can't leak at the edges) and reveals around door & window
    box(scene, 10.2, H + 0.1, 0.2, 0x111111, 0, H / 2, 0, false);
    step();
    [-1, 1].forEach(s => { [-0.15, 0.15].forEach(() => 0); });
    // ceiling beams
    [-3.3, -7.2].forEach(z => { const b = new T.Mesh(new T.BoxGeometry(10, 0.2, 0.24), M.woodDark); b.position.set(0, H - 0.1, z); shadowy(b); scene.add(b); });
    [-3.3, -7.2].forEach(z => { const b = new T.Mesh(new T.BoxGeometry(10, 0.2, 0.24), M.woodDark); b.position.set(0, H - 0.1, z + 0.0); });

    /* ---------- lights ---------- */
    scene.add(new T.HemisphereLight(0x8a9cb8, 0x2a1f16, 0.1));
    // hall: cold spot from upper right + flickering sconce
    const hs = new T.SpotLight(0xa9c3ee, 4, 30, 0.42, 0.35, 1.0); hs.position.set(5.2, 3.3, 5.6); hs.target.position.set(1.4, 1.6, 0); scene.add(hs, hs.target); W.hallSpot = hs;
    const sc = P.sconce(); sc.position.set(0, 3.15, 0.12); scene.add(sc);
    const sl = new T.PointLight(0xffc88a, 1.7, 10, 2); sl.position.set(0, 3.15, 0.55); scene.add(sl);
    W.sconce = { light: sl, bulbMat: sc.userData.bulb, glow: sc.userData.glow, base: 1.7 };
    // room pendant
    const pd = P.pendant(0.95); pd.position.set(-1.4, H, -5.3); scene.add(pd);
    const pl = new T.PointLight(0xffc27a, 1.5, 15, 2); pl.position.set(-1.4, H - 1.09, -5.3); pl.castShadow = true; pl.shadow.mapSize.set(1024, 1024); pl.shadow.bias = -0.002; pl.shadow.camera.near = 0.2; pl.shadow.camera.far = 16; pl.shadow.radius = 3;
    scene.add(pl);
    W.pendant = { light: pl, group: pd, bulbMat: pd.userData.bulbMat, glow: pd.userData.glow, base: 1.5 };
    // setting sun through the window
    const sun = new T.DirectionalLight(0xffa860, 1.9); sun.position.set(-30, 4.5, -7.5); sun.target.position.set(0, 0.5, -5);
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const sc2 = sun.shadow.camera; sc2.left = -9; sc2.right = 9; sc2.top = 6; sc2.bottom = -6; sc2.near = 1; sc2.far = 70; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; sun.shadow.radius = 4;
    scene.add(sun, sun.target); W.sun = sun;
    // soft fill so the board text reads
    const bf = new T.PointLight(0xffd8a8, 0.9, 10, 2); bf.position.set(-9.5, 2.8, -9.8); scene.add(bf); W.boardFill = bf;
    step();

    /* ---------- hall dressing ---------- */
    const dr = P.door(); scene.add(dr); W.door = dr.userData.pivot;
    const sg = P.signBoard(C.welcome); sg.position.set(0, 2.72, 0.14); scene.add(sg);
    const np = P.nameplate(C.nameplate); np.position.set(1.15, 1.45, 0.115); scene.add(np);
    const mat = new T.Mesh(new T.PlaneGeometry(1.5, 0.9), new T.MeshStandardMaterial({ color: 0x4a3a28, roughness: 1, bumpMap: RM.wood([90, 70, 50], 3), bumpScale: 3 })); mat.rotation.x = -Math.PI / 2; mat.position.set(0, 0.012, 1.0); mat.receiveShadow = true; scene.add(mat);
    // hall wires: from sconce along the wall
    P.swag(scene, V3(0.5, 3.15, 0.1), V3(4.9, 3.2, 0.1), 0.45, 0x111111, 0.006, V3(0, 0, 1), true);
    P.swag(scene, V3(-0.5, 3.15, 0.1), V3(-4.9, 3.0, 0.1), 0.6, 0x7a1010, 0.005, V3(0, 0, 1), true);
    P.swag(scene, V3(-4.9, 0.9, 0.1), V3(-2.2, 0.35, 0.1), 0.35, 0x1a1a1a, 0.006, V3(0, 0, 1), true);
    P.fairy(scene, V3(4.95, 2.6, 8.8), V3(4.95, 2.6, 1.4), 0.45, 16, V3(-1, 0, 0));
    scene.add(P.dust(new T.Box3(V3(-4.5, 0.3, 0.5), V3(4.5, 3.2, 9)), 140, 0.06, 0xc8d8ff));
    // shoes by the door
    [[-0.9, 0.5], [-0.72, 0.9]].forEach((p, i) => { const s = new T.Group(); const sole = new T.Mesh(new T.BoxGeometry(0.11, 0.03, 0.28), M.rubber); sole.position.y = 0.015; s.add(sole); const up = new T.Mesh(new T.BoxGeometry(0.1, 0.07, 0.2), new T.MeshStandardMaterial({ color: i ? 0x8a3a2a : 0x2a3a5a, roughness: 0.8 })); up.position.set(0, 0.065, -0.03); s.add(up); s.position.set(p[0], 0, p[1] + 0.3); s.rotation.y = i * 0.5 - 0.2; s.traverse(o => { o.castShadow = o.receiveShadow = true; }); scene.add(s); });
    step();

    /* ---------- FAR WALL : achievements ---------- */
    const cab = P.cabinet(2.3, 0.85, 0.45); cab.position.set(0, 0, -10); scene.add(cab);
    const tr = [[-0.9, 0.46, M.gold], [-0.5, 0.38, M.silver], [0.5, 0.52, M.gold], [0.9, 0.36, M.bronze]];
    tr.forEach(t => { const o = P.trophy(t[1], t[2]); o.position.set(t[0], 0.89, -9.75); scene.add(o); });
    const pq = P.plaque('Best Project', 'Innovation Expo ' + new Date().getFullYear()); pq.position.set(0, 0.89, -9.72); scene.add(pq);
    const shelf = P.shelf(2.0, 0.24); shelf.position.set(0, 1.72, -10); scene.add(shelf);
    const br = P.bookRow(13, 5, 0.26); br.position.set(-0.92, 1.74, -9.86); scene.add(br);
    const pt = P.plant(1.2); pt.position.set(0.78, 1.74, -9.86); scene.add(pt);
    const pq2 = P.plaque('Top Performer', 'Dept. of Electrical Engg.'); pq2.scale.setScalar(0.8); pq2.position.set(0.3, 1.74, -9.86); scene.add(pq2);
    const rack = P.medalRack(); rack.position.set(0, 2.72, -10); scene.add(rack);
    const a = C.achievements;
    const certCols = ['#7a2e2e', '#2e4a7a', '#2e6a4a', '#6a4a2e', '#4a2e6a', '#2a5a6a'];
    function cert(i) { return RM.certificate({ title: a[i % a.length].title, issuer: a[i % a.length].issuer, year: a[i % a.length].year, name: C.name, color: certCols[i % 6], seed: i + 1 }); }
    const FR = [
      [0.95, 0.68, cert(0), -3.95, 2.38], [0.95, 0.68, cert(1), -2.8, 2.38],
      [0.6, 0.78, RM.artwork('portrait', 3), -4.25, 1.38], [0.95, 0.68, cert(2), -3.25, 1.38],
      [0.95, 0.68, cert(3), 2.8, 2.38], [0.95, 0.68, cert(4), 3.95, 2.38],
      [1.25, 0.82, RM.artwork('sunset', 2), 3.0, 1.35], [0.62, 0.78, RM.artwork('team', 4), 3.95, 1.35]
    ];
    FR.forEach((f, i) => { const fr = P.frame(f[0], f[1], f[2], { mat: i % 2 ? M.woodMid : M.woodDark }); onWall(scene, fr, 'far', f[3], f[4], 0.0); fr.rotation.z = (i % 3 - 1) * 0.012; });
    const fcirc = P.frame(0.5, 0.62, RM.artwork('circuit', 9)); onWall(scene, fcirc, 'far', -1.9, 1.35, 0);
    const fwave = P.frame(0.5, 0.62, RM.artwork('wave', 5)); onWall(scene, fwave, 'far', 1.9, 1.35, 0);
    // wires across the far wall
    P.swag(scene, V3(-4.7, 3.12, -9.98), V3(-0.3, 3.12, -9.98), 0.4, 0x111111, 0.006, V3(0, 0, 1), true);
    P.swag(scene, V3(0.3, 3.12, -9.98), V3(4.7, 3.14, -9.98), 0.5, 0xb01818, 0.006, V3(0, 0, 1), true);
    P.swag(scene, V3(-4.7, 3.0, -9.98), V3(4.7, 3.0, -9.98), 0.8, 0x1b1b1b, 0.004, V3(0, 0, 1), false);
    P.fairy(scene, V3(-4.8, 2.95, -9.96), V3(4.8, 2.95, -9.96), 0.7, 30, V3(0, 0, 1));
    const conduit = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 9.8, 10), new T.MeshStandardMaterial({ color: 0x2e2e2c, roughness: 0.6, metalness: 0.5 })); conduit.rotation.z = Math.PI / 2; conduit.position.set(0, 3.3, -9.96); scene.add(conduit);
    const jb = new T.Mesh(new T.BoxGeometry(0.14, 0.14, 0.06), new T.MeshStandardMaterial({ color: 0x8a8a84, metalness: 0.5, roughness: 0.6 })); jb.position.set(-2.0, 3.3, -9.96); scene.add(jb);
    P.swag(scene, V3(-2.0, 3.24, -9.96), V3(-2.0, 2.95, -9.96), 0.1, 0x222222, 0.005, V3(0, 0, 1), false);
    // hanging cable ends from junction box
    const dang = new T.Group(); dang.position.set(-2.0, 3.23, -9.9); scene.add(dang);
    [[0x111111, 0.0], [0xb01818, 0.03], [0x1976d2, -0.03]].forEach((c, i) => { const cb = P.cable([V3(c[1], 0, 0), V3(c[1] * 1.5, -0.2, 0.01), V3(c[1] * 2 + 0.02, -0.5, 0.02 * i), V3(c[1] * 2 + 0.05, -0.62, 0.02)], 0.005, c[0], 16); dang.add(cb); });
    RM.anim.push((t) => { dang.rotation.z = Math.sin(t * 0.9) * 0.06; dang.rotation.x = Math.sin(t * 0.7 + 1) * 0.04; });
    step();

    /* ---------- RIGHT WALL : bed + desk ---------- */
    const bed = P.bed(); bed.position.set(4.45, 0, -9.97); scene.add(bed);
    const dq = RM.quote(C.quotes.bed, { w: 800, h: 640, size: 200, font: RM.F.marker, color: 'rgba(236,224,196,.9)' });
    const bq = new T.Mesh(new T.PlaneGeometry(1.5, 1.2), new T.MeshStandardMaterial({ map: dq, transparent: true, roughness: 0.9 })); onWall(scene, bq, 'right', -8.7, 2.3, 0.012);
    const oh = P.frame(0.52, 0.72, RM.poster('ohm'), { mat: M.woodDark, matte: false }); onWall(scene, oh, 'right', -7.35, 1.75, 0);
    const desk = P.desk(); desk.position.set(4.5, 0, -4.2); desk.rotation.y = -Math.PI / 2; scene.add(desk); W.laptop = desk.userData.laptop; W.desk = desk;
    const chair = P.chair(); chair.position.set(3.25, 0, -4.1); chair.rotation.y = Math.PI / 2 + 0.2; scene.add(chair);
    const cork = new T.Group(); box2(cork, 1.5, 0.95, 0.04, M.woodDark, 0, 0, 0.02);
    const cp = new T.Mesh(new T.PlaneGeometry(1.4, 0.85), new T.MeshStandardMaterial({ map: RM.cork(), roughness: 1 })); cp.position.z = 0.042; cork.add(cp);
    const notes = [['Submit report', '#ffe27a', -0.5, 0.2, 0.1], ['Lab 4 : Thursday', '#9fe0ff', -0.1, 0.25, -0.06], ['Fix the ESP32 !', '#ffb3c1', 0.35, 0.18, 0.08], ['Call home', '#c7f0a0', 0.55, -0.15, -0.1], ['Buy solder wire', '#ffe27a', -0.45, -0.18, -0.05]];
    notes.forEach(n => { const nm = new T.Mesh(new T.PlaneGeometry(0.22, 0.22), new T.MeshStandardMaterial({ map: RM.note(n[0], n[1]), roughness: 0.9 })); nm.position.set(n[2], n[3], 0.05); nm.rotation.z = n[4]; cork.add(nm); cyl3(cork, 0.01, n[2], n[3] + 0.08, 0.055, 0xcc2222); });
    const ph = new T.Mesh(new T.PlaneGeometry(0.3, 0.22), new T.MeshStandardMaterial({ map: RM.artwork('city', 2), roughness: 0.8 })); ph.position.set(0.05, -0.2, 0.048); ph.rotation.z = 0.05; cork.add(ph);
    const string = P.cable([V3(-0.5, 0.15, 0.06), V3(-0.1, 0.2, 0.065), V3(0.35, 0.12, 0.065), V3(0.55, -0.2, 0.065)], 0.002, 0xb01818, 20); cork.add(string);
    onWall(scene, cork, 'right', -4.2, 1.95, 0);
    const sq = new T.Mesh(new T.PlaneGeometry(1.6, 0.4), new T.MeshStandardMaterial({ map: RM.quote(C.quotes.desk, { w: 1024, h: 256, size: 110 }), transparent: true, roughness: 0.9 })); onWall(scene, sq, 'right', -4.2, 2.85, 0.012);
    const rs = P.shelf(1.3, 0.22); onWall(scene, rs, 'right', -6.2, 1.45, 0);
    const rb = P.bookRow(14, 9, 0.26); rb.position.set(-0.55, 0.02, 0.1); rs.add(rb); const rp = P.plant(0.9); rp.position.set(0.5, 0.02, 0.1); rs.add(rp);
    // wall socket for laptop charger + cable
    const sock = P.switchboard(); sock.scale.setScalar(0.5); onWall(scene, sock, 'right', -5.25, 0.5, 0);
    const chg = P.cable([V3(-0.34, 0.79, 0.07), V3(-0.5, 0.79, -0.12), V3(-0.8, 0.79, -0.3), V3(-1.05, 0.62, -0.42), V3(-1.05, 0.55, -0.47)], 0.004, 0x151515, 30); desk.add(chg);
    const chg2 = P.cable([V3(-1.05, 0.55, -0.47), V3(-1.05, 0.5, -0.495), V3(-1.05, 0.5, -0.5)], 0.004, 0x151515, 6); desk.add(chg2);
    P.swag(scene, V3(4.97, 3.0, -9.8), V3(4.97, 3.0, -6.2), 0.55, 0x111111, 0.005, V3(-1, 0, 0), true);
    P.fairy(scene, V3(4.94, 2.95, -9.8), V3(4.94, 2.95, -6.6), 0.4, 16, V3(-1, 0, 0));
    P.fairy(scene, V3(4.94, 2.95, -5.8), V3(4.94, 2.95, -1.0), 0.55, 18, V3(-1, 0, 0));
    P.swag(scene, V3(4.97, 0.45, -5.25), V3(4.97, 0.12, -7.4), 0.2, 0x151515, 0.006, V3(-1, 0, 0), true);
    step();

    /* ---------- NEAR WALL (entrance, inside) ---------- */
    const clk = P.clock(); onWall(scene, clk, 'near', 0, 2.85, 0);
    const tt = P.frame(1.4, 1.0, RM.timetable(C.schedule), { mat: M.woodDark, matte: false }); onWall(scene, tt, 'near', 2.5, 1.85, 0);
    const cal = P.frame(0.45, 0.63, RM.calendar(), { mat: M.woodMid, matte: false, border: 0.03 }); onWall(scene, cal, 'near', 3.9, 1.8, 0);
    const sw = P.switchboard(); onWall(scene, sw, 'near', -1.45, 1.3, 0);
    const p1 = P.frame(0.62, 0.86, RM.poster('schematic'), { mat: M.woodDark, matte: false }); onWall(scene, p1, 'near', -2.55, 1.95, 0);
    const p2 = P.frame(0.62, 0.86, RM.poster('maxwell'), { mat: M.woodMid, matte: false }); onWall(scene, p2, 'near', -3.45, 1.95, 0);
    const al = P.almirah(); al.position.set(-4.3, 0, -0.1); al.rotation.y = Math.PI; scene.add(al);
    const nq = new T.Mesh(new T.PlaneGeometry(2.2, 0.5), new T.MeshStandardMaterial({ map: RM.quote(C.quotes.near, { w: 1024, h: 240, size: 100 }), transparent: true, roughness: 0.9 })); onWall(scene, nq, 'near', 1.55, 2.95, 0.01);
    // coat hooks + jacket
    const hr = new T.Group(); box2(hr, 0.6, 0.06, 0.03, M.woodDark, 0, 0, 0.015); [-0.2, 0, 0.2].forEach(x => { cyl3(hr, 0.012, x, -0.02, 0.05, 0x8a7a3a, true); });
    onWall(scene, hr, 'near', 1.45, 1.75, 0);
    const jk = new T.Group(); const jm = new T.MeshStandardMaterial({ color: 0x2f4a3a, roughness: 0.95 });
    const jb2 = new T.Mesh(new T.BoxGeometry(0.34, 0.62, 0.12), jm); jb2.position.set(0, -0.35, 0.09); jk.add(jb2);
    [-1, 1].forEach(s => { const sl2 = new T.Mesh(new T.BoxGeometry(0.1, 0.5, 0.1), jm); sl2.position.set(s * 0.2, -0.32, 0.1); sl2.rotation.z = s * 0.1; jk.add(sl2); });
    const hood = new T.Mesh(new T.SphereGeometry(0.12, 14, 10), jm); hood.scale.set(1, 0.7, 0.8); hood.position.set(0, -0.03, 0.1); jk.add(hood);
    jk.traverse(o => { o.castShadow = true; }); onWall(scene, jk, 'near', 1.25, 1.77, 0);
    const lan = P.cable([V3(0, 0, 0.06), V3(0.01, -0.12, 0.07), V3(0.03, -0.25, 0.07)], 0.004, 0xb01818, 8); const idc = new T.Mesh(new T.PlaneGeometry(0.06, 0.09), new T.MeshStandardMaterial({ color: 0xf2f2f2 })); idc.position.set(0.03, -0.3, 0.075); lan.add(idc); onWall(scene, lan, 'near', 1.65, 1.75, 0);
    // wires from switchboard
    P.swag(scene, V3(-1.45, 1.45, -0.12), V3(-1.45, 3.08, -0.12), 0.0, 0x111111, 0.006, V3(0, 0, -1), true);
    P.swag(scene, V3(-1.45, 3.08, -0.12), V3(-4.8, 3.0, -0.12), 0.35, 0x111111, 0.006, V3(0, 0, -1), true);
    P.swag(scene, V3(-1.5, 1.2, -0.12), V3(-2.9, 0.4, -0.12), 0.35, 0xe0b020, 0.005, V3(0, 0, -1), true);
    P.swag(scene, V3(-1.4, 1.2, -0.12), V3(0.7, 0.3, -0.12), 0.5, 0x1b6ac9, 0.005, V3(0, 0, -1), true);
    P.fairy(scene, V3(4.8, 3.0, -0.2), V3(-4.8, 3.0, -0.2), 0.55, 34, V3(0, 0, -1));
    step();

    /* ---------- LEFT WALL : window + bookcase + whiteboard ---------- */
    const win = new T.Group(); win.position.set(-5, 0, -5); win.rotation.y = Math.PI / 2; scene.add(win);
    const wf = M.woodOld, zi = 0.05;
    [[0, 2.8, 2.5, 0.12], [0, 0.93, 2.5, 0.1]].forEach(p => box2(win, p[2], p[3], 0.08, wf, p[0], p[1], zi + 0.03));
    [-1, 1].forEach(s => box2(win, 0.12, 1.9, 0.08, wf, s * 1.17, 1.85, zi + 0.03));
    box2(win, 2.6, 0.05, 0.3, M.woodMid, 0, 0.93, 0.15);
    box2(win, 2.2, 0.03, 0.22, wf, 0, 0.95, -0.1); box2(win, 2.2, 0.03, 0.22, wf, 0, 2.75, -0.1);
    box2(win, 0.03, 1.8, 0.22, wf, -1.1, 1.85, -0.1); box2(win, 0.03, 1.8, 0.22, wf, 1.1, 1.85, -0.1);
    function sash(sign) {
      const g = new T.Group(); g.position.set(sign * 1.1, 0, -0.12);
      const d = -sign; // extends toward centre
      const w = 1.1, h = 1.8, cy = 1.85;
      box2(g, w, 0.06, 0.05, wf, d * w / 2, cy + h / 2 - 0.03, 0); box2(g, w, 0.06, 0.05, wf, d * w / 2, cy - h / 2 + 0.03, 0);
      box2(g, 0.06, h, 0.05, wf, d * 0.03, cy, 0); box2(g, 0.06, h, 0.05, wf, d * (w - 0.03), cy, 0);
      box2(g, 0.03, h, 0.03, wf, d * w / 2, cy, 0); box2(g, w, 0.03, 0.03, wf, d * w / 2, cy + 0.2, 0);
      const gl = new T.Mesh(new T.PlaneGeometry(w - 0.1, h - 0.1), M.glass); gl.position.set(d * w / 2, cy, 0); g.add(gl);
      box2(g, 0.03, 0.12, 0.04, M.brass, d * (w - 0.08), cy, 0.03);
      win.add(g); return g;
    }
    W.sashL = sash(-1); W.sashR = sash(1);
    const rod = new T.Mesh(new T.CylinderGeometry(0.014, 0.014, 2.9, 8), M.iron); rod.rotation.z = Math.PI / 2; rod.position.set(0, 3.0, 0.14); win.add(rod);
    [-1, 1].forEach(s => { const cu = P.curtain(0.75, 2.2); cu.position.set(s * 1.05, 2.98, 0.17); win.add(cu); });
    const wpl = P.plant(1.1); wpl.position.set(-0.7, 0.96, 0.15); win.add(wpl); const wpl2 = P.plant(0.8); wpl2.position.set(0.55, 0.96, 0.18); win.add(wpl2);
    const wbk = P.bookRow(5, 40, 0.2); wbk.position.set(0.15, 0.96, 0.1); wbk.rotation.y = 0.1; win.add(wbk);
    // window light shaft
    const wr = [V3(-5, 0.95, -6.1), V3(-5, 0.95, -3.9), V3(-5, 2.75, -3.9), V3(-5, 2.75, -6.1)];
    const dir = V3(30, -4, 2.3).normalize();
    const bm = P.beam(wr, dir, 9, 0xffb06a, 0.7); scene.add(bm);
    const bc = P.bookcase(1.35, 2.1, 0.3); bc.position.set(-5, 0, -8.6); bc.rotation.y = Math.PI / 2; scene.add(bc);
    const wbd = P.whiteboard(); onWall(scene, wbd, 'left', -1.9, 1.75, 0);
    P.swag(scene, V3(-4.97, 3.05, -7.8), V3(-4.97, 3.05, -6.6), 0.7, 0xb01818, 0.006, V3(1, 0, 0), true);
    P.swag(scene, V3(-4.97, 3.05, -3.0), V3(-4.97, 3.05, -1.0), 0.45, 0x111111, 0.006, V3(1, 0, 0), true);
    P.fairy(scene, V3(-4.94, 3.0, -9.9), V3(-4.94, 3.0, -6.4), 0.4, 14, V3(1, 0, 0));
    // stool + plant
    const stool = new T.Group(); cyl3(stool, 0.2, 0, 0.42, 0, 0x7a5436, false, 0.04); [[-0.12, -0.12], [0.12, -0.12], [-0.12, 0.12], [0.12, 0.12]].forEach(p => { const l = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 0.42, 8), M.woodDark); l.position.set(p[0], 0.21, p[1]); l.castShadow = true; stool.add(l); });
    stool.position.set(-4.3, 0, -2.6); scene.add(stool); const sp = P.plant(1.6); sp.position.set(-4.3, 0.44, -2.6); scene.add(sp);
    step();

    /* ---------- floor / ceiling extras ---------- */
    const rug = new T.Mesh(new T.PlaneGeometry(3.4, 2.4), new T.MeshStandardMaterial({ map: RM.rug(), roughness: 1, envMapIntensity: 0.1 })); rug.rotation.x = -Math.PI / 2; rug.rotation.z = 0.1; rug.position.set(0.3, 0.012, -5.8); rug.receiveShadow = true; scene.add(rug);
    const fan = P.fan(); fan.position.set(1.2, H, -5.6); scene.add(fan);
    P.swag(scene, V3(-1.4, H - 0.01, -5.3), V3(-4.97, H - 0.01, -5.3), 0.0, 0x151515, 0.005, V3(0, -1, 0), true);
    scene.add(P.dust(new T.Box3(V3(-4.5, 0.3, -9.5), V3(4.5, 3.2, -0.6)), 260, 0.05, 0xffe2b0));
    step();

    buildOutside(scene, W);
    // three r128 treats hex colours as linear; convert flat colours from sRGB so they look as intended
    const seen = new Set();
    scene.traverse(o => {
      const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
      ms.forEach(m => { if (seen.has(m) || m.isShaderMaterial) return; seen.add(m); if (m.color) m.color.convertSRGBToLinear(); if (m.emissive) m.emissive.convertSRGBToLinear(); });
    });
    step();
    return W;
  };

  function box(scene, w, h, d, color, x, y, z, vis) { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: color })); m.position.set(x, y, z); m.visible = vis !== false; scene.add(m); return m; }
  function box2(parent, w, h, d, mat, x, y, z) { const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; }
  function cyl3(parent, r, x, y, z, color, brass, h) { const m = new T.Mesh(new T.CylinderGeometry(r, r, h || 0.012, 12), new T.MeshStandardMaterial({ color: color, metalness: brass ? 0.9 : 0, roughness: 0.4 })); m.rotation.x = brass ? Math.PI / 2 : 0; m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m; }

  /* ---------- the beach outside ---------- */
  function buildOutside(scene, W) {
    const SUN = V3(-380, 24, -52);
    // sky dome
    const dome = new T.Mesh(new T.SphereGeometry(1400, 32, 24), new T.MeshBasicMaterial({ map: RM.sky(), side: T.BackSide, depthWrite: false, toneMapped: false, fog: false }));
    dome.renderOrder = -10; scene.add(dome); W.dome = dome;
    // sun
    const sunS = P.glowSprite(0xffe2a0, 90, 1); sunS.position.copy(SUN); scene.add(sunS);
    const sunHalo = P.glowSprite(0xff9a50, 420, 0.55); sunHalo.position.copy(SUN); scene.add(sunHalo);
    // sand with sloping shore
    const sg = new T.PlaneGeometry(30, 200, 30, 60); sg.rotateX(-Math.PI / 2); sg.translate(-20, 0, -5);
    const p = sg.attributes.position, col = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), k = Math.min(1, Math.max(0, (-x - 24) / 8));
      p.setY(i, -0.3 - k * k * 0.5 + Math.sin(p.getZ(i) * 0.2 + x * 0.1) * 0.05 * (1 - k));
      const c = 1 - 0.5 * Math.min(1, Math.max(0, (-x - 27) / 4)); col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = c;
    }
    sg.setAttribute('color', new T.BufferAttribute(col, 3)); sg.computeVertexNormals();
    const st = RM.sand();
    const sand = new T.Mesh(sg, new T.MeshStandardMaterial({ map: st.map, bumpMap: st.bump, bumpScale: 3, vertexColors: true, roughness: 1 })); sand.receiveShadow = true; scene.add(sand);
    // sea
    const seaMat = new T.ShaderMaterial({
      uniforms: { uT: { value: 0 }, uSun: { value: SUN.clone().normalize() }, uTint: { value: new T.Color(0xffffff) } },
      vertexShader: 'varying vec3 vP; void main(){ vec4 wp = modelMatrix*vec4(position,1.); vP = wp.xyz; gl_Position = projectionMatrix*viewMatrix*wp; }',
      fragmentShader: [
        'uniform float uT; uniform vec3 uSun; uniform vec3 uTint; varying vec3 vP;',
        'void main(){',
        ' vec3 V = normalize(cameraPosition - vP);',
        ' float d = clamp((-vP.x-30.0)/260.0, 0.0, 1.0);',
        ' float sc = 1.0 + d*0.7;',
        ' float nx = cos(vP.x*0.35/sc+uT*0.9)*0.05 + cos((vP.x*0.7+vP.z*0.4)/sc+uT*1.7)*0.04 + cos(vP.z*1.9/sc+uT*2.3)*0.02;',
        ' float nz = cos(vP.z*0.3/sc+uT*0.7)*0.05 + cos((vP.z*0.8-vP.x*0.5)/sc+uT*1.3)*0.04 + cos(vP.x*2.1/sc-uT*2.1)*0.02;',
        ' vec3 N = normalize(vec3(nx*(1.0+d*4.0), 1.0, nz*(1.0+d*4.0)));',
        ' float fres = pow(1.0 - max(dot(N, V), 0.0), 4.0);',
        ' vec3 shallow = vec3(0.12,0.34,0.40), deep = vec3(0.05,0.12,0.22);',
        ' vec3 col = mix(shallow, deep, smoothstep(0.0, 0.25, d));',
        ' vec3 sky = mix(vec3(0.98,0.55,0.32), vec3(0.42,0.28,0.5), clamp(d*1.6, 0.0, 1.0));',
        ' col = mix(col, sky, fres*0.9 + 0.12);',
        ' vec3 R = reflect(-V, N); float sd = max(dot(R, normalize(uSun)), 0.0);',
        ' col += vec3(1.0,0.72,0.4)*pow(sd, 220.0)*2.5 + vec3(1.0,0.5,0.25)*pow(sd, 14.0)*0.4;',
        ' float s = -vP.x - 29.0;',
        ' float foam = smoothstep(3.0, 0.0, s + sin(uT*0.8 + vP.z*0.2)*1.4) * (0.55 + 0.45*sin(vP.z*1.3 + uT*1.5));',
        ' col = mix(col, vec3(0.96,0.93,0.88), clamp(foam, 0.0, 1.0)*0.85);',
        ' gl_FragColor = vec4(col * uTint, 1.0); }'
      ].join('\n')
    });
    const sea = new T.Mesh(new T.PlaneGeometry(1300, 2200), seaMat); sea.rotation.x = -Math.PI / 2; sea.position.set(-650 - 20, -0.52, -5); scene.add(sea);
    RM.anim.push((t) => { seaMat.uniforms.uT.value = t; });
    // distant headlands
    [[-640, -8, -330, 200, 28, 90], [-700, -8, 260, 260, 34, 110]].forEach(h => { const m = new T.Mesh(new T.SphereGeometry(1, 20, 10), new T.MeshBasicMaterial({ color: 0x2b2040 })); m.scale.set(h[3], h[4], h[5]); m.position.set(h[0], h[1], h[2]); scene.add(m); });
    // clouds
    const ct = RM.cloud(3), cm = new T.MeshBasicMaterial({ map: ct, transparent: true, depthWrite: false, color: 0xffb98a, opacity: 0.8, toneMapped: false, side: T.DoubleSide });
    const clouds = [];
    for (let i = 0; i < 9; i++) { const c = new T.Mesh(new T.PlaneGeometry(260 + i * 20, 90), cm.clone()); c.material.color.setHex(i % 2 ? 0xff9a7a : 0xffc8a0); c.position.set(-520 - i * 25, 40 + (i % 4) * 22, -330 + i * 80); c.lookAt(0, 20, -5); scene.add(c); clouds.push(c); }
    RM.anim.push((t, dt) => clouds.forEach((c, i) => { c.position.z += dt * (0.8 + i * 0.1); if (c.position.z > 420) c.position.z = -420; }));
    // palms
    [[-9, -1.2, 1], [-12.5, 3.5, 2], [-18, -1.5, 3], [-8.5, -17, 4], [-22, -14, 5], [-19.5, -8.5, 6]].forEach(q => { const pm = P.palm(q[2]); pm.position.set(q[0], -0.3, q[1]); pm.rotation.y = q[2]; scene.add(pm); });
    // rocks + driftwood
    [[-11.5, -7.6, 0.5], [-15.5, -12.8, 0.4], [-13, -13, 0.28], [-12, -2.2, 0.22]].forEach((r, i) => { const rk = P.rock(r[2], i + 3); rk.position.set(r[0], -0.2, r[1]); scene.add(rk); });
    // board
    const bb = P.beachBoard(window.CONFIG.board); bb.position.set(-14, 1.5, -10.5); bb.rotation.y = Math.PI / 2; scene.add(bb); W.board = bb;
    // little lantern on the board
    const lg = P.glowSprite(0xffc878, 1.2, 0.5); lg.position.set(-13.8, 2.9, -8.2); scene.add(lg);
    // birds
    W.birds = [];
    for (let i = 0; i < 9; i++) {
      const b = P.bird(), sc = 0.6 + (i % 3) * 0.5; b.scale.setScalar(sc * 1.1); scene.add(b);
      W.birds.push({ b: b, cx: -30 - (i % 4) * 14, cz: -5 + (i - 4) * 9, cy: 6 + (i % 5) * 2.2, r: 6 + (i % 3) * 5, s: 0.25 + (i % 4) * 0.06, ph: i * 1.7 });
    }
    // boat
    const boat = P.boat(); boat.scale.setScalar(2.2); boat.position.set(-190, -0.1, -40); scene.add(boat);
    RM.anim.push((t) => { W.birds.forEach(o => { const a = t * o.s + o.ph, x = o.cx + Math.cos(a) * o.r, z = o.cz + Math.sin(a) * o.r * 1.6, y = o.cy + Math.sin(a * 2) * 0.8; const nx = o.cx + Math.cos(a + 0.02) * o.r, nz = o.cz + Math.sin(a + 0.02) * o.r * 1.6; o.b.position.set(x, y, z); o.b.rotation.y = Math.atan2(-(nz - z), nx - x); o.b.userData.flap(t, o.ph); }); boat.position.x = -190 - Math.sin(t * 0.02) * 20; boat.position.y = -0.1 + Math.sin(t * 0.9) * 0.15; boat.rotation.z = Math.sin(t * 0.8) * 0.03; });
  }
})();
