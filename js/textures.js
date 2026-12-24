/* ============================================================
   Procedural textures - every surface in the room is painted
   at runtime on <canvas>, so there are no image files at all.
   ============================================================ */
(function () {
  'use strict';
  const RM = (window.RM = window.RM || {});
  const TAU = Math.PI * 2;

  RM.F = {
    title: 'Cinzel, Georgia, serif',
    hand: 'Caveat, "Segoe Print", "Comic Sans MS", cursive',
    marker: '"Permanent Marker", Impact, "Comic Sans MS", cursive',
    type: '"Special Elite", "Courier New", monospace',
    sans: '"Segoe UI", Tahoma, Arial, sans-serif'
  };

  RM.rng = function (seed) {
    let s = (Math.floor(seed * 9301 + 49297) >>> 0) || 1;
    return function () {
      s ^= s << 13; s >>>= 0;
      s ^= s >>> 17;
      s ^= s << 5; s >>>= 0;
      return s / 4294967296;
    };
  };

  const mkc = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  RM.mkc = mkc;
  const rgb = (c, a) => a === undefined
    ? 'rgb(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ')'
    : 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + a + ')';
  const add = (c, d) => [c[0] + d, c[1] + d, c[2] + d];
  RM.rgb = rgb;

  RM.tex = function (c, o) {
    o = o || {};
    const t = new THREE.CanvasTexture(c);
    if (!o.linear) t.encoding = THREE.sRGBEncoding;
    t.anisotropy = RM.maxAniso || 4;
    if (o.repeat) {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(o.repeat[0], o.repeat[1]);
    }
    return t;
  };

  function blob(cx, cy, rx, ry, rand, pts) {
    pts = pts || 14;
    const p = new Path2D();
    for (let i = 0; i <= pts; i++) {
      const a = (i / pts) * TAU, k = 0.72 + rand() * 0.5;
      const x = cx + Math.cos(a) * rx * k, y = cy + Math.sin(a) * ry * k;
      i ? p.lineTo(x, y) : p.moveTo(x, y);
    }
    p.closePath();
    return p;
  }

  function speckle(x, w, h, rand, n, a, size) {
    for (let i = 0; i < n; i++) {
      x.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,' + (a * rand()) + ')' : 'rgba(0,0,0,' + (a * rand()) + ')';
      x.fillRect(rand() * w, rand() * h, size * rand() + 0.6, size * rand() + 0.6);
    }
  }

  function crack(x, rand, sx, sy, len, lw, col) {
    x.strokeStyle = col; x.lineWidth = lw; x.beginPath(); x.moveTo(sx, sy);
    let a = Math.PI / 2 + (rand() - 0.5) * 1.2;
    for (let i = 0; i < len; i++) {
      a += (rand() - 0.5) * 0.9;
      sx += Math.cos(a) * 8; sy += Math.sin(a) * 8;
      x.lineTo(sx, sy);
      if (rand() < 0.07) crack(x, rand, sx, sy, (len / 3) | 0, lw * 0.7, col);
    }
    x.stroke();
  }

  function softBlotch(x, rand, w, h, n, col, aMax, rMin, rMax) {
    for (let i = 0; i < n; i++) {
      const cx = rand() * w, cy = rand() * h, r = rMin + rand() * (rMax - rMin);
      const g = x.createRadialGradient(cx, cy, 0, cx, cy, r);
      g.addColorStop(0, rgb(col, aMax * rand())); g.addColorStop(1, rgb(col, 0));
      x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2);
    }
  }

  function wrapText(x, text, cx, y, maxW, lh) {
    const words = text.split(' '); let line = '';
    for (const w of words) {
      const t = line ? line + ' ' + w : w;
      if (x.measureText(t).width > maxW && line) { x.fillText(line, cx, y); y += lh; line = w; } else line = t;
    }
    if (line) { x.fillText(line, cx, y); y += lh; }
    return y;
  }
  RM.wrapText = wrapText;

  /* ---------- painted plank wall (hallway) ---------- */
  RM.planks = function (o) {
    const w = o.w || 2048, h = o.h || 1024, rows = o.rows || 16, base = o.base || [70, 80, 90];
    const vary = o.vary || 12, rand = RM.rng(o.seed || 1);
    const c = mkc(w, h), x = c.getContext('2d'), b = mkc(w, h), bx = b.getContext('2d');
    x.fillStyle = rgb(base); x.fillRect(0, 0, w, h);
    bx.fillStyle = '#808080'; bx.fillRect(0, 0, w, h);
    const rh = h / rows;
    for (let r = 0; r < rows; r++) {
      const y0 = r * rh;
      let xs = -rand() * 300;
      while (xs < w) {
        const len = w * (0.2 + rand() * 0.45), d = (rand() - 0.5) * 2 * vary;
        x.fillStyle = rgb(add(base, d)); x.fillRect(xs, y0, len, rh);
        x.fillStyle = 'rgba(0,0,0,.4)'; x.fillRect(xs, y0, 2, rh);
        bx.fillStyle = '#303030'; bx.fillRect(xs, y0, 2, rh);
        xs += len;
      }
      for (let i = 0; i < 16; i++) {
        const gy = y0 + rand() * rh, gx = rand() * w, gl = 80 + rand() * 500;
        x.strokeStyle = rand() > 0.5 ? 'rgba(0,0,0,' + (0.05 + rand() * 0.08) + ')' : 'rgba(255,255,255,' + (0.03 + rand() * 0.05) + ')';
        x.lineWidth = 0.6 + rand() * 1.4; x.beginPath(); x.moveTo(gx, gy);
        x.quadraticCurveTo(gx + gl / 2, gy + (rand() - 0.5) * 3, gx + gl, gy + (rand() - 0.5) * 2); x.stroke();
      }
      x.fillStyle = 'rgba(0,0,0,.42)'; x.fillRect(0, y0, w, Math.max(2, rh * 0.05));
      x.fillStyle = 'rgba(255,255,255,.06)'; x.fillRect(0, y0 + rh * 0.07, w, 2);
      bx.fillStyle = '#202020'; bx.fillRect(0, y0, w, Math.max(2, rh * 0.07));
      bx.fillStyle = '#a0a0a0'; bx.fillRect(0, y0 + rh * 0.07, w, 2);
    }
    if (o.peel !== false) {
      const wood = o.wood || [110, 86, 62], n = Math.round((o.peelCount || 45) * 0.6);
      for (let i = 0; i < n; i++) {
        const cx = rand() * w, cy = rand() * h, rx = 20 + rand() * 110, ry = 4 + rand() * 10;
        const p = blob(cx, cy, rx, ry, rand, 16);
        x.fillStyle = rgb(wood, 0.4 + rand() * 0.25); x.fill(p);
        x.strokeStyle = rgb(add(base, 45), 0.55); x.lineWidth = 2; x.stroke(p);
        bx.fillStyle = '#4a4a4a'; bx.fill(p); bx.strokeStyle = '#c8c8c8'; bx.lineWidth = 2; bx.stroke(p);
      }
    }
    softBlotch(x, rand, w, h, 14, [0, 0, 0], 0.3, 120, 380);
    const g = x.createLinearGradient(0, 0, 0, h * 0.35); g.addColorStop(0, 'rgba(0,0,0,.45)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.fillRect(0, 0, w, h * 0.35);
    speckle(x, w, h, rand, 5000, 0.1, 2);
    return { map: RM.tex(c), bump: RM.tex(b, { linear: true }) };
  };

  /* ---------- plaster helper ---------- */
  function drawPlaster(x, bx, w, h, base, rand, o) {
    x.fillStyle = rgb(base); x.fillRect(0, 0, w, h);
    bx.fillStyle = '#808080'; bx.fillRect(0, 0, w, h);
    softBlotch(x, rand, w, h, 90, [255, 250, 235], 0.1, 60, 260);
    softBlotch(x, rand, w, h, 90, [60, 45, 30], 0.12, 60, 260);
    softBlotch(x, rand, w, h, 10, [70, 55, 30], 0.3, 120, 320);
    const top = x.createLinearGradient(0, 0, 0, h * 0.5); top.addColorStop(0, 'rgba(25,18,10,.5)'); top.addColorStop(1, 'rgba(25,18,10,0)');
    x.fillStyle = top; x.fillRect(0, 0, w, h * 0.5);
    for (let i = 0; i < 14; i++) {
      const sx = rand() * w, sl = 100 + rand() * (h * 0.7);
      const g = x.createLinearGradient(0, 0, 0, sl); g.addColorStop(0, 'rgba(60,45,25,.16)'); g.addColorStop(1, 'rgba(60,45,25,0)');
      x.save(); x.translate(sx, 0); x.fillStyle = g; x.fillRect(0, 0, 10 + rand() * 30, sl); x.restore();
    }
    for (let i = 0; i < (o && o.cracks || 8); i++) {
      const sx = rand() * w, sy = rand() * h * 0.5;
      crack(x, rand, sx, sy, 14 + rand() * 18, 1.1, 'rgba(30,22,14,.5)');
      crack(bx, rand, sx, sy, 14, 1.2, '#666666');
    }
    speckle(x, w, h, rand, 2500, 0.05, 1.6);
    speckle(bx, w, h, rand, 1500, 0.05, 1.6);
  }

  function brickPatch(x, bx, cx, cy, rx, ry, rand, ppm) {
    const p = blob(cx, cy, rx, ry, rand, 20);
    x.save(); bx.save(); x.clip(p); bx.clip(p);
    const bh = 0.075 * ppm, bw = 0.23 * ppm;
    x.fillStyle = 'rgb(138,128,112)'; x.fillRect(cx - rx * 1.6, cy - ry * 1.6, rx * 3.2, ry * 3.2);
    bx.fillStyle = '#505050'; bx.fillRect(cx - rx * 1.6, cy - ry * 1.6, rx * 3.2, ry * 3.2);
    let row = 0;
    for (let yy = cy - ry * 1.6; yy < cy + ry * 1.6; yy += bh, row++) {
      const off = (row % 2) * bw * 0.5;
      for (let xx = cx - rx * 1.6 - off; xx < cx + rx * 1.6; xx += bw) {
        const v = (rand() - 0.5) * 40;
        x.fillStyle = 'rgb(' + (140 + v) + ',' + (72 + v * 0.5) + ',' + (52 + v * 0.4) + ')';
        x.fillRect(xx + 1.5, yy + 1.5, bw - 3, bh - 3);
        bx.fillStyle = '#b4b4b4'; bx.fillRect(xx + 1.5, yy + 1.5, bw - 3, bh - 3);
      }
    }
    x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 6; x.stroke(p);
    bx.strokeStyle = '#505050'; bx.lineWidth = 6; bx.stroke(p);
    x.restore(); bx.restore();
    x.strokeStyle = 'rgba(232,222,200,.5)'; x.lineWidth = 3; x.stroke(p);
  }

  /* ---------- room wall: aged plaster + wainscot ---------- */
  RM.roomWall = function (o) {
    const w = o.w || 2048, W = o.worldW || 10, H = o.worldH || 3.4;
    const h = Math.round(w * H / W), ppm = w / W, rand = RM.rng(o.seed || 3);
    const c = mkc(w, h), x = c.getContext('2d'), b = mkc(w, h), bx = b.getContext('2d');
    const wain = o.wain || [58, 84, 88], plast = o.plaster || [196, 181, 150];
    const wy = h - 1.05 * ppm;
    x.save(); x.beginPath(); x.rect(0, 0, w, wy); x.clip(); bx.save(); bx.beginPath(); bx.rect(0, 0, w, wy); bx.clip();
    drawPlaster(x, bx, w, wy, plast, rand, { cracks: o.cracks });
    const nb = o.bricks === undefined ? 4 : o.bricks;
    for (let i = 0; i < nb; i++) {
      const edge = rand();
      brickPatch(x, bx, edge < 0.5 ? rand() * w : (edge < 0.75 ? 0 : w), 40 + rand() * (wy - 120), 80 + rand() * 150, 50 + rand() * 100, rand, ppm);
    }
    x.restore(); bx.restore();
    // wainscot
    x.fillStyle = rgb(wain); x.fillRect(0, wy, w, h - wy);
    bx.fillStyle = '#808080'; bx.fillRect(0, wy, w, h - wy);
    const sw = 0.12 * ppm;
    for (let xx = 0, i = 0; xx < w; xx += sw, i++) {
      const d = (rand() - 0.5) * 16;
      x.fillStyle = rgb(add(wain, d)); x.fillRect(xx, wy, sw, h - wy);
      x.fillStyle = 'rgba(0,0,0,.55)'; x.fillRect(xx, wy, 2.5, h - wy);
      x.fillStyle = 'rgba(255,255,255,.08)'; x.fillRect(xx + 3, wy, 1.5, h - wy);
      bx.fillStyle = '#2c2c2c'; bx.fillRect(xx, wy, 3, h - wy);
      for (let k = 0; k < 6; k++) {
        const gx = xx + 6 + rand() * (sw - 10), gy = wy + rand() * (h - wy), gl = 40 + rand() * 160;
        x.strokeStyle = 'rgba(0,0,0,' + (0.06 + rand() * 0.07) + ')'; x.lineWidth = 1;
        x.beginPath(); x.moveTo(gx, gy); x.lineTo(gx + (rand() - 0.5) * 3, gy + gl); x.stroke();
      }
    }
    for (let i = 0; i < 16; i++) {
      const p = blob(rand() * w, wy + rand() * (h - wy), 10 + rand() * 26, 14 + rand() * 40, rand, 12);
      x.fillStyle = 'rgba(112,88,62,' + (0.3 + rand() * 0.3) + ')'; x.fill(p);
      bx.fillStyle = '#707070'; bx.fill(p);
    }
    softBlotch(x, rand, w, h, 18, [0, 0, 0], 0.28, 80, 220);
    const rail = 0.09 * ppm;
    const rg = x.createLinearGradient(0, wy - rail * 0.3, 0, wy + rail); rg.addColorStop(0, rgb(add(wain, 38))); rg.addColorStop(1, rgb(add(wain, -6)));
    x.fillStyle = rg; x.fillRect(0, wy - rail * 0.3, w, rail * 1.3);
    x.fillStyle = 'rgba(0,0,0,.6)'; x.fillRect(0, wy + rail, w, 4);
    x.fillStyle = 'rgba(0,0,0,.4)'; x.fillRect(0, wy - rail * 0.3 - 3, w, 3);
    bx.fillStyle = '#d0d0d0'; bx.fillRect(0, wy - rail * 0.3, w, rail * 1.3);
    // skirting
    const sk = 0.13 * ppm;
    x.fillStyle = rgb(add(wain, -22)); x.fillRect(0, h - sk, w, sk);
    x.fillStyle = 'rgba(255,255,255,.1)'; x.fillRect(0, h - sk, w, 3);
    x.fillStyle = 'rgba(0,0,0,.45)'; x.fillRect(0, h - sk - 3, w, 3);
    bx.fillStyle = '#c0c0c0'; bx.fillRect(0, h - sk, w, sk);
    speckle(x, w, h, rand, 2500, 0.06, 1.6);
    return { map: RM.tex(c), bump: RM.tex(b, { linear: true }), canvas: c };
  };

  RM.plaster = function (o) {
    const w = o.w || 1024, h = o.h || 1024, rand = RM.rng(o.seed || 9);
    const c = mkc(w, h), x = c.getContext('2d'), b = mkc(w, h), bx = b.getContext('2d');
    drawPlaster(x, bx, w, h, o.base || [150, 138, 118], rand, { cracks: 10 });
    softBlotch(x, rand, w, h, 10, [20, 14, 8], 0.4, 100, 300);
    const t = RM.tex(c, { repeat: o.repeat || [1, 1] }), tb = RM.tex(b, { linear: true, repeat: o.repeat || [1, 1] });
    return { map: t, bump: tb };
  };

  /* ---------- wooden floor ---------- */
  RM.floor = function (o) {
    const w = 2048, h = 2048, cols = o.cols || 40, rand = RM.rng(o.seed || 5);
    const base = o.base || [92, 68, 46];
    const c = mkc(w, h), x = c.getContext('2d'), b = mkc(w, h), bx = b.getContext('2d');
    x.fillStyle = rgb(base); x.fillRect(0, 0, w, h);
    bx.fillStyle = '#808080'; bx.fillRect(0, 0, w, h);
    const cw = w / cols;
    for (let i = 0; i < cols; i++) {
      let y = -rand() * 600;
      while (y < h) {
        const len = 500 + rand() * 900, d = (rand() - 0.5) * 30;
        x.fillStyle = rgb(add(base, d)); x.fillRect(i * cw, y, cw, len);
        x.fillStyle = 'rgba(0,0,0,.7)'; x.fillRect(i * cw, y, cw, 3);
        bx.fillStyle = '#242424'; bx.fillRect(i * cw, y, cw, 3);
        for (let k = 0; k < 10; k++) {
          const gx = i * cw + rand() * cw, gy = y + rand() * len;
          x.strokeStyle = rand() > 0.5 ? 'rgba(0,0,0,.12)' : 'rgba(255,230,190,.07)'; x.lineWidth = 1 + rand();
          x.beginPath(); x.moveTo(gx, gy); x.lineTo(gx + (rand() - 0.5) * 4, gy + 100 + rand() * 300); x.stroke();
        }
        y += len;
      }
      x.fillStyle = 'rgba(0,0,0,.6)'; x.fillRect(i * cw, 0, 3, h);
      bx.fillStyle = '#242424'; bx.fillRect(i * cw, 0, 3, h);
    }
    softBlotch(x, rand, w, h, 40, [20, 12, 6], 0.35, 80, 260);
    softBlotch(x, rand, w, h, 24, [200, 170, 120], 0.12, 100, 260);
    speckle(x, w, h, rand, 9000, 0.12, 3);
    const t = RM.tex(c), tb = RM.tex(b, { linear: true });
    [t, tb].forEach(q => { q.wrapS = q.wrapT = THREE.RepeatWrapping; q.rotation = Math.PI / 2; q.center.set(0.5, 0.5); });
    return { map: t, bump: tb };
  };

  RM.wood = function (base, seed, w, h) {
    w = w || 512; h = h || 512;
    const rand = RM.rng(seed || 2), c = mkc(w, h), x = c.getContext('2d');
    x.fillStyle = rgb(base); x.fillRect(0, 0, w, h);
    for (let i = 0; i < 140; i++) {
      const y = rand() * h; x.strokeStyle = rand() > 0.5 ? 'rgba(0,0,0,' + (0.05 + rand() * 0.12) + ')' : 'rgba(255,225,180,' + (0.03 + rand() * 0.08) + ')';
      x.lineWidth = 0.6 + rand() * 2.4; x.beginPath(); x.moveTo(0, y);
      x.bezierCurveTo(w * 0.3, y + (rand() - 0.5) * 12, w * 0.6, y + (rand() - 0.5) * 12, w, y + (rand() - 0.5) * 8); x.stroke();
    }
    softBlotch(x, rand, w, h, 6, [0, 0, 0], 0.15, 40, 140);
    return RM.tex(c, { repeat: [1, 1] });
  };

  /* ---------- paper things ---------- */
  RM.certificate = function (o) {
    const w = 640, h = 450, rand = RM.rng(o.seed || 4), c = mkc(w, h), x = c.getContext('2d');
    const bg = x.createLinearGradient(0, 0, w, h); bg.addColorStop(0, '#f4ead0'); bg.addColorStop(1, '#e6d6ae');
    x.fillStyle = bg; x.fillRect(0, 0, w, h);
    softBlotch(x, rand, w, h, 16, [150, 110, 50], 0.12, 40, 120);
    const col = o.color || '#7a2e2e';
    x.strokeStyle = col; x.lineWidth = 8; x.strokeRect(18, 18, w - 36, h - 36);
    x.lineWidth = 2; x.strokeRect(30, 30, w - 60, h - 60);
    x.strokeStyle = '#b08a3a'; x.lineWidth = 1.5; x.strokeRect(36, 36, w - 72, h - 72);
    [[36, 36], [w - 36, 36], [36, h - 36], [w - 36, h - 36]].forEach(p => {
      x.fillStyle = col; x.beginPath(); x.arc(p[0], p[1], 9, 0, TAU); x.fill();
      x.fillStyle = '#e6d6ae'; x.beginPath(); x.arc(p[0], p[1], 4, 0, TAU); x.fill();
    });
    x.textAlign = 'center'; x.fillStyle = col;
    x.font = '700 22px ' + RM.F.title; x.fillText('CERTIFICATE', w / 2, 92);
    x.font = '500 14px ' + RM.F.title; x.fillText('OF ACHIEVEMENT', w / 2, 114);
    x.fillStyle = '#4a3a22'; x.font = '15px ' + RM.F.type; x.fillText('This is proudly presented to', w / 2, 158);
    x.fillStyle = '#2c2418'; x.font = '700 50px ' + RM.F.hand; x.fillText(o.name || 'Md Farhan', w / 2, 212);
    x.strokeStyle = '#8a6a2a'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(150, 226); x.lineTo(w - 150, 226); x.stroke();
    x.fillStyle = '#4a3a22'; x.font = '15px ' + RM.F.type; x.fillText('for', w / 2, 252);
    x.fillStyle = col; x.font = '700 26px ' + RM.F.title; wrapText(x, (o.title || 'Excellence').toUpperCase(), w / 2, 288, w - 140, 30);
    x.fillStyle = '#4a3a22'; x.font = '15px ' + RM.F.type; x.fillText((o.issuer || '') + '  -  ' + (o.year || ''), w / 2, 338);
    x.strokeStyle = '#3a2e1c'; x.lineWidth = 1.2;
    x.beginPath(); x.moveTo(90, h - 62); x.lineTo(210, h - 62); x.moveTo(w - 210, h - 62); x.lineTo(w - 90, h - 62); x.stroke();
    x.font = '26px ' + RM.F.hand; x.fillStyle = '#2a3a6a'; x.fillText('Director', 150, h - 68); x.fillText('Dean', w - 150, h - 68);
    // seal
    const sx = w / 2, sy = h - 80;
    x.fillStyle = '#b8362f'; x.beginPath(); x.moveTo(sx - 22, sy + 10); x.lineTo(sx - 30, sy + 52); x.lineTo(sx - 14, sy + 42); x.lineTo(sx - 6, sy + 56); x.lineTo(sx, sy + 16); x.fill();
    x.beginPath(); x.moveTo(sx + 22, sy + 10); x.lineTo(sx + 30, sy + 52); x.lineTo(sx + 14, sy + 42); x.lineTo(sx + 6, sy + 56); x.lineTo(sx, sy + 16); x.fill();
    const sg = x.createRadialGradient(sx - 6, sy - 6, 2, sx, sy, 32); sg.addColorStop(0, '#f6dc7a'); sg.addColorStop(1, '#a8801f');
    x.fillStyle = sg; x.beginPath();
    for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, r = i % 2 ? 29 : 34; x.lineTo(sx + Math.cos(a) * r, sy + Math.sin(a) * r); }
    x.fill(); x.fillStyle = '#8a6618'; x.font = '700 26px ' + RM.F.title; x.fillText('★', sx, sy + 9);
    speckle(x, w, h, rand, 1500, 0.1, 2);
    return RM.tex(c);
  };

  RM.artwork = function (kind, seed) {
    const w = 400, h = 500, rand = RM.rng(seed || 1), c = mkc(w, h), x = c.getContext('2d');
    if (kind === 'sunset') {
      const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2b2a55'); g.addColorStop(0.45, '#c2566b'); g.addColorStop(0.7, '#f0a35a'); g.addColorStop(1, '#f7d27a');
      x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.fillStyle = '#ffe9a8'; x.beginPath(); x.arc(w * 0.62, h * 0.55, 46, 0, TAU); x.fill();
      [['#4a2d52', 0.64], ['#2e1c3c', 0.74], ['#1b1126', 0.86]].forEach(l => {
        x.fillStyle = l[0]; x.beginPath(); x.moveTo(0, h);
        for (let i = 0; i <= 20; i++) x.lineTo(i * w / 20, h * l[1] - Math.abs(Math.sin(i * 0.7 + seed)) * 60 - rand() * 14);
        x.lineTo(w, h); x.fill();
      });
    } else if (kind === 'circuit') {
      x.fillStyle = '#0d3b2c'; x.fillRect(0, 0, w, h);
      x.strokeStyle = '#c9a74a'; x.lineWidth = 3;
      for (let i = 0; i < 26; i++) {
        let px = rand() * w, py = rand() * h; x.beginPath(); x.moveTo(px, py);
        for (let k = 0; k < 5; k++) { if (rand() > 0.5) px += (rand() - 0.5) * 160; else py += (rand() - 0.5) * 160; x.lineTo(px, py); }
        x.stroke(); x.fillStyle = '#c9a74a'; x.beginPath(); x.arc(px, py, 6, 0, TAU); x.fill();
      }
      x.fillStyle = '#15171a'; x.fillRect(w / 2 - 60, h / 2 - 60, 120, 120);
      x.fillStyle = '#c9a74a'; for (let i = 0; i < 8; i++) { x.fillRect(w / 2 - 70, h / 2 - 54 + i * 15, 10, 6); x.fillRect(w / 2 + 60, h / 2 - 54 + i * 15, 10, 6); }
    } else if (kind === 'portrait') {
      const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#8aa7b5'); g.addColorStop(1, '#d9c7a3');
      x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.fillStyle = '#2f3b46'; x.beginPath(); x.arc(w / 2, h * 0.42, 62, 0, TAU); x.fill();
      x.beginPath(); x.ellipse(w / 2, h * 0.98, 140, 170, 0, Math.PI, TAU); x.fill();
    } else if (kind === 'city') {
      const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#16213e'); g.addColorStop(1, '#e58a5b'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 14; i++) {
        const bw = 30 + rand() * 40, bh = 100 + rand() * 260, bxp = i * 30 + rand() * 10;
        x.fillStyle = '#10141f'; x.fillRect(bxp, h - bh, bw, bh);
        x.fillStyle = '#ffd47a'; for (let k = 0; k < 14; k++) if (rand() > 0.6) x.fillRect(bxp + 5 + (k % 3) * 10, h - bh + 10 + ((k / 3) | 0) * 18, 5, 8);
      }
    } else if (kind === 'wave') {
      x.fillStyle = '#0a1a14'; x.fillRect(0, 0, w, h);
      x.strokeStyle = 'rgba(70,255,150,.15)'; x.lineWidth = 1;
      for (let i = 0; i < 20; i++) { x.beginPath(); x.moveTo(i * 20, 0); x.lineTo(i * 20, h); x.moveTo(0, i * 25); x.lineTo(w, i * 25); x.stroke(); }
      x.strokeStyle = '#4dff9a'; x.lineWidth = 3; x.shadowColor = '#4dff9a'; x.shadowBlur = 10; x.beginPath();
      for (let i = 0; i <= w; i += 4) { const y = h / 2 + Math.sin(i * 0.05) * 90 + Math.sin(i * 0.19) * 20; i ? x.lineTo(i, y) : x.moveTo(i, y); } x.stroke();
    } else { // team
      const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#6c8aa4'); g.addColorStop(1, '#c8b68e'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 5; i++) {
        const px = 60 + i * 70, py = h * 0.5 + (i % 2) * 20; x.fillStyle = ['#2f3b46', '#3b2f46', '#463b2f', '#2f4636', '#46322f'][i];
        x.beginPath(); x.arc(px, py, 26, 0, TAU); x.fill(); x.beginPath(); x.ellipse(px, py + 120, 38, 70, 0, Math.PI, TAU); x.fill();
      }
    }
    speckle(x, w, h, rand, 2000, 0.07, 2);
    return RM.tex(c);
  };

  RM.poster = function (kind) {
    const w = 400, h = 560, rand = RM.rng(11), c = mkc(w, h), x = c.getContext('2d');
    x.textAlign = 'center';
    if (kind === 'ohm') {
      x.fillStyle = '#1c2f4f'; x.fillRect(0, 0, w, h);
      x.strokeStyle = '#f2d37a'; x.lineWidth = 4; x.strokeRect(14, 14, w - 28, h - 28);
      x.fillStyle = '#f2d37a'; x.font = '700 38px ' + RM.F.title; x.fillText("OHM'S LAW", w / 2, 80);
      x.beginPath(); x.arc(w / 2, 240, 110, 0, TAU); x.lineWidth = 5; x.strokeStyle = '#fff'; x.stroke();
      x.beginPath(); x.moveTo(w / 2 - 110, 240); x.lineTo(w / 2 + 110, 240); x.moveTo(w / 2, 240); x.lineTo(w / 2, 350); x.stroke();
      x.fillStyle = '#fff'; x.font = '700 64px ' + RM.F.title; x.fillText('V', w / 2, 220); x.fillText('I', w / 2 - 55, 316); x.fillText('R', w / 2 + 55, 316);
      x.font = '34px ' + RM.F.type; x.fillStyle = '#9fd0ff'; x.fillText('V = I × R', w / 2, 440);
      x.font = '20px ' + RM.F.type; x.fillText('P = V × I', w / 2, 480);
    } else if (kind === 'maxwell') {
      x.fillStyle = '#e7d9b6'; x.fillRect(0, 0, w, h); softBlotch(x, rand, w, h, 14, [120, 90, 40], 0.2, 40, 120);
      x.strokeStyle = '#5a3b1e'; x.lineWidth = 3; x.strokeRect(14, 14, w - 28, h - 28);
      x.fillStyle = '#3a2412'; x.font = '700 28px ' + RM.F.title; x.fillText('MAXWELL', w / 2, 70); x.fillText("EQUATIONS", w / 2, 104);
      x.font = '26px ' + RM.F.type; ['∇·E = ρ / ε₀', '∇·B = 0', '∇×E = −∂B/∂t', '∇×B = μ₀J + μ₀ε₀∂E/∂t'].forEach((t, i) => { x.font = (i === 3 ? 19 : 26) + 'px ' + RM.F.type; x.fillText(t, w / 2, 190 + i * 80); });
      x.font = '24px ' + RM.F.hand; x.fillStyle = '#7a2e2e'; x.fillText('and then there was light.', w / 2, 500);
    } else {
      x.fillStyle = '#1a4b8c'; x.fillRect(0, 0, w, h);
      x.strokeStyle = 'rgba(255,255,255,.15)'; x.lineWidth = 1;
      for (let i = 0; i < 40; i++) { x.beginPath(); x.moveTo(i * 10, 0); x.lineTo(i * 10, h); x.moveTo(0, i * 10); x.lineTo(w, i * 10); x.stroke(); }
      x.strokeStyle = '#fff'; x.fillStyle = '#fff'; x.lineWidth = 3; x.font = '700 22px ' + RM.F.type; x.fillText('RLC  SERIES  CIRCUIT', w / 2, 56);
      x.beginPath(); x.moveTo(70, 440); x.lineTo(70, 160); x.lineTo(120, 160);
      x.moveTo(120, 160); x.lineTo(130, 160); [-1, 1, -1, 1, -1, 1].forEach((d, i) => x.lineTo(136 + i * 12, 160 + d * 14)); x.lineTo(220, 160);
      x.lineTo(240, 160); x.moveTo(240, 140); x.lineTo(240, 180); x.moveTo(256, 140); x.lineTo(256, 180); x.moveTo(256, 160); x.lineTo(330, 160);
      x.lineTo(330, 230); x.moveTo(330, 230); for (let i = 0; i < 4; i++) x.arc(330, 246 + i * 32, 16, -Math.PI / 2, Math.PI / 2);
      x.moveTo(330, 358); x.lineTo(330, 440); x.lineTo(70, 440); x.stroke();
      x.beginPath(); x.arc(70, 300, 26, 0, TAU); x.fillStyle = '#1a4b8c'; x.fill(); x.stroke();
      x.fillStyle = '#fff'; x.font = '24px ' + RM.F.type; x.fillText('~', 70, 308);
      x.font = '18px ' + RM.F.type; x.fillText('R', 175, 140); x.fillText('C', 248, 130); x.fillText('L', 365, 300); x.fillText('Vs', 36, 304);
      x.fillText('f₀ = 1 / (2π√LC)', w / 2, 500);
    }
    speckle(x, w, h, rand, 1500, 0.07, 2);
    return RM.tex(c);
  };

  RM.timetable = function (sched) {
    const w = 1024, h = 720, rand = RM.rng(21), c = mkc(w, h), x = c.getContext('2d');
    const bg = x.createLinearGradient(0, 0, w, h); bg.addColorStop(0, '#f3ead3'); bg.addColorStop(1, '#e8dcbd'); x.fillStyle = bg; x.fillRect(0, 0, w, h);
    softBlotch(x, rand, w, h, 14, [150, 110, 50], 0.1, 60, 160);
    x.fillStyle = '#3a2e1c'; x.textAlign = 'center'; x.font = '700 34px ' + RM.F.title; x.fillText('WEEKLY SCHEDULE', w / 2, 52);
    const ox = 110, oy = 90, cw = (w - ox - 20) / 6, rh = (h - oy - 20) / 10;
    const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
    x.font = '700 18px ' + RM.F.type;
    days.forEach((d, i) => { x.fillStyle = '#3a2e1c'; x.fillText(d, ox + cw * i + cw / 2, oy - 8); });
    x.textAlign = 'right'; x.font = '15px ' + RM.F.type;
    for (let i = 0; i < 10; i++) { x.fillStyle = '#5a4a30'; x.fillText((8 + i) + ':00', ox - 10, oy + rh * i + 5); }
    x.strokeStyle = 'rgba(60,46,28,.35)'; x.lineWidth = 1;
    for (let i = 0; i <= 10; i++) { x.beginPath(); x.moveTo(ox, oy + rh * i); x.lineTo(w - 20, oy + rh * i); x.stroke(); }
    for (let i = 0; i <= 6; i++) { x.beginPath(); x.moveTo(ox + cw * i, oy); x.lineTo(ox + cw * i, h - 20); x.stroke(); }
    x.textAlign = 'center';
    (sched || []).forEach(s => {
      const bx0 = ox + cw * s.d + 4, by0 = oy + rh * (s.s - 8) + 3, bw = cw - 8, bh = rh * (s.e - s.s) - 6;
      x.fillStyle = s.c; x.fillRect(bx0, by0, bw, bh);
      x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 1.5; x.strokeRect(bx0, by0, bw, bh);
      x.fillStyle = '#2a2014'; x.font = '700 17px ' + RM.F.hand; wrapText(x, s.t, bx0 + bw / 2, by0 + 22, bw - 10, 18);
    });
    x.font = '30px ' + RM.F.hand; x.fillStyle = '#b8362f'; x.fillText('(never skip the lab!)', w - 170, h - 30);
    speckle(x, w, h, rand, 1800, 0.08, 2);
    return RM.tex(c);
  };

  RM.calendar = function () {
    const w = 400, h = 560, c = mkc(w, h), x = c.getContext('2d'), rand = RM.rng(31), now = new Date();
    x.fillStyle = '#f7f1e0'; x.fillRect(0, 0, w, h);
    const g = x.createLinearGradient(0, 0, 0, 240); g.addColorStop(0, '#3f6f8f'); g.addColorStop(1, '#e8a15c'); x.fillStyle = g; x.fillRect(0, 0, w, 240);
    x.fillStyle = '#1f2e3d'; x.beginPath(); x.moveTo(0, 240); x.lineTo(90, 150); x.lineTo(160, 210); x.lineTo(250, 120); x.lineTo(340, 220); x.lineTo(400, 170); x.lineTo(400, 240); x.fill();
    x.fillStyle = '#ffe7a8'; x.beginPath(); x.arc(310, 70, 28, 0, TAU); x.fill();
    x.fillStyle = '#b8362f'; x.fillRect(0, 240, w, 46);
    x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '700 28px ' + RM.F.title;
    x.fillText(now.toLocaleString('en', { month: 'long' }).toUpperCase() + ' ' + now.getFullYear(), w / 2, 272);
    x.fillStyle = '#3a2e1c'; x.font = '700 15px ' + RM.F.sans;
    ['S', 'M', 'T', 'W', 'T', 'F', 'S'].forEach((d, i) => x.fillText(d, 30 + i * 57, 316));
    const first = new Date(now.getFullYear(), now.getMonth(), 1).getDay(), dim = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    x.font = '19px ' + RM.F.sans;
    for (let d = 1; d <= dim; d++) {
      const idx = first + d - 1, cx = 30 + (idx % 7) * 57, cy = 352 + ((idx / 7) | 0) * 40;
      x.fillStyle = idx % 7 === 0 ? '#b8362f' : '#3a2e1c'; x.fillText(d, cx, cy);
      if (d === now.getDate()) { x.strokeStyle = '#d32f2f'; x.lineWidth = 3; x.beginPath(); x.ellipse(cx, cy - 6, 20, 17, -0.2, 0, TAU); x.stroke(); }
    }
    speckle(x, w, h, rand, 900, 0.07, 2);
    return RM.tex(c);
  };

  RM.quote = function (lines, o) {
    o = o || {};
    lines = Array.isArray(lines) ? lines : [lines];
    const w = o.w || 1024, h = o.h || 256, c = mkc(w, h), x = c.getContext('2d');
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = o.color || 'rgba(238,228,205,0.92)';
    x.font = (o.weight || '') + ' ' + (o.size || 120) + 'px ' + (o.font || RM.F.hand);
    const lh = (o.size || 120) * 1.05, y0 = h / 2 - (lines.length - 1) * lh / 2;
    lines.forEach((t, i) => x.fillText(t, w / 2, y0 + i * lh, w - 40));
    const t = RM.tex(c); return t;
  };

  RM.cork = function () {
    const w = 512, h = 384, rand = RM.rng(41), c = mkc(w, h), x = c.getContext('2d');
    x.fillStyle = '#a97c50'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 4500; i++) { x.fillStyle = rand() > 0.5 ? 'rgba(70,40,15,' + rand() * 0.5 + ')' : 'rgba(230,190,130,' + rand() * 0.5 + ')'; x.beginPath(); x.arc(rand() * w, rand() * h, 0.6 + rand() * 2.4, 0, TAU); x.fill(); }
    return RM.tex(c);
  };

  RM.note = function (text, bg, o) {
    o = o || {};
    const w = 256, h = 256, c = mkc(w, h), x = c.getContext('2d');
    x.fillStyle = bg; x.fillRect(0, 0, w, h);
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,.25)'); g.addColorStop(1, 'rgba(0,0,0,.12)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = o.ink || '#2a2a4a'; x.textAlign = 'center'; x.font = '700 ' + (o.size || 44) + 'px ' + RM.F.hand;
    wrapText(x, text, w / 2, 70, w - 36, (o.size || 44) * 0.95);
    return RM.tex(c);
  };

  RM.plaid = function (c1, c2, seed) {
    const w = 512, h = 512, rand = RM.rng(seed || 7), c = mkc(w, h), x = c.getContext('2d');
    x.fillStyle = c1; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 8; i++) { x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(i * 64, 0, 18, h); x.fillRect(0, i * 64, w, 18); }
    for (let i = 0; i < 4; i++) { x.fillStyle = c2; x.globalAlpha = 0.55; x.fillRect(i * 128 + 40, 0, 30, h); x.fillRect(0, i * 128 + 40, w, 30); }
    x.globalAlpha = 1; speckle(x, w, h, rand, 9000, 0.14, 2);
    return RM.tex(c, { repeat: [2, 2] });
  };

  RM.rug = function () {
    const w = 1024, h = 700, rand = RM.rng(51), c = mkc(w, h), x = c.getContext('2d');
    x.fillStyle = '#6b2a2a'; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#d9b672'; x.lineWidth = 10; x.strokeRect(30, 30, w - 60, h - 60);
    x.strokeStyle = '#1e2f4a'; x.lineWidth = 36; x.strokeRect(70, 70, w - 140, h - 140);
    x.strokeStyle = '#d9b672'; x.lineWidth = 4; x.strokeRect(100, 100, w - 200, h - 200);
    x.fillStyle = '#2b4466'; x.beginPath(); x.moveTo(w / 2, 150); x.lineTo(w - 200, h / 2); x.lineTo(w / 2, h - 150); x.lineTo(200, h / 2); x.fill();
    x.strokeStyle = '#d9b672'; x.lineWidth = 6; x.stroke();
    x.fillStyle = '#a8433a'; x.beginPath(); x.moveTo(w / 2, 230); x.lineTo(w - 330, h / 2); x.lineTo(w / 2, h - 230); x.lineTo(330, h / 2); x.fill();
    x.fillStyle = '#d9b672'; x.beginPath(); x.arc(w / 2, h / 2, 40, 0, TAU); x.fill();
    for (let i = 0; i < 14; i++) { x.fillStyle = '#d9b672'; x.fillRect(120 + i * 62, 48, 18, 12); x.fillRect(120 + i * 62, h - 60, 18, 12); }
    for (let i = 0; i < 9000; i++) { x.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.14)'; x.fillRect(rand() * w, rand() * h, 3, 3); }
    softBlotch(x, rand, w, h, 10, [0, 0, 0], 0.25, 60, 180);
    return RM.tex(c);
  };

  RM.curtain = function () {
    const w = 256, h = 512, rand = RM.rng(61), c = mkc(w, h), x = c.getContext('2d');
    x.fillStyle = '#8a3f3a'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 16; i++) { const gx = x.createLinearGradient(i * 16, 0, i * 16 + 16, 0); gx.addColorStop(0, 'rgba(0,0,0,.35)'); gx.addColorStop(0.5, 'rgba(255,255,255,.1)'); gx.addColorStop(1, 'rgba(0,0,0,.35)'); x.fillStyle = gx; x.fillRect(i * 16, 0, 16, h); }
    x.fillStyle = 'rgba(230,200,140,.5)';
    for (let i = 0; i < 40; i++) { x.beginPath(); x.arc(rand() * w, rand() * h, 3 + rand() * 4, 0, TAU); x.fill(); }
    x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(0, h - 30, w, 30);
    return RM.tex(c);
  };

  RM.keyboard = function () {
    const w = 512, h = 256, c = mkc(w, h), x = c.getContext('2d');
    x.fillStyle = '#1b1d22'; x.fillRect(0, 0, w, h);
    for (let r = 0; r < 5; r++) for (let k = 0; k < 14; k++) { x.fillStyle = '#34373f'; x.fillRect(10 + k * 35.5, 12 + r * 38, 31, 31); x.fillStyle = 'rgba(255,255,255,.07)'; x.fillRect(10 + k * 35.5, 12 + r * 38, 31, 3); }
    x.fillStyle = '#34373f'; x.fillRect(120, 204, 270, 31);
    return RM.tex(c);
  };

  RM.whiteboard = function () {
    const w = 1024, h = 700, rand = RM.rng(71), c = mkc(w, h), x = c.getContext('2d');
    x.fillStyle = '#e9ecee'; x.fillRect(0, 0, w, h);
    softBlotch(x, rand, w, h, 40, [150, 150, 150], 0.12, 30, 120);
    x.lineCap = 'round';
    x.strokeStyle = '#1d3f8f'; x.fillStyle = '#1d3f8f'; x.lineWidth = 4; x.font = '44px ' + RM.F.hand; x.textAlign = 'left';
    x.fillText('V(t) = Vm sin(ωt + φ)', 40, 80); x.fillText('P = V·I·cosφ', 40, 140);
    const boxes = [['Source', 60], ['Xfmr', 280], ['Line', 500], ['Load', 720]];
    boxes.forEach((b, i) => { x.strokeRect(b[1], 220, 170, 90); x.font = '36px ' + RM.F.hand; x.fillText(b[0], b[1] + 30, 275); if (i < 3) { x.beginPath(); x.moveTo(b[1] + 170, 265); x.lineTo(b[1] + 220, 265); x.lineTo(b[1] + 205, 250); x.moveTo(b[1] + 220, 265); x.lineTo(b[1] + 205, 280); x.stroke(); } });
    x.strokeStyle = '#1a7a3a'; x.lineWidth = 4; x.beginPath();
    for (let i = 0; i <= 420; i += 4) { const y = 520 + Math.sin(i * 0.05) * 60; i ? x.lineTo(60 + i, y) : x.moveTo(60 + i, y); } x.stroke();
    x.beginPath(); x.moveTo(60, 590); x.lineTo(500, 590); x.moveTo(60, 440); x.lineTo(60, 600); x.stroke();
    x.fillStyle = '#c43a2f'; x.font = '44px ' + RM.F.hand; x.fillText('TODO: simulate THD !!', 560, 520); x.fillText('→ check grounding', 560, 580);
    x.strokeStyle = '#c43a2f'; x.lineWidth = 3; x.strokeRect(545, 480, 400, 130);
    x.fillStyle = 'rgba(255,255,255,.4)'; for (let i = 0; i < 5; i++) { x.fillRect(rand() * w, rand() * h, 120, 20); }
    return RM.tex(c);
  };

  RM.steel = function () {
    const w = 512, h = 1024, rand = RM.rng(81), c = mkc(w, h), x = c.getContext('2d');
    x.fillStyle = '#5c7a7c'; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(0,0,0,.6)'; x.lineWidth = 5; x.strokeRect(14, 14, w - 28, h - 28); x.beginPath(); x.moveTo(w / 2, 14); x.lineTo(w / 2, h - 14); x.stroke();
    x.fillStyle = 'rgba(255,255,255,.07)'; x.fillRect(22, 22, w / 2 - 30, h - 44);
    for (let s = 0; s < 2; s++) for (let i = 0; i < 9; i++) { x.fillStyle = 'rgba(0,0,0,.55)'; x.fillRect(60 + s * 232, 120 + i * 18, 160, 6); }
    x.fillStyle = '#d6d0b8'; x.fillRect(80, 500, 80, 44); x.fillStyle = '#222'; x.font = '16px ' + RM.F.type; x.textAlign = 'center'; x.fillText('MD FARHAN', 120, 520); x.fillText('EE · 3rd yr', 120, 538);
    x.fillStyle = '#b9b9b9'; x.fillRect(w / 2 - 28, 460, 10, 80); x.fillRect(w / 2 + 18, 460, 10, 80);
    for (let i = 0; i < 40; i++) { const p = blob(rand() * w, h - rand() * 220, 8 + rand() * 40, 5 + rand() * 18, rand, 10); x.fillStyle = 'rgba(140,70,30,' + rand() * 0.5 + ')'; x.fill(p); }
    softBlotch(x, rand, w, h, 20, [0, 0, 0], 0.28, 50, 140); speckle(x, w, h, rand, 5000, 0.1, 2);
    return RM.tex(c);
  };

  RM.bookSpine = function (color, title, seed) {
    const w = 128, h = 512, rand = RM.rng(seed || 1), c = mkc(w, h), x = c.getContext('2d');
    x.fillStyle = color; x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(255,230,160,.8)'; x.fillRect(0, 36, w, 6); x.fillRect(0, h - 42, w, 6);
    if (rand() > 0.5) x.fillRect(0, 56, w, 3);
    x.save(); x.translate(w / 2, h / 2); x.rotate(-Math.PI / 2); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = 'rgba(255,240,205,.92)'; x.font = '700 40px ' + RM.F.title; x.fillText(title, 0, 0, 380); x.restore();
    speckle(x, w, h, rand, 400, 0.14, 2);
    return RM.tex(c);
  };

  /* ---------- the world outside ---------- */
  RM.sky = function () {
    const w = 2048, h = 1024, rand = RM.rng(91), c = mkc(w, h), x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0.0, '#0e1233'); g.addColorStop(0.18, '#24235a'); g.addColorStop(0.34, '#6b3a74'); g.addColorStop(0.43, '#d2677a');
    g.addColorStop(0.48, '#f59a62'); g.addColorStop(0.5, '#ffd78a'); g.addColorStop(0.52, '#f0a56a'); g.addColorStop(1, '#2b2340');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { x.fillStyle = 'rgba(255,255,255,' + (rand() * 0.8) + ')'; x.fillRect(rand() * w, rand() * h * 0.22, 1.5, 1.5); }
    return RM.tex(c);
  };

  RM.glow = function (stops) {
    const s = 256, c = mkc(s, s), x = c.getContext('2d'), g = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    (stops || [[0, 'rgba(255,255,255,1)'], [0.2, 'rgba(255,230,170,.55)'], [1, 'rgba(255,200,120,0)']]).forEach(p => g.addColorStop(p[0], p[1]));
    x.fillStyle = g; x.fillRect(0, 0, s, s);
    return RM.tex(c);
  };

  RM.cloud = function (seed) {
    const w = 512, h = 192, rand = RM.rng(seed || 3), c = mkc(w, h), x = c.getContext('2d');
    for (let i = 0; i < 26; i++) {
      const cx = 80 + rand() * (w - 160), cy = 70 + rand() * 60, r = 34 + rand() * 46, g = x.createRadialGradient(cx, cy, 0, cx, cy, r);
      g.addColorStop(0, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2);
    }
    return RM.tex(c);
  };

  RM.sand = function () {
    const w = 1024, h = 1024, rand = RM.rng(101), c = mkc(w, h), x = c.getContext('2d'), b = mkc(w, h), bx = b.getContext('2d');
    x.fillStyle = '#cfae7c'; x.fillRect(0, 0, w, h); bx.fillStyle = '#808080'; bx.fillRect(0, 0, w, h);
    softBlotch(x, rand, w, h, 60, [120, 90, 50], 0.18, 40, 160); softBlotch(x, rand, w, h, 60, [255, 235, 190], 0.18, 40, 160);
    for (let i = 0; i < 40; i++) { const y = rand() * h; bx.strokeStyle = 'rgba(255,255,255,.07)'; bx.lineWidth = 14; bx.beginPath(); bx.moveTo(0, y); for (let k = 0; k <= w; k += 4) bx.lineTo(k, y + Math.sin(k * 0.006 + i) * 18 + Math.sin(k * 0.017 + i * 2) * 5); bx.stroke(); }
    speckle(x, w, h, rand, 40000, 0.22, 2); speckle(bx, w, h, rand, 20000, 0.3, 2);
    return { map: RM.tex(c, { repeat: [6, 6] }), bump: RM.tex(b, { linear: true, repeat: [6, 6] }) };
  };

  RM.frond = function () {
    const w = 256, h = 512, c = mkc(w, h), x = c.getContext('2d');
    x.strokeStyle = '#3d5a22'; x.lineWidth = 5; x.beginPath(); x.moveTo(w / 2, h); x.lineTo(w / 2, 0); x.stroke();
    for (let i = 0; i < 40; i++) {
      const y = h - 20 - i * 12, len = 110 * Math.sin((i / 40) * Math.PI * 0.9 + 0.3) + 20;
      x.strokeStyle = i % 2 ? '#2f5a2a' : '#3f7a30'; x.lineWidth = 6;
      [-1, 1].forEach(d => { x.beginPath(); x.moveTo(w / 2, y); x.lineTo(w / 2 + d * len, y - 30 - len * 0.2); x.stroke(); });
    }
    return RM.tex(c);
  };

  RM.woodSign = function (b) {
    const w = 1400, h = 800, rand = RM.rng(111), c = mkc(w, h), x = c.getContext('2d');
    const base = [150, 118, 84], rows = 5, rh = h / rows;
    for (let r = 0; r < rows; r++) {
      const d = (rand() - 0.5) * 24; x.fillStyle = rgb(add(base, d)); x.fillRect(0, r * rh, w, rh);
      for (let i = 0; i < 40; i++) { const y = r * rh + rand() * rh; x.strokeStyle = rand() > 0.5 ? 'rgba(0,0,0,.14)' : 'rgba(255,230,190,.1)'; x.lineWidth = 1 + rand() * 2; x.beginPath(); x.moveTo(rand() * w * 0.3, y); x.lineTo(w * (0.5 + rand() * 0.5), y + (rand() - 0.5) * 8); x.stroke(); }
      x.fillStyle = 'rgba(0,0,0,.65)'; x.fillRect(0, r * rh, w, 6);
    }
    softBlotch(x, rand, w, h, 16, [255, 255, 255], 0.14, 80, 220); softBlotch(x, rand, w, h, 14, [30, 20, 10], 0.25, 80, 220);
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = 4; x.shadowOffsetY = 3;
    x.fillStyle = '#f6f1e3'; x.font = '110px ' + RM.F.marker; x.fillText(b.line1, w / 2, 160, w - 160);
    x.font = '120px ' + RM.F.marker; x.fillText(b.line2, w / 2, 320, w - 120);
    x.fillStyle = '#ffd98a'; x.font = '700 90px ' + RM.F.hand; x.fillText(b.line3, w / 2, 520, w - 140);
    x.fillText(b.line4, w / 2, 660, w - 140);
    x.shadowBlur = 0; speckle(x, w, h, rand, 14000, 0.2, 3);
    for (let i = 0; i < 40; i++) { x.fillStyle = 'rgba(140,100,60,' + rand() * 0.5 + ')'; x.fill(blob(rand() * w, rand() * h, 20 + rand() * 40, 5 + rand() * 10, rand, 8)); }
    return RM.tex(c);
  };
})();
