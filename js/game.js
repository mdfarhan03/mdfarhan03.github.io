/* Walk-around mode: controls, new objects, tap popups, phone alarm */
(function () {
  'use strict';
  const T = THREE, RM = window.RM, C = window.CONFIG, PI = Math.PI;
  const hits = [], keys = {};
  let cam, W, yaw = 0, x = 0, z = 6.5, started = false, audio, t0 = 0, ringN = 0, ringEnd = 0, beepAt = 0, phone, scr, toastTimer;

  const mat = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: new T.Color(c).convertSRGBToLinear(), roughness: 0.85 }, o));
  function add(p, geo, m, px, py, pz, ry) { const o = new T.Mesh(geo, m); o.position.set(px, py, pz); o.rotation.y = ry || 0; o.castShadow = o.receiveShadow = true; p.add(o); return o; }
  const box = (p, w, h, d, c, px, py, pz, ry) => add(p, new T.BoxGeometry(w, h, d), mat(c), px, py, pz, ry);
  const cyl = (p, r, h, c, px, py, pz) => add(p, new T.CylinderGeometry(r, r, h, 14), mat(c), px, py, pz);
  function canvasMat(w, h, draw) { const c = RM.mkc(w, h); draw(c.getContext('2d'), w, h); return mat('#ffffff', { map: RM.tex(c) }); }
  function label(p, text, w, h, bg, fg, px, py, pz) {
    return add(p, new T.PlaneGeometry(w, h), canvasMat(512, Math.round(512 * h / w), (g, W2, H2) => { g.fillStyle = bg; g.fillRect(0, 0, W2, H2); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold ' + H2 * 0.4 + 'px sans-serif'; g.fillText(text, W2 / 2, H2 / 2, W2 - 30); }), px, py, pz);
  }
  // invisible tap target plus a small glow so it can be found
  function hot(scene, w, h, d, px, py, pz, fn) {
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ visible: false })); m.position.set(px, py, pz); m.userData.fn = fn; scene.add(m); hits.push(m);
    const s = RM.P.glowSprite(0xffd27a, 0.14, 0.9); s.position.set(px, py + h / 2 + 0.1, pz); scene.add(s);
    RM.anim.push((t) => s.scale.setScalar(0.12 + 0.04 * Math.sin(t * 3)));
  }

  function popup(html, paper) { const p = document.querySelector('#pop'); p.querySelector('div').innerHTML = html; p.className = 'on' + (paper ? ' paper' : ''); for (const k in keys) keys[k] = 0; }
  function toast(msg) { const e = document.querySelector('#toast'); e.textContent = msg; e.className = 'on'; clearTimeout(toastTimer); toastTimer = setTimeout(() => e.className = '', 4500); }

  const certs = () => '<h2>Certificates and training</h2>' + C.achievements.map((a) => '<h3>' + a.title + '</h3><p>' + a.issuer + '</p>').join('');
  const show = (k) => () => popup(C[k]);
  const quickView = () => popup(C.about + C.skills + C.builds + C.experience + C.awards + certs() + C.contact);
  const showPaper = () => popup('<h2>High Voltage Engineering</h2><p>Demo question paper. Time: 3 hours. Max marks: 60</p><p>Attempt any five. All carry equal marks.</p><ol><li>Explain Townsend’s theory of breakdown and derive the breakdown criterion.</li><li>State Paschen’s law and discuss the minimum sparking voltage.</li><li>Describe streamer breakdown in gases.</li><li>Explain the suspended particle theory for liquid dielectrics.</li><li>Draw a Cockcroft-Walton multiplier and derive its ripple and voltage drop.</li><li>Explain the Marx impulse generator with a neat circuit.</li><li>How are high voltages measured using sphere gaps?</li></ol>', true);

  function build(scene) {
    // portfolio spots: sign + tap target
    const sign = (t, px, py, pz, ry, fn) => { const o = label(scene, t, 0.9, 0.22, '#3a2416', '#f3d58c', px, py, pz); o.rotation.y = ry || 0; o.userData.fn = fn; hits.push(o); };
    sign('Awards', 0, 2.1, -9.7, 0, show('awards')); hot(scene, 2.3, 1.2, 0.5, 0, 1.3, -9.7, show('awards'));
    sign('Certificates', -3.25, 2.1, -9.9, 0, () => popup(certs())); hot(scene, 1.6, 0.9, 0.3, -3.25, 1.4, -9.85, () => popup(certs()));
    sign('V2I and drone', 2.2, 1.15, -9.9, 0, show('builds')); hot(scene, 1.0, 0.45, 0.6, 2.2, 0.75, -9.6, show('builds'));
    sign('About me', -3, 1.3, -0.14, PI, show('about')); hot(scene, 1.5, 0.9, 0.3, -3, 1.9, -0.25, show('about'));
    sign('Experience', 3, 1.15, -0.14, PI, show('experience')); hot(scene, 1.6, 1.0, 0.3, 2.8, 1.85, -0.25, show('experience'));
    sign('Contact', -13.6, 3.0, -10.5, PI / 2, show('contact')); hot(scene, 0.4, 1.6, 3.5, -13.7, 1.4, -10.5, show('contact'));

    // projects laptop and phone on the study table (desk local coords)
    const desk = W.desk;
    const rep = label(desk, 'Skills and projects', 0.3, 0.22, '#f4f0e2', '#1c2a55', 0.34, 0.815, 0.22); rep.rotation.x = -PI / 2;
    hot(scene, 0.4, 0.3, 0.6, 4.3, 0.95, -4.05, show('skills'));
    phone = new T.Group(); phone.position.set(0.06, 0.793, 0.3); desk.add(phone);
    box(phone, 0.085, 0.012, 0.17, '#15161a', 0, 0, 0);
    scr = add(phone, new T.PlaneGeometry(0.075, 0.155), mat('#223044', { emissive: 0x000000 }), 0, 0.007, 0); scr.rotation.x = -PI / 2;
    hot(scene, 0.22, 0.1, 0.16, 4.2, 0.83, -4.14, () => { if (ringEnd > performance.now()) { ringEnd = 0; toast('Alarm stopped'); } else toast('Alarm rings every 2 minutes'); });

    // prayer mat, facing west (the sunset window)
    const pm = add(scene, new T.PlaneGeometry(1.25, 0.72), canvasMat(500, 288, (g) => {
      g.fillStyle = '#1f5c4a'; g.fillRect(0, 0, 500, 288); g.strokeStyle = '#d8b45a'; g.lineWidth = 10; g.strokeRect(16, 16, 468, 256);
      g.lineWidth = 6; g.beginPath(); g.moveTo(450, 55); g.lineTo(170, 55); g.quadraticCurveTo(105, 70, 50, 144); g.quadraticCurveTo(105, 218, 170, 233); g.lineTo(450, 233); g.stroke();
    }), -3.4, 0.016, -9.25); pm.rotation.x = -PI / 2;

    // sleeper: a blanket shaped over a body, face covered
    const g = new T.PlaneGeometry(1.04, 1.75, 40, 70), p = g.attributes.position;
    const bump = (u, v, cv, ru, rv, h) => h * Math.sqrt(Math.max(0, 1 - (u / ru) ** 2 - ((v - cv) / rv) ** 2));
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i), v = 1.05 - p.getY(i);
      const body = Math.max(bump(u, v, 0.4, 0.17, 0.2, 0.24), bump(u, v, 0.75, 0.34, 0.3, 0.27), bump(u, v, 1.12, 0.28, 0.35, 0.23), bump(u, v, 1.5, 0.18, 0.3, 0.14), bump(u, v, 1.74, 0.22, 0.15, 0.2));
      const y = 0.6 + body + 0.012 * Math.sin(u * 19 + v * 11) - Math.max(0, Math.abs(u) - 0.4) * 1.6;
      p.setXYZ(i, u, y, v);
    }
    g.computeVertexNormals();
    const sleeper = add(scene, g, mat('#6d3f4f', { side: T.DoubleSide }), 4.45, 0, -9.97);
    RM.anim.push((t) => { sleeper.scale.y = 1 + 0.008 * Math.sin(t * 1.6); });
    hot(scene, 1.0, 0.45, 1.7, 4.45, 0.8, -8.95, () => toast('“Please don’t disturb, let me sleep. You explore the rest of the room.”'));

    // robotics table
    const tb = new T.Group(); tb.position.set(2.2, 0, -9.6); scene.add(tb);
    box(tb, 1.0, 0.05, 0.6, '#8a6a44', 0, 0.62, 0);
    [-0.44, 0.44].forEach((a) => [-0.24, 0.24].forEach((b) => box(tb, 0.05, 0.6, 0.05, '#4a3322', a, 0.3, b)));
    [['Arduino UNO', '#0c7c86', -0.28, -0.08, 0.24, 0.17, 0.3], ['ESP32', '#1b1d22', 0.12, 0.1, 0.18, 0.09, -0.4], ['L298N', '#a3242a', 0.3, -0.14, 0.14, 0.13, 0.15]].forEach((b) => {
      const k = new T.Group(); k.position.set(b[2], 0.66, b[3]); k.rotation.y = b[6]; tb.add(k); box(k, b[4], 0.02, b[5], b[1], 0, 0, 0);
      label(k, b[0], b[4] * 0.9, b[5] * 0.4, b[1], '#ffffff', 0, 0.012, 0).rotation.x = -PI / 2;
    });
    ['#c22', '#e8c020', '#1b6ac9', '#2a9a4a', '#222'].forEach((c, i) => {
      const a = -0.35 + i * 0.13, pts = [new T.Vector3(a, 0.655, 0.22), new T.Vector3(a + 0.1, 0.7, 0.05 - i * 0.03), new T.Vector3(a + 0.22 - i * 0.05, 0.655, 0.18)];
      add(tb, new T.TubeGeometry(new T.CatmullRomCurve3(pts), 16, 0.005, 6), mat(c), 0, 0, 0);
    });
    for (let i = 0; i < 5; i++) cyl(tb, 0.018, 0.05, i % 2 ? '#2a3a8a' : '#222228', -0.05 + i * 0.05, 0.67, -0.2 + (i % 2) * 0.04);
    ['#e33', '#3c3', '#ee3'].forEach((c, i) => cyl(tb, 0.012, 0.025, c, 0.34 + i * 0.04, 0.66, 0.2));

    // dustbin with squashed exam papers, snack wrappers
    add(scene, new T.CylinderGeometry(0.19, 0.15, 0.42, 20, 1, true), mat('#59616b', { side: T.DoubleSide, metalness: 0.5 }), 4.5, 0.21, -2.6);
    const ball = (px, py, pz, r) => { const b = add(scene, new T.IcosahedronGeometry(r, 1), mat('#e9e4d4', { flatShading: true }), px, py, pz); b.rotation.set(px * 9, pz * 7, r * 40); b.scale.y = 0.75; };
    ball(4.46, 0.38, -2.63, 0.1); ball(4.56, 0.42, -2.55, 0.08); ball(4.5, 0.36, -2.52, 0.09); ball(4.15, 0.06, -2.35, 0.075);
    hot(scene, 0.5, 0.55, 0.5, 4.5, 0.3, -2.6, showPaper);
    [[3.5, -7.6], [3.2, -8.4], [3.7, -3.2], [2.9, -5], [1.6, -8.7], [3.9, -6.6], [-1.8, -3.4]].forEach((s, i) => {
      const w = box(scene, 0.17, 0.012, 0.11, ['#d62f2f', '#f2b705', '#2463c4', '#2e9e55'][i % 4], s[0], 0.025, s[1], i * 1.9); w.material.metalness = 0.6; w.material.roughness = 0.35; w.rotation.z = 0.08;
    });
  }

  /* ---------- movement ---------- */
  const WALK = [[-4.5, 4.5, 0.5, 9.5], [-0.3, 0.3, -0.8, 0.8], [-4.6, 4.6, -9.6, -0.5], [-5.8, -4.4, -5.5, -4.5], [-13, -5.6, -16, 4]];
  const SOLID = [[3.7, 5, -10, -7.8], [3.9, 5, -5.2, -3.2], [3, 3.55, -4.4, -3.8], [-1.3, 1.3, -10, -9.3], [-5, -4.4, -9.4, -7.8], [1.6, 2.8, -10, -9.15], [4.2, 4.8, -2.9, -2.3], [-5, -3.5, -1, 0], [-4.6, -4, -2.9, -2.3]];
  const inside = (r, a, b) => a >= r[0] && a <= r[1] && b >= r[2] && b <= r[3];
  const free = (a, b) => WALK.some((r) => inside(r, a, b)) && !SOLID.some((r) => inside(r, a, b));

  const TURN = 2.3, WALK_SPEED = 2.9; // sensitivity: raise TURN for faster turning
  let ren, vx = 0, vz = 0, vt = 0, sy = 0, bob = 0, joy = null, jx = 0, jy = 0, shadowT = 3;
  const $ = (s) => document.querySelector(s);
  // joystick response: small dead zone, fine control near the centre, full speed at the edge
  const curve = (v, pow) => Math.sign(v) * Math.pow(Math.max(0, Math.abs(v) - 0.1) / 0.9, pow);

  function controls() {
    const cv = $('#scene'), pad = $('#joy'), knob = pad.firstElementChild, ray = new T.Raycaster(), m = new T.Vector2();
    function use(cx, cy) {
      if (z > 0) return;
      m.set(cx / innerWidth * 2 - 1, 1 - cy / innerHeight * 2); ray.setFromCamera(m, cam);
      const h = ray.intersectObjects(hits)[0]; if (!h) return;
      if (h.distance > 8) return toast('Walk a little closer');
      if (document.exitPointerLock) document.exitPointerLock();
      h.object.userData.fn();
    }
    const move = (e) => {
      const r = pad.getBoundingClientRect(), R = r.width * 0.4;
      const dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2, k = Math.max(R, Math.hypot(dx, dy));
      jx = dx / k; jy = dy / k; knob.style.transform = 'translate(' + jx * R + 'px,' + jy * R + 'px)';
    };
    const release = () => { joy = null; jx = jy = 0; knob.style.transform = ''; };
    pad.addEventListener('pointerdown', (e) => { if (joy !== null) return; e.preventDefault(); joy = e.pointerId; pad.setPointerCapture(joy); move(e); });
    pad.addEventListener('pointermove', (e) => { if (e.pointerId === joy) move(e); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((n) => pad.addEventListener(n, (e) => { if (e.pointerId === joy) release(); }));
    // tap or click a glowing dot to interact
    cv.addEventListener('click', (e) => use(e.clientX, e.clientY));
    const MAP = { KeyW: 'f', KeyS: 'b', KeyA: 'l', KeyD: 'r' };
    addEventListener('keydown', (e) => { if (e.code === 'Escape') $('#pop').className = ''; if (MAP[e.code]) { keys[MAP[e.code]] = 1; e.preventDefault(); } });
    addEventListener('keyup', (e) => { if (MAP[e.code]) keys[MAP[e.code]] = 0; });
    addEventListener('blur', () => { for (const k in keys) keys[k] = 0; release(); });
    $('#quick').onclick = quickView; $('#quick2').onclick = quickView;
    $('#close').onclick = () => { $('#pop').className = ''; };
    $('#enter').onclick = () => {
      $('#start').remove(); started = true; t0 = performance.now(); pad.style.display = 'block'; $('#quick2').style.display = 'block';
      const A = window.AudioContext || window.webkitAudioContext; if (A) { audio = new A(); audio.resume(); }
    };
  }

  /* ---------- light follows the visitor's clock (test with ?time=morning|day|evening|night) ---------- */
  //           sun colour, sun, sky light, ambient, lamps, exposure, sky tint
  const TIMES = {
    morning: [0xffd9b0, 1.2, 0xcfe0ff, 0.4, 0.45, 1.0, 0xfff0f0],
    day:     [0xfff4e0, 1.3, 0xd8e8ff, 0.5, 0.25, 0.95, 0xd8ecff],
    evening: [0xff9a55, 1.1, 0xaab0d0, 0.28, 0.6, 0.95, 0xffffff],
    night:   [0x7f9cff, 0.3, 0x6a7cb0, 0.2, 0.7, 1.0, 0x26304f]
  };
  function lighting(scene) {
    const h = new Date().getHours(), q = new URLSearchParams(location.search).get('time');
    const n = TIMES[q] ? q : h >= 5 && h < 11 ? 'morning' : h >= 11 && h < 16 ? 'day' : h >= 16 && h < 19 ? 'evening' : 'night';
    const [sunC, sunI, skyC, amb, lamp, exp, tint] = TIMES[n], col = (c) => new T.Color(c).convertSRGBToLinear();
    W.sun.color.copy(col(sunC)); W.sun.intensity = sunI; ren.toneMappingExposure = exp;
    W.pendant.base = 1.5 * lamp; W.sconce.base = 1.7 * lamp; W.hallK = 4 * lamp; W.boardK = 0.9 * lamp;
    scene.traverse((o) => {
      if (o.isHemisphereLight) { o.color.copy(col(skyC)); o.intensity = amb; }
      const m = o.material; if (!m) return;
      if (m.uniforms && m.uniforms.uTint) m.uniforms.uTint.value.set(tint);
      if (o === W.dome || (o.geometry.parameters && o.geometry.parameters.width >= 260 && m.isMeshBasicMaterial)) m.color.multiply(new T.Color(tint));
      if (o.isSprite && o.scale.x > 50) { m.color.set(n === 'night' ? 0xcdd8ff : sunC); if (n === 'night') m.opacity *= 0.4; }
    });
  }

  function alarm() {
    if (!started) return;
    const now = performance.now(), n = Math.floor((now - t0) / 120000);
    if (n > ringN) { ringN = n; ringEnd = now + 10000; toast('Phone alarm! Tap the phone on the table to stop it.'); }
    const on = now < ringEnd;
    phone.rotation.y = on ? Math.sin(now * 0.09) * 0.12 : 0;
    scr.material.emissive.setHex(on && now % 600 < 300 ? 0x66ccff : 0x000000);
    if (on && audio && now > beepAt) {
      beepAt = now + 700;
      [0, 0.18, 0.36].forEach((d) => { const o = audio.createOscillator(), g = audio.createGain(), s = audio.currentTime + d; o.frequency.value = 1180; g.gain.setValueAtTime(0.08, s); g.gain.exponentialRampToValueAtTime(0.001, s + 0.12); o.connect(g); g.connect(audio.destination); o.start(s); o.stop(s + 0.13); });
    }
  }

  RM.game = {
    init(scene, camera, world, renderer) {
      window.__hits = hits; cam = camera; W = world; ren = renderer; build(scene); lighting(scene); controls();
      ren.shadowMap.autoUpdate = false; // shadows redraw only when something moves: much smoother
    },
    update(dt) {
      const ease = (r) => 1 - Math.exp(-dt * r);
      let f = 0, turn = 0;
      if (started && !$('#pop').className) {
        f = Math.max(-1, Math.min(1, (keys.f || 0) - (keys.b || 0) - curve(jy, 1.2)));
        turn = Math.max(-1, Math.min(1, (keys.l || 0) - (keys.r || 0) - curve(jx, 1.6)));
      }
      vt += (turn * TURN - vt) * ease(14); yaw += vt * dt;
      const v = f * (x < -5.6 ? 4 : WALK_SPEED);
      vx += (-Math.sin(yaw) * v - vx) * ease(10);
      vz += (-Math.cos(yaw) * v - vz) * ease(10);
      // guide the visitor into the doorway so the frame does not block them
      if (f && Math.abs(z) < 1.1 && Math.abs(x) < 1.2) x -= x * ease(4);
      if (free(x + vx * dt, z)) x += vx * dt; else vx = 0;
      if (free(x, z + vz * dt)) z += vz * dt; else vz = 0;
      const speed = Math.hypot(vx, vz); bob += speed * dt * 3.2;
      sy += (yaw - sy) * ease(28);
      cam.position.set(x, (x < -5.6 ? 1.45 : 1.6) + Math.sin(bob) * 0.012 * Math.min(1, speed), z); cam.rotation.set(-0.07, sy, 0);
      const k = ease(3);
      let moving = false;
      if (Math.abs(x) < 1.6 && Math.abs(z) < 3.2 && W.door.rotation.y < 1.77) { W.door.rotation.y += (1.78 - W.door.rotation.y) * k; moving = true; }
      if (x < -2.8 && Math.abs(z + 5) < 1.6 && W.sashL.rotation.y < 1.54) { W.sashL.rotation.y += (1.55 - W.sashL.rotation.y) * k; W.sashR.rotation.y = -W.sashL.rotation.y; moving = true; }
      if (moving || shadowT > 0) { ren.shadowMap.needsUpdate = true; shadowT -= dt; }
      alarm();
    }
  };
})();
