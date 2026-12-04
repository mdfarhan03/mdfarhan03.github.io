import * as THREE from 'three';
import { buildWorld } from './room.js';

// --- RENDERER & SCENE ---
const canvas = document.getElementById('webgl-canvas');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0a0807);
scene.fog = new THREE.FogExp2(0x16120e, 0.014);

const camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    140
);
// YXZ order ensures smooth first-person head turning without roll distortion
camera.rotation.order = 'YXZ';
camera.position.set(0, 2.25, 9.2);
camera.rotation.set(0.03, 0, 0);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;

// Build all 3D room components
const world = buildWorld(scene);

// --- HUD ELEMENTS ---
const chapterLabel = document.getElementById('chapter-label');
const scrollHint = document.getElementById('scroll-hint');
const progressFill = document.getElementById('progress-fill');

function setChapter(text) {
    if (chapterLabel.textContent !== text) {
        chapterLabel.textContent = text;
    }
}

// --- CINEMATIC SCROLL CHOREOGRAPHY (GSAP ScrollTrigger) ---
gsap.registerPlugin(ScrollTrigger);

const camState = { fov: 60 };

const tl = gsap.timeline({
    scrollTrigger: {
        trigger: '.scroll-track',
        start: 'top top',
        end: 'bottom bottom',
        scrub: 1.1,
        onUpdate: (self) => {
            const p = self.progress;
            progressFill.style.height = `${p * 100}%`;
            scrollHint.style.opacity = p > 0.04 ? '0' : '1';

            if (p < 0.14) setChapter('OUTSIDE THE DOOR');
            else if (p < 0.34) setChapter('ACHIEVEMENTS & MEMORIES');
            else if (p < 0.60) setChapter('MY DESK & MESSY CORNER');
            else if (p < 0.72) setChapter('TURNING ACROSS THE ROOM');
            else if (p < 0.85) setChapter('WINDOW TO THE BEACH');
            else setChapter('A QUICK NOTE OUTSIDE');
        }
    }
});

// 1. Door swings open smoothly into the room
tl.to(world.doorPivot.rotation, {
    y: Math.PI * 0.62,
    duration: 1.4,
    ease: 'power2.inOut'
});

// 2. Walk through the doorway into the room (facing Achievements Wall at Z = -5)
tl.to(camera.position, {
    x: 0,
    y: 2.25,
    z: -0.35,
    duration: 2.2,
    ease: 'power1.inOut'
}, '-=0.55');

tl.to(camera.rotation, {
    x: 0.04,
    y: 0,
    duration: 1.6,
    ease: 'power1.inOut'
}, '<');

// Brief lingering drift to admire medals, certificates & shelf
tl.to(camera.position, {
    z: -1.1,
    duration: 1.0,
    ease: 'none'
});

// 3. Turn POV right toward the Messy Single Bed & Study Table
tl.to(camera.rotation, {
    y: -Math.PI / 2,
    x: -0.06,
    duration: 1.8,
    ease: 'power2.inOut'
});

tl.to(camera.position, {
    x: 0.35,
    y: 2.2,
    z: 0.45,
    duration: 1.8,
    ease: 'power2.inOut'
}, '<');

// Subtle pan along the right wall from messy bed toward the live research laptop
tl.to(camera.position, {
    x: 0.85,
    y: 2.15,
    z: -1.35,
    duration: 1.7,
    ease: 'power1.inOut'
});

// 4. FASTER sweep: Right Wall (-PI/2) -> passes Front Wall (0) -> Left Wall (+PI/2)
// Shorter duration makes this 180-degree head-turn brisk instead of sluggish
tl.to(camera.rotation, {
    y: Math.PI / 2,
    x: 0.02,
    duration: 1.15,
    ease: 'power2.inOut'
});

tl.to(camera.position, {
    x: -0.4,
    y: 2.35,
    z: 0,
    duration: 1.15,
    ease: 'power2.inOut'
}, '<');

// 5. Pause at the Left Window overlooking the beach & flying birds
tl.to(camera.position, {
    x: -2.4,
    y: 2.38,
    z: 0,
    duration: 1.2,
    ease: 'power1.inOut'
});

// 6. Final Focusing Scene: Smooth dolly + telephoto FOV zoom onto the outside signboard
tl.to(camera.position, {
    x: -6.8,
    y: 2.35,
    z: 0,
    duration: 1.8,
    ease: 'power2.inOut'
});

tl.to(camState, {
    fov: 40,
    duration: 1.8,
    ease: 'power2.inOut',
    onUpdate: () => {
        camera.fov = camState.fov;
        camera.updateProjectionMatrix();
    }
}, '<');

// --- REAL-TIME ANIMATION LOOP ---
const clock = new THREE.Clock();
let laptopTimer = 0;

function animate() {
    requestAnimationFrame(animate);
    const dt = clock.getDelta();
    const t = clock.getElapsedTime();

    // 1. Realistic Flickering Vintage Bulb
    const slowWave = Math.sin(t * 7.3) * 0.5 + Math.sin(t * 23.1) * 0.3;
    const suddenDip = Math.sin(t * 3.7) > 0.94 ? (Math.random() * 0.65) : 1.0;
    const flicker = Math.max(0.28, (0.92 + slowWave * 0.08) * suddenDip);
    world.roomLight.intensity = 22 * flicker;
    world.bulbMat.emissiveIntensity = 3.2 * flicker;
    world.porchLight.intensity = 15 + Math.sin(t * 14) * 0.7;

    // 2. Update Live MATLAB/Simulink Laptop Screen (~15 fps for performance)
    laptopTimer += dt;
    if (laptopTimer > 0.065) {
        world.laptopScreen.update(t);
        laptopTimer = 0;
    }

    // 3. Animate Ocean Waves outside window
    const oceanPos = world.ocean.geometry.attributes.position;
    for (let i = 0; i < oceanPos.count; i++) {
        const ox = oceanPos.getX(i);
        const oy = oceanPos.getY(i);
        oceanPos.setZ(i, Math.sin(ox * 0.35 + t * 1.8) * 0.16 + Math.cos(oy * 0.25 + t * 1.4) * 0.12);
    }
    oceanPos.needsUpdate = true;

    // 4. Animate Flying Birds across the beach sky
    world.birds.forEach((b) => {
        b.group.position.z += b.speed * dt;
        if (b.group.position.z > 22) b.group.position.z = -22;
        b.group.position.y = b.baseY + Math.sin(t * 2.2 + b.phase) * 0.45;

        const flap = Math.sin(t * 8.5 + b.phase) * 0.55;
        b.wingL.rotation.z = flap;
        b.wingR.rotation.z = -flap;
    });

    // 5. Gentle drift for atmospheric dust motes
    world.dustParticles.rotation.y = t * 0.018;
    world.dustParticles.position.y = Math.sin(t * 0.4) * 0.08;

    // 6. Subtle sway on loose wall wires
    world.animatedWires.forEach((w, idx) => {
        w.position.y = Math.sin(t * 1.2 + idx) * 0.008;
    });

    renderer.render(scene, camera);
}

animate();

// --- RESIZE HANDLER ---
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});