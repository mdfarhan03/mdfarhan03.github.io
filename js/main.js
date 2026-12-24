/* ============================================================
   Main - renderer, scroll-driven camera, flicker, captions
   ============================================================ */
(function () {
  'use strict';
  const T = THREE, RM = window.RM, C = window.CONFIG;
  const $ = (s) => document.querySelector(s);
  const loader = $('#loader'), loadMsg = $('#load-msg');

  const q = new URLSearchParams(location.search);
  const debugP = q.has('p') ? parseFloat(q.get('p')) : null;
  const lowQ = q.has('low');

  /* ---------- camera path (scroll progress 0..1) ----------
     t: progress, p: position, yaw: turn (negative = turn right), pitch, fov
     Identical consecutive keys = the camera rests there.                */
  const PI = Math.PI;
  const KEYS = [
    { t: 0.00, p: [0, 1.62, 7.6], yaw: 0, pitch: 0.00, fov: 50 },   // hallway, facing the door
    { t: 0.08, p: [0, 1.62, 7.1], yaw: 0, pitch: 0.01, fov: 50 },
    { t: 0.20, p: [0, 1.62, 3.4], yaw: 0, pitch: 0.02, fov: 52 },   // door swings open meanwhile
    { t: 0.30, p: [0, 1.60, -0.6], yaw: 0, pitch: 0.00, fov: 56 },  // crossing the threshold
    { t: 0.38, p: [0, 1.60, -3.7], yaw: 0, pitch: 0.03, fov: 58 },
    { t: 0.47, p: [0, 1.60, -4.0], yaw: 0, pitch: 0.05, fov: 58 },  // achievements wall
    { t: 0.53, p: [1.4, 1.50, -5.9], yaw: -0.80, pitch: -0.17, fov: 54 }, // the bed
    { t: 0.59, p: [1.6, 1.50, -5.8], yaw: -0.80, pitch: -0.17, fov: 54 },
    { t: 0.65, p: [1.9, 1.42, -4.1], yaw: -1.57, pitch: -0.30, fov: 48 }, // the desk + laptop
    { t: 0.73, p: [2.0, 1.42, -4.1], yaw: -1.57, pitch: -0.30, fov: 46 },
    { t: 0.765, p: [0, 1.60, -5.0], yaw: -PI, pitch: 0.02, fov: 58 },     // fast turn -> entrance wall
    { t: 0.82, p: [0, 1.60, -5.0], yaw: -PI, pitch: 0.02, fov: 58 },
    { t: 0.855, p: [0, 1.60, -5.0], yaw: -1.5 * PI, pitch: 0.0, fov: 56 }, // fast turn -> window wall
    { t: 0.90, p: [0, 1.60, -4.9], yaw: -1.5 * PI, pitch: 0.0, fov: 56 },
    { t: 0.935, p: [-3.8, 1.55, -4.9], yaw: -1.5 * PI, pitch: 0.0, fov: 55 }, // towards the window
    { t: 0.965, p: [-7.0, 1.55, -6.0], yaw: -1.5 * PI - 0.06, pitch: 0.0, fov: 52 }, // out onto the sand
    { t: 1.00, p: [-8.8, 1.45, -9.0], yaw: -1.5 * PI - 0.27, pitch: 0.01, fov: 44 }  // focus on the board
  ];
  const ease = (u) => u * u * (3 - 2 * u);
  const smooth = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };

  const CAPTIONS = [
    { id: 'achievements', a: 0.40, b: 0.50 },
    { id: 'bed', a: 0.53, b: 0.61 },
    { id: 'desk', a: 0.645, b: 0.74 },
    { id: 'about', a: 0.785, b: 0.845 },
    { id: 'window', a: 0.885, b: 0.95 }
  ];
  const CHAPTERS = [['The door', 0.0], ['Achievements', 0.43], ['The bed', 0.56], ['The desk', 0.69], ['About me', 0.81], ['The window', 0.91], ['The beach', 1.0]];

  let renderer, scene, camera, W, cur = 0, last = 0, mx = 0, my = 0, smx = 0, smy = 0, lastScreen = 0;
  const camPos = new T.Vector3();

  function aspectFov(f) { const a = innerWidth / innerHeight; return a < 1.5 ? Math.min(95, f * Math.pow(1.5 / a, 0.85)) : f; }

  function sampleCam(p) {
    let i = 0; while (i < KEYS.length - 2 && p > KEYS[i + 1].t) i++;
    const a = KEYS[i], b = KEYS[i + 1], u = ease(Math.min(1, Math.max(0, (p - a.t) / (b.t - a.t))));
    const l = (x, y) => x + (y - x) * u;
    return { x: l(a.p[0], b.p[0]), y: l(a.p[1], b.p[1]), z: l(a.p[2], b.p[2]), yaw: l(a.yaw, b.yaw), pitch: l(a.pitch, b.pitch), fov: l(a.fov, b.fov) };
  }

  function flicker(t, wild) {
    const n = Math.sin(t * 37) * 0.5 + Math.sin(t * 91 + 1.3) * 0.3 + Math.sin(t * 13) * 0.2;
    let f = 0.9 + 0.07 * n;
    const k = Math.sin(t * 0.9) + Math.sin(t * 2.3 + 2.0) + Math.sin(t * 0.37 + 4);
    if (k > (wild ? 1.3 : 2.1)) f *= 0.18 + 0.5 * Math.abs(Math.sin(t * (wild ? 55 : 40)));
    return f;
  }

  function init() {
    renderer = new T.WebGLRenderer({ canvas: $('#scene'), antialias: !lowQ, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lowQ ? 1 : 1.35));
    renderer.setSize(innerWidth, innerHeight);
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.2;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    RM.maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    scene = new T.Scene();
    camera = new T.PerspectiveCamera(50, innerWidth / innerHeight, 0.05, 3000); camera.rotation.order = 'YXZ';
    W = RM.buildWorld(scene, renderer); window.__scene = scene; window.__cam = camera;
    RM.game.init(scene, camera, W, renderer);
    onScroll(); cur = debugP !== null ? debugP : progress();
    window.addEventListener('resize', onResize); window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('mousemove', (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; });
    requestAnimationFrame(frame);
    setTimeout(() => { loader.classList.add('done'); }, 250);
  }

  function progress() { const m = document.documentElement.scrollHeight - innerHeight; return m > 0 ? Math.min(1, Math.max(0, scrollY / m)) : 0; }
  function onResize() { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
  function onScroll() { const p = progress(); const bar = $('#bar'); if (bar) bar.style.transform = 'scaleY(' + p + ')'; }

  function frame(now) {
    const t = now / 1000, dt = Math.min(0.05, Math.max(0.001, t - last)); last = t;
    cur = 0.65; // walk mode: keeps the laptop screen live
    const fv = aspectFov(58); if (Math.abs(camera.fov - fv) > 0.01) { camera.fov = fv; camera.updateProjectionMatrix(); }
    RM.game.update(dt);
    // flickering lights
    const f1 = flicker(t, false), f2 = flicker(t + 7.3, false);
    W.pendant.light.intensity = W.pendant.base * f1; W.pendant.bulbMat.color.setRGB(1, 0.85, 0.6).multiplyScalar(3.2 * (0.3 + 0.7 * f1)); W.pendant.glow.material.opacity = 0.75 * f1;
    W.pendant.group.rotation.z = Math.sin(t * 0.7) * 0.012; W.pendant.group.rotation.x = Math.cos(t * 0.5) * 0.01;
    W.sconce.light.intensity = W.sconce.base * f2; W.sconce.bulbMat.color.setRGB(1, 0.88, 0.65).multiplyScalar(3.0 * (0.2 + 0.8 * f2)); W.sconce.glow.material.opacity = 0.8 * f2;
    W.hallSpot.intensity = (W.hallK || 4) * (0.93 + 0.07 * f2);
    W.laptop.userData.light.intensity = 0.55 * (0.9 + 0.1 * Math.sin(t * 9));
    // board fill light only matters at the end
    W.boardFill.intensity = W.boardK;
    // laptop screen (only when visible)
    if (cur > 0.5 && cur < 0.78 && t - lastScreen > 0.07) { lastScreen = t; RM.P.drawScreen(W.laptop.userData.ctx, t); W.laptop.userData.tex.needsUpdate = true; }
    for (let i = 0; i < RM.anim.length; i++) RM.anim[i](t, dt);
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }

  /* ---------- HUD ---------- */
  function buildHud() {
    const cap = $('#captions');
    CAPTIONS.forEach((c) => {
      const d = C.captions[c.id], el = document.createElement('div'); el.className = 'cap'; el.id = 'cap-' + c.id;
      el.innerHTML = '<div class="eyebrow">' + d.eyebrow + '</div><h2>' + d.title + '</h2><p>' + d.text + '</p>' + (d.chips ? '<div class="chips">' + d.chips.map((x) => '<span>' + x + '</span>').join('') + '</div>' : '');
      cap.appendChild(el); c.el = el;
    });
    const nav = $('#nav');
    CHAPTERS.forEach((c) => {
      const b = document.createElement('button'); b.title = c[0]; b.setAttribute('aria-label', c[0]); b.innerHTML = '<i></i><span>' + c[0] + '</span>';
      b.addEventListener('click', () => { const m = document.documentElement.scrollHeight - innerHeight; window.scrollTo({ top: m * c[1], behavior: 'smooth' }); });
      nav.appendChild(b); c.el = b;
    });
  }
  function updateHud(p) {
    CAPTIONS.forEach((c) => { const on = p > c.a && p < c.b; c.el.classList.toggle('on', on); });
    CHAPTERS.forEach((c, i) => { const nx = CHAPTERS[i + 1] ? CHAPTERS[i + 1][1] : 2; c.el.classList.toggle('active', p >= c[1] - 0.05 && p < nx - 0.05); });
    const hint = $('#hint'); if (hint) hint.classList.toggle('hide', p > 0.035);
    const end = $('#end'); if (end) end.classList.toggle('on', p > 0.975);
  }

  function startGrain() {
    const g = $('#grain'), x = g.getContext('2d'); g.width = g.height = 160;
    function draw() { const im = x.createImageData(160, 160), d = im.data; for (let i = 0; i < d.length; i += 4) { const v = Math.random() * 255; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; } x.putImageData(im, 0, 0); }
    draw(); setInterval(draw, 110);
  }

  /* ---------- boot ---------- */
  function boot() {
    const fonts = ['700 40px Cinzel', '500 40px Caveat', '40px "Permanent Marker"', '40px "Special Elite"'];
    const fontsReady = Promise.all(fonts.map((f) => document.fonts.load(f).catch(() => null)));
    const timeout = new Promise((r) => setTimeout(r, 2500));
    Promise.race([fontsReady, timeout]).then(() => {
      loadMsg.textContent = 'Building the room…';
      requestAnimationFrame(() => requestAnimationFrame(() => {
        try { init(); } catch (e) {
          console.error(e);
          loadMsg.textContent = 'Could not start 3D - please try a recent Chrome / Edge / Firefox with WebGL enabled.';
          $('#loader').classList.add('error');
        }
      }));
    });
  }
  boot();
  window.__RM = { get cur() { return cur; } };
})();
