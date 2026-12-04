import * as THREE from 'three';

function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
}

function finalizeTexture(canvas, repeatX = 1, repeatY = 1) {
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    if (repeatX !== 1 || repeatY !== 1) {
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(repeatX, repeatY);
    }
    tex.anisotropy = 8;
    return tex;
}

/**
 * Old traditional weathered plaster + exposed aged brick texture
 */
export function createTraditionalWallTexture(repeatX = 2, repeatY = 1) {
    const c = makeCanvas(1024, 1024);
    const ctx = c.getContext('2d');

    // Aged dusty ochre-grey plaster base
    const grad = ctx.createLinearGradient(0, 0, 0, 1024);
    grad.addColorStop(0, '#3a332b');
    grad.addColorStop(0.5, '#4b4238');
    grad.addColorStop(1, '#2d261f');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 1024);

    // Subtle aged brick rows peeking through plaster
    const rows = 20;
    const rowH = 1024 / rows;
    for (let r = 0; r < rows; r++) {
        const y = r * rowH;
        const offset = (r % 2) * 58;
        for (let x = -60; x < 1080; x += 116) {
            const shade = 45 + Math.floor(Math.random() * 25);
            ctx.fillStyle = `rgba(${shade + 22}, ${shade + 8}, ${shade - 4}, 0.24)`;
            ctx.fillRect(x + offset + 3, y + 3, 110, rowH - 6);
        }
        ctx.strokeStyle = 'rgba(18, 14, 10, 0.28)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(1024, y);
        ctx.stroke();
    }

    // Damp patches & vintage wall mottling
    for (let i = 0; i < 160; i++) {
        const x = Math.random() * 1024;
        const y = Math.random() * 1024;
        const rad = 25 + Math.random() * 110;
        const g = ctx.createRadialGradient(x, y, 2, x, y, rad);
        const dark = Math.random() > 0.45;
        g.addColorStop(0, dark ? 'rgba(20, 16, 12, 0.22)' : 'rgba(140, 125, 102, 0.12)');
        g.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }

    // Fine plaster cracks
    ctx.strokeStyle = 'rgba(15, 12, 9, 0.45)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 14; i++) {
        let cx = Math.random() * 1024;
        let cy = Math.random() * 1024;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        for (let s = 0; s < 8; s++) {
            cx += (Math.random() - 0.5) * 45;
            cy += Math.random() * 35;
            ctx.lineTo(cx, cy);
        }
        ctx.stroke();
    }

    // Grain noise
    for (let i = 0; i < 9000; i++) {
        const x = Math.random() * 1024;
        const y = Math.random() * 1024;
        ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,240,220,0.05)' : 'rgba(0,0,0,0.09)';
        ctx.fillRect(x, y, 2, 2);
    }

    return finalizeTexture(c, repeatX, repeatY);
}

/**
 * Weathered wooden floorboards
 */
export function createWoodFloorTexture(repeatX = 3, repeatY = 3) {
    const c = makeCanvas(1024, 1024);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#2b1e14';
    ctx.fillRect(0, 0, 1024, 1024);

    const planks = 8;
    const plankW = 1024 / planks;
    for (let i = 0; i < planks; i++) {
        const x = i * plankW;
        const baseR = 54 + Math.floor(Math.random() * 24);
        const baseG = 37 + Math.floor(Math.random() * 16);
        const baseB = 24 + Math.floor(Math.random() * 10);
        ctx.fillStyle = `rgb(${baseR}, ${baseG}, ${baseB})`;
        ctx.fillRect(x + 2, 0, plankW - 4, 1024);

        // Wood grain lines
        for (let g = 0; g < 45; g++) {
            const gx = x + Math.random() * plankW;
            ctx.strokeStyle = `rgba(18, 10, 5, ${0.12 + Math.random() * 0.16})`;
            ctx.lineWidth = 1 + Math.random() * 1.5;
            ctx.beginPath();
            ctx.moveTo(gx, 0);
            ctx.bezierCurveTo(gx + 6, 340, gx - 6, 680, gx, 1024);
            ctx.stroke();
        }

        // Plank seam
        ctx.fillStyle = '#120b07';
        ctx.fillRect(x, 0, 3, 1024);
    }

    return finalizeTexture(c, repeatX, repeatY);
}

/**
 * Aged wood texture for furniture / door
 */
export function createAgedWoodTexture(baseHex = '#4a3525') {
    const c = makeCanvas(512, 512);
    const ctx = c.getContext('2d');
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 160; i++) {
        const y = Math.random() * 512;
        ctx.strokeStyle = Math.random() > 0.5 ? 'rgba(0,0,0,0.16)' : 'rgba(210,180,140,0.08)';
        ctx.lineWidth = 1 + Math.random() * 3;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(170, y + 4, 340, y - 4, 512, y);
        ctx.stroke();
    }
    return finalizeTexture(c);
}

/**
 * Weathered wooden "WELCOME" plaque above the door
 */
export function createWelcomeSignTexture() {
    const c = makeCanvas(1024, 280);
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#2d2117';
    ctx.fillRect(0, 0, 1024, 280);

    // Distressed wood lines
    for (let i = 0; i < 90; i++) {
        ctx.strokeStyle = 'rgba(0,0,0,0.25)';
        ctx.beginPath();
        const y = Math.random() * 280;
        ctx.moveTo(0, y);
        ctx.lineTo(1024, y);
        ctx.stroke();
    }

    ctx.strokeStyle = '#7c6244';
    ctx.lineWidth = 10;
    ctx.strokeRect(14, 14, 996, 252);

    ctx.fillStyle = '#ebd7b5';
    ctx.font = 'bold 118px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0,0,0,0.8)';
    ctx.shadowBlur = 12;
    ctx.fillText('WELCOME', 512, 128);

    ctx.fillStyle = '#c5a57a';
    ctx.font = '600 30px "Segoe UI", sans-serif';
    ctx.fillText('STEP INSIDE MY ROOM', 512, 218);

    return finalizeTexture(c);
}

/**
 * Brass & wood Nameplate beside the door
 */
export function createNameplateTexture() {
    const c = makeCanvas(512, 240);
    const ctx = c.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 512, 240);
    grad.addColorStop(0, '#3b2b1a');
    grad.addColorStop(0.5, '#594228');
    grad.addColorStop(1, '#2b1e12');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 240);

    ctx.strokeStyle = '#d4aa62';
    ctx.lineWidth = 8;
    ctx.strokeRect(12, 12, 488, 216);

    // Corner rivets
    ctx.fillStyle = '#d4aa62';
    [[28, 28], [484, 28], [28, 212], [484, 212]].forEach(([rx, ry]) => {
        ctx.beginPath();
        ctx.arc(rx, ry, 7, 0, Math.PI * 2);
        ctx.fill();
    });

    ctx.fillStyle = '#f5dfb3';
    ctx.font = 'bold 52px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('MD FARHAN', 256, 98);

    ctx.fillStyle = '#d8bc8a';
    ctx.font = '600 24px "Segoe UI", sans-serif';
    ctx.fillText('B.TECH ELECTRICAL ENGG.', 256, 148);
    ctx.fillStyle = '#b99c6d';
    ctx.font = '20px "Segoe UI", sans-serif';
    ctx.fillText('ZHCET, AMU • SULAIMAN HALL', 256, 186);

    return finalizeTexture(c);
}

/**
 * Framed Certificate Texture
 */
export function createCertificateTexture(title, subtitle, org, accent = '#b8860b') {
    const c = makeCanvas(640, 460);
    const ctx = c.getContext('2d');

    // Parchment paper
    ctx.fillStyle = '#efe5cf';
    ctx.fillRect(0, 0, 640, 460);

    // Decorative border
    ctx.strokeStyle = accent;
    ctx.lineWidth = 10;
    ctx.strokeRect(20, 20, 600, 420);
    ctx.lineWidth = 2;
    ctx.strokeRect(32, 32, 576, 396);

    ctx.fillStyle = '#3a2c1e';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('CERTIFICATE OF ACHIEVEMENT', 320, 88);

    ctx.fillStyle = accent;
    ctx.font = 'bold 34px Georgia, serif';
    ctx.fillText(title, 320, 165);

    ctx.fillStyle = '#222';
    ctx.font = 'italic 26px Georgia, serif';
    ctx.fillText('Awarded to Md Farhan', 320, 225);

    ctx.fillStyle = '#4a3d30';
    ctx.font = '22px "Segoe UI", sans-serif';
    ctx.fillText(subtitle, 320, 282);

    ctx.fillStyle = '#6c5a46';
    ctx.font = 'bold 20px "Segoe UI", sans-serif';
    ctx.fillText(org, 320, 338);

    // Gold seal
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(530, 365, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff8dc';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('★', 530, 372);

    return finalizeTexture(c);
}

/**
 * College Student Schedule & Sticky Notes Corkboard
 */
export function createScheduleBoardTexture() {
    const c = makeCanvas(768, 512);
    const ctx = c.getContext('2d');

    // Cork background
    ctx.fillStyle = '#7a5636';
    ctx.fillRect(0, 0, 768, 512);
    for (let i = 0; i < 4000; i++) {
        ctx.fillStyle = Math.random() > 0.5 ? 'rgba(50,30,15,0.25)' : 'rgba(180,140,90,0.18)';
        ctx.fillRect(Math.random() * 768, Math.random() * 512, 3, 3);
    }

    // Left pinned timetable sheet
    ctx.save();
    ctx.translate(42, 42);
    ctx.rotate(-0.02);
    ctx.fillStyle = '#f2ead8';
    ctx.fillRect(0, 0, 390, 410);
    ctx.fillStyle = '#1f2937';
    ctx.font = 'bold 24px monospace';
    ctx.fillText('DAILY ROUTINE / GATE 27', 22, 42);
    ctx.strokeStyle = '#999';
    ctx.beginPath();
    ctx.moveTo(20, 56);
    ctx.lineTo(368, 56);
    ctx.stroke();

    const rows = [
        '06:00  100m Sprints & Run',
        '08:30  ZHCET EE Classes',
        '14:00  Power Elec. Lab',
        '16:30  GMPPT MATLAB Sim',
        '18:00  Sulaiman Football',
        '20:30  GATE / ESE Prep',
        '23:30  V2I / ESP32 Build',
        '01:00  Late Night Shayari'
    ];
    ctx.font = '19px monospace';
    rows.forEach((line, i) => {
        ctx.fillStyle = i % 2 === 0 ? '#2b2b2b' : '#4a3520';
        ctx.fillText(line, 22, 95 + i * 38);
    });
    // Red pushpin
    ctx.fillStyle = '#d93829';
    ctx.beginPath();
    ctx.arc(195, 16, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Sticky note 1
    ctx.save();
    ctx.translate(480, 55);
    ctx.rotate(0.05);
    ctx.fillStyle = '#f5d76e';
    ctx.fillRect(0, 0, 225, 175);
    ctx.fillStyle = '#222';
    ctx.font = 'bold 22px cursive, sans-serif';
    ctx.fillText('GMPPT PAPER:', 18, 44);
    ctx.font = '19px cursive, sans-serif';
    ctx.fillText('- Partial shading', 18, 82);
    ctx.fillText('- Level-set curve', 18, 114);
    ctx.fillText('- Check Simulink!', 18, 146);
    ctx.restore();

    // Sticky note 2
    ctx.save();
    ctx.translate(475, 268);
    ctx.rotate(-0.04);
    ctx.fillStyle = '#a8e6cf';
    ctx.fillRect(0, 0, 230, 175);
    ctx.fillStyle = '#1b3a2f';
    ctx.font = 'bold 21px cursive, sans-serif';
    ctx.fillText('REMINDER:', 18, 44);
    ctx.font = '18px cursive, sans-serif';
    ctx.fillText('Build things that', 18, 82);
    ctx.fillText('work offline &', 18, 112);
    ctx.fillText('solve real issues.', 18, 142);
    ctx.restore();

    return finalizeTexture(c);
}

/**
 * Wall Quotes + Chalk Circuit Doodle Poster
 */
export function createWallQuotesTexture() {
    const c = makeCanvas(768, 420);
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#1d1b19';
    ctx.fillRect(0, 0, 768, 420);
    ctx.strokeStyle = '#6c5840';
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, 748, 400);

    ctx.fillStyle = '#f3e5cc';
    ctx.font = 'italic bold 36px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('"First make it work,', 384, 95);
    ctx.fillText('then make it unforgettable."', 384, 148);

    ctx.fillStyle = '#d4a359';
    ctx.font = '24px "Segoe UI", sans-serif';
    ctx.fillText('— Late Night Engineering Notes', 384, 210);

    // Subtle glowing circuit doodle at bottom
    ctx.strokeStyle = 'rgba(255, 196, 112, 0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(110, 315);
    ctx.lineTo(240, 315);
    // Resistor zigzag
    for (let i = 0; i < 6; i++) {
        ctx.lineTo(255 + i * 18, i % 2 === 0 ? 295 : 335);
    }
    ctx.lineTo(380, 315);
    ctx.lineTo(480, 315);
    // Capacitor plates
    ctx.moveTo(480, 285);
    ctx.lineTo(480, 345);
    ctx.moveTo(500, 285);
    ctx.lineTo(500, 345);
    ctx.moveTo(500, 315);
    ctx.lineTo(658, 315);
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 196, 112, 0.75)';
    ctx.font = '18px monospace';
    ctx.fillText('V = IR   |   P_max = GMPPT(PV_array)   |   ZHCET', 384, 378);

    return finalizeTexture(c);
}

/**
 * Live Animated Laptop Screen (MATLAB / Simulink GMPPT Research)
 * Returns { texture, update(time) } so main.js can animate it every frame!
 */
export function createAnimatedLaptopScreen() {
    const c = makeCanvas(640, 400);
    const ctx = c.getContext('2d');
    const texture = new THREE.CanvasTexture(c);
    texture.colorSpace = THREE.SRGBColorSpace;

    function update(t) {
        // Dark IDE background
        ctx.fillStyle = '#0c1118';
        ctx.fillRect(0, 0, 640, 400);

        // Top bar
        ctx.fillStyle = '#17212e';
        ctx.fillRect(0, 0, 640, 34);
        ctx.fillStyle = '#ff5f56';
        ctx.beginPath(); ctx.arc(18, 17, 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffbd2e';
        ctx.beginPath(); ctx.arc(34, 17, 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#27c93f';
        ctx.beginPath(); ctx.arc(50, 17, 5, 0, Math.PI * 2); ctx.fill();

        ctx.fillStyle = '#9db4cc';
        ctx.font = 'bold 14px monospace';
        ctx.fillText('MATLAB R2025b — GMPPT_PartialShading_Sim.slx [RUNNING]', 72, 22);

        // Left Panel: Live PV Power-Voltage Curve
        ctx.fillStyle = '#101822';
        ctx.fillRect(16, 48, 360, 210);
        ctx.strokeStyle = '#243447';
        ctx.lineWidth = 1;
        for (let gx = 16; gx <= 376; gx += 45) {
            ctx.beginPath(); ctx.moveTo(gx, 48); ctx.lineTo(gx, 258); ctx.stroke();
        }
        for (let gy = 48; gy <= 258; gy += 35) {
            ctx.beginPath(); ctx.moveTo(16, gy); ctx.lineTo(376, gy); ctx.stroke();
        }

        // Multi-peak partially shaded PV curve
        ctx.strokeStyle = '#00e5ff';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let x = 0; x <= 340; x += 4) {
            const nx = x / 340;
            const p1 = Math.exp(-Math.pow((nx - 0.28) / 0.12, 2)) * 95;
            const p2 = Math.exp(-Math.pow((nx - 0.62) / 0.13, 2)) * 155;
            const p3 = Math.exp(-Math.pow((nx - 0.85) / 0.08, 2)) * 75;
            const ripple = Math.sin(t * 4 + x * 0.08) * 2.5;
            const y = 246 - (p1 + p2 + p3 + ripple);
            if (x === 0) ctx.moveTo(26 + x, y);
            else ctx.lineTo(26 + x, y);
        }
        ctx.stroke();

        // Moving GMPPT tracking dot locking onto global peak
        const trackX = 0.62 + Math.sin(t * 2.2) * 0.04;
        const px = 26 + trackX * 340;
        const py = 246 - 155 + Math.cos(t * 3) * 3;
        ctx.fillStyle = '#ffb85c';
        ctx.beginPath();
        ctx.arc(px, py, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffb85c';
        ctx.font = '12px monospace';
        ctx.fillText('GMPP LOCKED: 412.8 W', 190, 72);

        // Right Panel: Live Research Code & Metrics
        ctx.fillStyle = '#101822';
        ctx.fillRect(390, 48, 234, 210);
        const lines = [
            '>> run_levelset_gmppt()',
            'Irradiance: [1000, 600, 350]',
            `Iter: ${Math.floor(t * 14) % 999}`,
            `V_mpp: ${(64.2 + Math.sin(t) * 0.4).toFixed(2)} V`,
            `I_mpp: ${(6.43 + Math.cos(t) * 0.05).toFixed(2)} A`,
            'Bracket: [58.1, 69.4]',
            'Converged: 0.042s',
            'Status: TRACKING...'
        ];
        ctx.font = '13px monospace';
        lines.forEach((l, i) => {
            ctx.fillStyle = i === 0 ? '#7dd3fc' : i === 7 ? '#4ade80' : '#cbd5e1';
            ctx.fillText(l, 402, 74 + i * 22);
        });

        // Bottom Console: Scrolling Oscilloscope Wave
        ctx.fillStyle = '#0d141d';
        ctx.fillRect(16, 272, 608, 112);
        ctx.strokeStyle = '#4ade80';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let x = 0; x <= 590; x += 5) {
            const y = 328 + Math.sin(x * 0.05 - t * 6) * 26 * Math.sin(x * 0.01);
            if (x === 0) ctx.moveTo(25 + x, y);
            else ctx.lineTo(25 + x, y);
        }
        ctx.stroke();

        ctx.fillStyle = '#64748b';
        ctx.font = '12px monospace';
        ctx.fillText('Duty Cycle PWM Signal (f_sw = 25 kHz) — Research Draft in Progress', 28, 290);

        texture.needsUpdate = true;
    }

    update(0);
    return { texture, update };
}

/**
 * Outside Beach Wooden Signboard (Final Focusing Scene)
 */
export function createBeachSignTexture() {
    const c = makeCanvas(1024, 560);
    const ctx = c.getContext('2d');

    // Sun-bleached driftwood planks
    ctx.fillStyle = '#3b2b1e';
    ctx.fillRect(0, 0, 1024, 560);
    for (let p = 0; p < 5; p++) {
        ctx.fillStyle = p % 2 === 0 ? '#443223' : '#3d2c1e';
        ctx.fillRect(0, p * 112 + 3, 1024, 106);
    }

    // Subtle wood grain
    for (let i = 0; i < 120; i++) {
        ctx.strokeStyle = 'rgba(0,0,0,0.18)';
        const y = Math.random() * 560;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(1024, y);
        ctx.stroke();
    }

    ctx.strokeStyle = '#c9a675';
    ctx.lineWidth = 10;
    ctx.strokeRect(20, 20, 984, 520);

    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(0,0,0,0.85)';
    ctx.shadowBlur = 10;

    ctx.fillStyle = '#f5ead7';
    ctx.font = '38px "Segoe UI", sans-serif';
    ctx.fillText('"Every creation starts as a quiet idea', 512, 160);
    ctx.fillText('in a messy room."', 512, 218);

    ctx.fillStyle = '#d8b27c';
    ctx.font = 'italic 34px Georgia, serif';
    ctx.fillText('Thank you for stepping into mine.', 512, 340);

    ctx.fillStyle = '#f5ead7';
    ctx.font = '22px "Segoe UI", sans-serif';
    ctx.fillText('— Md Farhan, B.Tech Electrical Engg. (ZHCET, AMU)', 512, 404);

    return finalizeTexture(c);
}

/**
 * Golden-Hour Coastal Sky Backdrop for outside the window
 */
export function createBeachSkyTexture() {
    const c = makeCanvas(1024, 512);
    const ctx = c.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0.0, '#1e3557');
    grad.addColorStop(0.35, '#596b88');
    grad.addColorStop(0.62, '#d88c6a');
    grad.addColorStop(0.82, '#f6be7e');
    grad.addColorStop(1.0, '#ffdba4');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 512);

    // Warm sun glow
    const sun = ctx.createRadialGradient(540, 340, 10, 540, 340, 190);
    sun.addColorStop(0, 'rgba(255, 248, 220, 1)');
    sun.addColorStop(0.25, 'rgba(255, 210, 130, 0.7)');
    sun.addColorStop(1, 'rgba(255, 160, 90, 0)');
    ctx.fillStyle = sun;
    ctx.fillRect(320, 140, 440, 360);

    return finalizeTexture(c);
}