import * as THREE from 'three';
import {
    createTraditionalWallTexture,
    createWoodFloorTexture,
    createAgedWoodTexture,
    createWelcomeSignTexture,
    createNameplateTexture,
    createCertificateTexture,
    createScheduleBoardTexture,
    createWallQuotesTexture,
    createAnimatedLaptopScreen,
    createBeachSignTexture,
    createBeachSkyTexture
} from './textures.js';

export function buildWorld(scene) {
    const wallTex = createTraditionalWallTexture(2, 1);
    const floorTex = createWoodFloorTexture(3, 3);
    const darkWoodTex = createAgedWoodTexture('#3b281a');
    const medWoodTex = createAgedWoodTexture('#5c4028');

    const wallMat = new THREE.MeshStandardMaterial({
        map: wallTex,
        roughness: 0.92,
        metalness: 0.04
    });
    const floorMat = new THREE.MeshStandardMaterial({
        map: floorTex,
        roughness: 0.72,
        metalness: 0.05
    });
    const ceilingMat = new THREE.MeshStandardMaterial({
        color: 0x26211c,
        roughness: 0.95
    });
    const darkWoodMat = new THREE.MeshStandardMaterial({
        map: darkWoodTex,
        roughness: 0.75
    });
    const medWoodMat = new THREE.MeshStandardMaterial({
        map: medWoodTex,
        roughness: 0.65
    });

    // =========================================================================
    // 1. ROOM SHELL (X: -5..5, Y: 0..5.5, Z: -5..5) + EXTERIOR CORRIDOR (Z: 5..12)
    // =========================================================================
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(10.4, 17.5), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, 3.5);
    floor.receiveShadow = true;
    scene.add(floor);

    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(10.4, 17.5), ceilingMat);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(0, 5.5, 3.5);
    scene.add(ceiling);

    // Front Interior Wall (Achievements Wall at Z = -5)
    const frontWall = new THREE.Mesh(new THREE.BoxGeometry(10.2, 5.5, 0.2), wallMat);
    frontWall.position.set(0, 2.75, -5.05);
    frontWall.receiveShadow = true;
    scene.add(frontWall);

    // Right Wall (Bed & Study Desk at X = +5, extends into exterior hallway)
    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 5.5, 17.2), wallMat);
    rightWall.position.set(5.05, 2.75, 3.5);
    rightWall.receiveShadow = true;
    scene.add(rightWall);

    // Exterior Left Corridor Wall (Z = 5..12)
    const extLeftWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 5.5, 7.2), wallMat);
    extLeftWall.position.set(-5.05, 2.75, 8.5);
    scene.add(extLeftWall);

    // Entrance Wall (Z = +5) with REAL Doorway Opening (X: -1.1..1.1, Y: 0..3.6)
    const doorWallLeft = new THREE.Mesh(new THREE.BoxGeometry(3.9, 5.5, 0.25), wallMat);
    doorWallLeft.position.set(-3.05, 2.75, 5.0);
    doorWallLeft.castShadow = true;
    doorWallLeft.receiveShadow = true;
    scene.add(doorWallLeft);

    const doorWallRight = new THREE.Mesh(new THREE.BoxGeometry(3.9, 5.5, 0.25), wallMat);
    doorWallRight.position.set(3.05, 2.75, 5.0);
    doorWallRight.castShadow = true;
    doorWallRight.receiveShadow = true;
    scene.add(doorWallRight);

    const doorWallTop = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.9, 0.25), wallMat);
    doorWallTop.position.set(0, 4.55, 5.0);
    doorWallTop.castShadow = true;
    scene.add(doorWallTop);

    // Left Wall (X = -5) with REAL Window Opening (Z: -2.1..2.1, Y: 1.4..4.0)
    const winWallBack = new THREE.Mesh(new THREE.BoxGeometry(0.25, 5.5, 2.9), wallMat);
    winWallBack.position.set(-5.0, 2.75, -3.55);
    winWallBack.receiveShadow = true;
    scene.add(winWallBack);

    const winWallFront = new THREE.Mesh(new THREE.BoxGeometry(0.25, 5.5, 2.9), wallMat);
    winWallFront.position.set(-5.0, 2.75, 3.55);
    winWallFront.receiveShadow = true;
    scene.add(winWallFront);

    const winWallBottom = new THREE.Mesh(new THREE.BoxGeometry(0.25, 1.4, 4.2), wallMat);
    winWallBottom.position.set(-5.0, 0.7, 0);
    winWallBottom.receiveShadow = true;
    scene.add(winWallBottom);

    const winWallTop = new THREE.Mesh(new THREE.BoxGeometry(0.25, 1.5, 4.2), wallMat);
    winWallTop.position.set(-5.0, 4.75, 0);
    scene.add(winWallTop);

    // Wooden Skirting Boards (Baseboards)
    const addBaseboard = (w, d, x, z) => {
        const b = new THREE.Mesh(new THREE.BoxGeometry(w, 0.22, d), darkWoodMat);
        b.position.set(x, 0.11, z);
        scene.add(b);
    };
    addBaseboard(10, 0.08, 0, -4.92);
    addBaseboard(0.08, 10, 4.92, 0);
    addBaseboard(0.08, 10, -4.86, 0);

    // =========================================================================
    // 2. ENTRANCE DOOR (HINGED 3D), WELCOME SIGN & NAME PLATE
    // =========================================================================
    // 3D Door Frame Trim
    const trimL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.7, 0.34), darkWoodMat);
    trimL.position.set(-1.14, 1.85, 5.0);
    scene.add(trimL);
    const trimR = trimL.clone();
    trimR.position.x = 1.14;
    scene.add(trimR);
    const trimT = new THREE.Mesh(new THREE.BoxGeometry(2.48, 0.18, 0.36), darkWoodMat);
    trimT.position.set(0, 3.68, 5.0);
    scene.add(trimT);

    // Hinged Door Pivot (pivots at left edge x = -1.1, swings inward into room)
    const doorPivot = new THREE.Group();
    doorPivot.position.set(-1.1, 0, 5.0);
    scene.add(doorPivot);

    const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(2.18, 3.58, 0.12), medWoodMat);
    doorPanel.position.set(1.09, 1.79, 0);
    doorPanel.castShadow = true;
    doorPanel.receiveShadow = true;
    doorPivot.add(doorPanel);

    // 3D Carved Door Inset Panels (4 panels on front & back)
    const insetMat = new THREE.MeshStandardMaterial({ color: 0x3e2a1b, roughness: 0.8 });
    [[-0.45, 2.55], [0.45, 2.55], [-0.45, 1.05], [0.45, 1.05]].forEach(([px, py]) => {
        const inset = new THREE.Mesh(new THREE.BoxGeometry(0.72, 1.08, 0.16), insetMat);
        inset.position.set(1.09 + px, py, 0);
        doorPivot.add(inset);
    });

    // Brass Door Handle
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4a44a, metalness: 0.85, roughness: 0.25 });
    const handlePlate = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.32, 0.18), brassMat);
    handlePlate.position.set(1.94, 1.72, 0);
    doorPivot.add(handlePlate);
    const knobOut = new THREE.Mesh(new THREE.SphereGeometry(0.065, 16, 16), brassMat);
    knobOut.position.set(1.94, 1.72, 0.14);
    doorPivot.add(knobOut);
    const knobIn = knobOut.clone();
    knobIn.position.z = -0.14;
    doorPivot.add(knobIn);

    // "WELCOME" Signboard above door (Exterior facing +Z)
    const welcomeBoard = new THREE.Mesh(
        new THREE.BoxGeometry(2.7, 0.72, 0.1),
        new THREE.MeshStandardMaterial({ map: createWelcomeSignTexture(), roughness: 0.7 })
    );
    welcomeBoard.position.set(0, 4.35, 5.18);
    scene.add(welcomeBoard);

    // Name Plate on the right side of the door (Exterior facing +Z)
    const namePlate = new THREE.Mesh(
        new THREE.BoxGeometry(1.15, 0.54, 0.06),
        new THREE.MeshStandardMaterial({ map: createNameplateTexture(), roughness: 0.45, metalness: 0.35 })
    );
    namePlate.position.set(2.05, 2.45, 5.16);
    scene.add(namePlate);

    // =========================================================================
    // 3. FLOATING / HANGING 3D WIRES ON WALLS & CEILING
    // =========================================================================
    const wireMat = new THREE.MeshStandardMaterial({ color: 0x151515, roughness: 0.65, metalness: 0.2 });
    const copperWireMat = new THREE.MeshStandardMaterial({ color: 0x3b2618, roughness: 0.5, metalness: 0.3 });
    const animatedWires = [];

    function addCatenaryWire(points, radius = 0.022, mat = wireMat, sway = false) {
        const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
        const geom = new THREE.TubeGeometry(curve, 36, radius, 8, false);
        const mesh = new THREE.Mesh(geom, mat);
        mesh.castShadow = true;
        scene.add(mesh);
        if (sway) animatedWires.push(mesh);
        return mesh;
    }

    // Loose wires draping across the Front Wall (Achievements wall)
    addCatenaryWire([[-4.9, 4.9, -4.85], [-2.5, 4.35, -4.78], [0, 4.75, -4.85], [2.6, 4.25, -4.76], [4.9, 4.85, -4.85]], 0.024, wireMat, true);
    addCatenaryWire([[-4.9, 4.5, -4.82], [-3.2, 3.85, -4.75], [-1.4, 4.45, -4.85]], 0.016, copperWireMat);

    // Wires running along Right Wall above bed & dropping to study desk
    addCatenaryWire([[4.85, 4.85, -4.85], [4.76, 4.35, -2.5], [4.85, 4.7, 0.2], [4.74, 4.2, 2.8], [4.85, 4.8, 4.8]], 0.024, wireMat, true);
    addCatenaryWire([[4.86, 4.4, -2.2], [4.82, 2.8, -2.1], [4.75, 1.35, -2.05]], 0.018, wireMat); // drop to desk power strip

    // Wires draping along Left Wall above the window
    addCatenaryWire([[-4.85, 4.85, -4.8], [-4.75, 4.3, -2.2], [-4.85, 4.6, 0.2], [-4.76, 4.25, 2.6], [-4.85, 4.8, 4.8]], 0.022, wireMat, true);

    // Exterior corridor wire above the WELCOME sign
    addCatenaryWire([[-4.9, 4.9, 5.2], [-1.8, 4.55, 5.26], [1.9, 4.62, 5.24], [4.9, 4.9, 5.2]], 0.022, wireMat);

    // =========================================================================
    // 4. FLICKERING VINTAGE CEILING BULB + EXTERIOR PORCH LIGHT
    // =========================================================================
    const bulbCord = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 1.4, 8), wireMat);
    bulbCord.position.set(0, 4.8, 0);
    scene.add(bulbCord);

    const bulbSocket = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.16, 12), brassMat);
    bulbSocket.position.set(0, 4.08, 0);
    scene.add(bulbSocket);

    const bulbMat = new THREE.MeshStandardMaterial({
        color: 0xffd28a,
        emissive: 0xffa834,
        emissiveIntensity: 3.0,
        roughness: 0.2
    });
    const bulbMesh = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 16), bulbMat);
    bulbMesh.position.set(0, 3.92, 0);
    scene.add(bulbMesh);

    const roomLight = new THREE.PointLight(0xffb45c, 22, 18, 1.5);
    roomLight.position.set(0, 3.8, 0);
    roomLight.castShadow = true;
    roomLight.shadow.mapSize.set(1024, 1024);
    roomLight.shadow.bias = -0.002;
    scene.add(roomLight);

    // Warm exterior porch light over the door
    const porchLight = new THREE.PointLight(0xffb86c, 16, 12, 1.6);
    porchLight.position.set(0, 4.6, 6.4);
    scene.add(porchLight);

    // Soft ambient fill + warm sunset bounce from the beach window
    scene.add(new THREE.AmbientLight(0x463d35, 0.65));
    const windowSunLight = new THREE.DirectionalLight(0xffb574, 1.8);
    windowSunLight.position.set(-18, 6, 1);
    scene.add(windowSunLight);

    // =========================================================================
    // 5. FRONT WALL (Z = -5): ACHIEVEMENTS — 3D FRAMES, MEDALS & TROPHY SHELF
    // =========================================================================
    function addFramedCertificate(x, y, title, sub, org, accent) {
        const group = new THREE.Group();
        group.position.set(x, y, -4.9);

        // Outer 3D Wooden Frame
        const frame = new THREE.Mesh(new THREE.BoxGeometry(1.72, 1.26, 0.08), darkWoodMat);
        frame.castShadow = true;
        group.add(frame);

        // Certificate Print
        const art = new THREE.Mesh(
            new THREE.PlaneGeometry(1.52, 1.06),
            new THREE.MeshStandardMaterial({
                map: createCertificateTexture(title, sub, org, accent),
                roughness: 0.35
            })
        );
        art.position.z = 0.045;
        group.add(art);

        scene.add(group);
    }

    addFramedCertificate(-2.45, 3.35, '1ST PRIZE — SRS ’26', 'Model Presentation Winner', 'IEEE NTC • IIT Indore', '#c89b2b');
    addFramedCertificate(0.0, 3.45, '2ND PRIZE — IMPACT ’26', 'V2I Smart Safety Signage', 'Dept. of Electronics, AMU', '#a07828');
    addFramedCertificate(2.45, 3.35, 'BEST SOCIAL IMPACT', 'Kisan Mitra AI Crop Detection', 'EDIC ML Club • AMU', '#2e7d52');
    addFramedCertificate(-1.25, 1.9, 'LIT SCHOLAR 2025–26', 'Lead Ignite Transform Award', 'LIT Scholarship Committee', '#8c5a2b');
    addFramedCertificate(1.25, 1.9, '3RD PRIZE — DRONE COMP', 'Autonomous Drone Prototype', 'ZHCET Technical Fest', '#41698c');

    // Wooden Trophy Shelf & 3D Trophies / Hardware Props
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.1, 0.5), medWoodMat);
    shelf.position.set(0, 1.02, -4.68);
    shelf.castShadow = true;
    shelf.receiveShadow = true;
    scene.add(shelf);

    // 3D Gold Trophy Cup
    const trophyBase = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.24), darkWoodMat);
    trophyBase.position.set(-0.9, 1.13, -4.66);
    scene.add(trophyBase);
    const trophyStem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.2, 12), brassMat);
    trophyStem.position.set(-0.9, 1.28, -4.66);
    scene.add(trophyStem);
    const trophyCup = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.06, 0.24, 16), brassMat);
    trophyCup.position.set(-0.9, 1.48, -4.66);
    scene.add(trophyCup);

    // Miniature 3D Drone Model on Shelf
    const droneBody = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.28), new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.4 }));
    droneBody.position.set(0.9, 1.12, -4.66);
    scene.add(droneBody);
    [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]].forEach(([dx, dz]) => {
        const rotor = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.015, 12), new THREE.MeshStandardMaterial({ color: 0x00bcd4 }));
        rotor.position.set(0.9 + dx, 1.17, -4.66 + dz);
        scene.add(rotor);
    });

    // Hanging 3D Medals Rack (right side of front wall)
    const rackBar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.5, 10), darkWoodMat);
    rackBar.rotation.z = Math.PI / 2;
    rackBar.position.set(3.2, 2.0, -4.84);
    scene.add(rackBar);

    const medalColors = [0xffd700, 0xc0c0c0, 0xcd7f32, 0xffc107];
    const ribbonColors = [0x991b1b, 0x1e3a8a, 0x166534, 0x7c2d12];
    medalColors.forEach((mc, idx) => {
        const mx = 2.68 + idx * 0.34;
        const ribbon = new THREE.Mesh(
            new THREE.BoxGeometry(0.07, 0.42, 0.015),
            new THREE.MeshStandardMaterial({ color: ribbonColors[idx], roughness: 0.85 })
        );
        ribbon.position.set(mx, 1.78, -4.83);
        scene.add(ribbon);

        const disc = new THREE.Mesh(
            new THREE.CylinderGeometry(0.11, 0.11, 0.025, 20),
            new THREE.MeshStandardMaterial({ color: mc, metalness: 0.85, roughness: 0.22 })
        );
        disc.rotation.x = Math.PI / 2;
        disc.position.set(mx, 1.53, -4.82);
        scene.add(disc);
    });

    // =========================================================================
    // 6. RIGHT WALL (X = +5): MESSY SINGLE BED + STUDY DESK + LAPTOP + QUOTES
    // =========================================================================
    // --- A. TOTALLY MESSED-UP SINGLE BED (Back-Right Corner) ---
    const bedGroup = new THREE.Group();
    bedGroup.position.set(3.1, 0, 2.65);
    scene.add(bedGroup);

    // Bed Frame & Headboard
    const bedBase = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.42, 2.05), darkWoodMat);
    bedBase.position.set(0, 0.35, 0);
    bedBase.castShadow = true;
    bedBase.receiveShadow = true;
    bedGroup.add(bedBase);

    const headboard = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.45, 2.1), darkWoodMat);
    headboard.position.set(1.68, 0.75, 0);
    bedGroup.add(headboard);

    // Mattress
    const mattress = new THREE.Mesh(
        new THREE.BoxGeometry(3.25, 0.26, 1.92),
        new THREE.MeshStandardMaterial({ color: 0xd9d2c5, roughness: 0.92 })
    );
    mattress.position.set(-0.02, 0.68, 0);
    mattress.receiveShadow = true;
    bedGroup.add(mattress);

    // Crumpled / Messy Blanket (Vertex-displaced high-res mesh)
    const blanketGeom = new THREE.PlaneGeometry(2.55, 2.15, 26, 22);
    const posAttr = blanketGeom.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
        const bx = posAttr.getX(i);
        const by = posAttr.getY(i);
        // Organic messy folds & rumples
        const fold =
            Math.sin(bx * 3.4 + by * 2.1) * 0.11 +
            Math.cos(bx * 6.0 - by * 4.5) * 0.055 +
            Math.sin(by * 2.5) * 0.06;
        posAttr.setZ(i, fold);
    }
    blanketGeom.computeVertexNormals();
    const blanket = new THREE.Mesh(
        blanketGeom,
        new THREE.MeshStandardMaterial({ color: 0x3b526b, roughness: 0.95, side: THREE.DoubleSide })
    );
    blanket.rotation.x = -Math.PI / 2;
    blanket.rotation.z = 0.14; // Crooked!
    blanket.position.set(-0.35, 0.92, 0.12);
    blanket.castShadow = true;
    bedGroup.add(blanket);

    // Askew Pillows
    const pillowMat = new THREE.MeshStandardMaterial({ color: 0xe6dcc8, roughness: 0.9 });
    const pillow1 = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.2, 0.95), pillowMat);
    pillow1.position.set(1.18, 0.91, -0.32);
    pillow1.rotation.set(0.08, 0.25, -0.18);
    bedGroup.add(pillow1);

    const pillow2 = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.18, 0.8), new THREE.MeshStandardMaterial({ color: 0x8c4a3c, roughness: 0.9 }));
    pillow2.position.set(0.92, 0.92, 0.45);
    pillow2.rotation.set(-0.1, -0.42, 0.12);
    bedGroup.add(pillow2);

    // Football on the floor beside the bed (Sulaiman Hall striker touch)
    const football = new THREE.Mesh(
        new THREE.SphereGeometry(0.22, 18, 18),
        new THREE.MeshStandardMaterial({ color: 0xeaeaea, roughness: 0.65 })
    );
    football.position.set(1.1, 0.22, 2.2);
    football.castShadow = true;
    scene.add(football);

    // --- B. STUDY TABLE WITH LIVE RESEARCH LAPTOP & BOOKS (Front-Right) ---
    const deskGroup = new THREE.Group();
    deskGroup.position.set(4.1, 0, -1.7);
    scene.add(deskGroup);

    const deskTop = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.08, 2.8), medWoodMat);
    deskTop.position.set(0, 1.35, 0);
    deskTop.castShadow = true;
    deskTop.receiveShadow = true;
    deskGroup.add(deskTop);

    // 4 Table Legs
    [[-0.64, -1.28], [0.64, -1.28], [-0.64, 1.28], [0.64, 1.28]].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.35, 0.09), darkWoodMat);
        leg.position.set(lx, 0.675, lz);
        leg.castShadow = true;
        deskGroup.add(leg);
    });

    // Wooden Study Chair (slightly pulled out & angled)
    const chairGroup = new THREE.Group();
    chairGroup.position.set(2.9, 0, -1.55);
    chairGroup.rotation.y = 0.35;
    scene.add(chairGroup);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.07, 0.75), darkWoodMat);
    seat.position.y = 0.78;
    chairGroup.add(seat);
    const chairBack = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.85, 0.75), darkWoodMat);
    chairBack.position.set(-0.34, 1.2, 0);
    chairGroup.add(chairBack);
    [[-0.32, -0.32], [0.32, -0.32], [-0.32, 0.32], [0.32, 0.32]].forEach(([cx, cz]) => {
        const cLeg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.78, 0.06), darkWoodMat);
        cLeg.position.set(cx, 0.39, cz);
        chairGroup.add(cLeg);
    });

    // 3D Open Laptop with Live Research Screen
    const laptopGroup = new THREE.Group();
    laptopGroup.position.set(0.05, 1.4, -0.15);
    laptopGroup.rotation.y = -Math.PI / 2 - 0.12; // Faces slightly toward room/camera
    deskGroup.add(laptopGroup);

    const laptopMat = new THREE.MeshStandardMaterial({ color: 0x20242a, metalness: 0.7, roughness: 0.3 });
    const laptopBase = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.035, 0.58), laptopMat);
    laptopGroup.add(laptopBase);

    const laptopLid = new THREE.Group();
    laptopLid.position.set(0, 0.02, -0.28);
    laptopLid.rotation.x = -0.22; // Open ~103 degrees
    laptopGroup.add(laptopLid);

    const lidBack = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.56, 0.028), laptopMat);
    lidBack.position.set(0, 0.28, 0);
    laptopLid.add(lidBack);

    const laptopScreen = createAnimatedLaptopScreen();
    const screenPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(0.8, 0.5),
        new THREE.MeshBasicMaterial({ map: laptopScreen.texture })
    );
    screenPlane.position.set(0, 0.28, 0.018);
    laptopLid.add(screenPlane);

    // Subtle cyan glow emitted by the laptop screen
    const laptopGlow = new THREE.PointLight(0x38bdf8, 2.2, 3.2, 1.8);
    laptopGlow.position.set(3.8, 1.85, -1.85);
    scene.add(laptopGlow);

    // 3D Stack of Engineering Books on Desk
    const bookSpecs = [
        { w: 0.44, h: 0.08, d: 0.32, color: 0x7c2d12, rot: 0.05 },
        { w: 0.42, h: 0.07, d: 0.30, color: 0x1e3a5f, rot: -0.12 },
        { w: 0.40, h: 0.06, d: 0.28, color: 0x2d5a3c, rot: 0.18 },
        { w: 0.36, h: 0.05, d: 0.26, color: 0x8a6d29, rot: -0.04 }
    ];
    let bookY = 1.43;
    bookSpecs.forEach(b => {
        const bm = new THREE.Mesh(
            new THREE.BoxGeometry(b.w, b.h, b.d),
            new THREE.MeshStandardMaterial({ color: b.color, roughness: 0.8 })
        );
        bm.position.set(0.15, bookY, 0.88);
        bm.rotation.y = b.rot;
        bm.castShadow = true;
        deskGroup.add(bm);
        bookY += b.h;
    });

    // Coffee Mug + Breadboard/Microcontroller Prop
    const mug = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.07, 0.16, 14),
        new THREE.MeshStandardMaterial({ color: 0xd9cbb8, roughness: 0.4 })
    );
    mug.position.set(-0.35, 1.47, 0.62);
    deskGroup.add(mug);

    const breadboard = new THREE.Mesh(
        new THREE.BoxGeometry(0.34, 0.025, 0.18),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.6 })
    );
    breadboard.position.set(-0.22, 1.405, -0.95);
    deskGroup.add(breadboard);

    // Warm Study Desk Lamp
    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.04, 14), brassMat);
    lampBase.position.set(0.32, 1.41, -1.08);
    deskGroup.add(lampBase);
    const lampNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.62, 8), brassMat);
    lampNeck.position.set(0.32, 1.72, -1.08);
    deskGroup.add(lampNeck);
    const lampShade = new THREE.Mesh(
        new THREE.ConeGeometry(0.18, 0.22, 16, 1, true),
        new THREE.MeshStandardMaterial({ color: 0x1e4d38, roughness: 0.5, side: THREE.DoubleSide })
    );
    lampShade.position.set(0.22, 1.98, -1.02);
    lampShade.rotation.z = 0.35;
    deskGroup.add(lampShade);

    const deskLampLight = new THREE.PointLight(0xffcb85, 5.5, 5.5, 1.8);
    deskLampLight.position.set(4.15, 1.9, -2.65);
    scene.add(deskLampLight);

    // --- C. WALL QUOTES & SCHEDULE CORKBOARD ABOVE DESK (X = +4.92) ---
    const quotesBoard = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, 1.15, 2.1),
        new THREE.MeshStandardMaterial({ map: createWallQuotesTexture(), roughness: 0.75 })
    );
    quotesBoard.position.set(4.91, 3.15, -1.75);
    scene.add(quotesBoard);

    const scheduleBoard = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 1.25, 1.85),
        new THREE.MeshStandardMaterial({ map: createScheduleBoardTexture(), roughness: 0.85 })
    );
    scheduleBoard.position.set(4.91, 3.05, 1.45);
    scene.add(scheduleBoard);

    // =========================================================================
    // 7. LEFT WALL (X = -5): 3D WINDOW + BEACH + OCEAN + FLYING BIRDS + SIGNBOARD
    // =========================================================================
    // 3D Wooden Window Frame & Sill
    const sill = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, 4.45), darkWoodMat);
    sill.position.set(-5.0, 1.4, 0);
    scene.add(sill);
    const winTopFrame = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.12, 4.45), darkWoodMat);
    winTopFrame.position.set(-5.0, 4.02, 0);
    scene.add(winTopFrame);
    const winSideA = new THREE.Mesh(new THREE.BoxGeometry(0.35, 2.7, 0.14), darkWoodMat);
    winSideA.position.set(-5.0, 2.7, -2.12);
    scene.add(winSideA);
    const winSideB = winSideA.clone();
    winSideB.position.z = 2.12;
    scene.add(winSideB);

    // Open wooden shutters swung outward so the beach view is unobstructed
    const shutterL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.55, 0.9), medWoodMat);
    shutterL.position.set(-5.45, 2.7, -2.55);
    shutterL.rotation.y = 0.55;
    scene.add(shutterL);
    const shutterR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.55, 0.9), medWoodMat);
    shutterR.position.set(-5.45, 2.7, 2.55);
    shutterR.rotation.y = -0.55;
    scene.add(shutterR);

    // Outside Coastal Sky Dome/Backdrop (at X = -58)
    const skyWall = new THREE.Mesh(
        new THREE.PlaneGeometry(95, 48),
        new THREE.MeshBasicMaterial({ map: createBeachSkyTexture() })
    );
    skyWall.rotation.y = Math.PI / 2;
    skyWall.position.set(-56, 12, 0);
    scene.add(skyWall);

    // Golden Beach Sand
    const beachSand = new THREE.Mesh(
        new THREE.PlaneGeometry(24, 70),
        new THREE.MeshStandardMaterial({ color: 0xd9b37c, roughness: 0.95 })
    );
    beachSand.rotation.x = -Math.PI / 2;
    beachSand.position.set(-16.5, -0.2, 0);
    scene.add(beachSand);

    // Animated Ocean Plane
    const oceanGeom = new THREE.PlaneGeometry(36, 75, 32, 32);
    const oceanMat = new THREE.MeshStandardMaterial({
        color: 0x1d5f7a,
        roughness: 0.25,
        metalness: 0.35
    });
    const ocean = new THREE.Mesh(oceanGeom, oceanMat);
    ocean.rotation.x = -Math.PI / 2;
    ocean.position.set(-44, -0.35, 0);
    scene.add(ocean);

    // Palm Trees on the Beach
    function addPalmTree(x, z, scale = 1) {
        const palm = new THREE.Group();
        palm.position.set(x, -0.2, z);
        palm.scale.setScalar(scale);

        const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4e3524, roughness: 0.9 });
        const leafMat = new THREE.MeshStandardMaterial({ color: 0x2c5e34, roughness: 0.8, side: THREE.DoubleSide });

        // Curved 3D trunk
        const trunkCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(0, 0, 0),
            new THREE.Vector3(0.4, 2.4, 0.2),
            new THREE.Vector3(0.9, 4.8, 0.1),
            new THREE.Vector3(1.1, 6.8, 0)
        ]);
        const trunk = new THREE.Mesh(new THREE.TubeGeometry(trunkCurve, 12, 0.18, 8, false), trunkMat);
        palm.add(trunk);

        // Fronds
        for (let i = 0; i < 6; i++) {
            const frond = new THREE.Mesh(new THREE.ConeGeometry(0.45, 2.8, 4), leafMat);
            frond.position.set(1.1, 6.8, 0);
            frond.rotation.z = Math.PI / 2.4;
            frond.rotation.y = (i / 6) * Math.PI * 2;
            palm.add(frond);
        }
        scene.add(palm);
    }
    addPalmTree(-18, -7.5, 1.05);
    addPalmTree(-22, 8.2, 0.95);
    addPalmTree(-15, 12.0, 1.15);

    // Animated 3D Flying Birds over the Beach
    const birds = [];
    const birdMat = new THREE.MeshBasicMaterial({ color: 0x1a1715, side: THREE.DoubleSide });
    for (let i = 0; i < 8; i++) {
        const bird = new THREE.Group();
        const leftWing = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.18), birdMat);
        leftWing.position.x = -0.27;
        const rightWing = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.18), birdMat);
        rightWing.position.x = 0.27;

        const wingLGroup = new THREE.Group();
        wingLGroup.add(leftWing);
        const wingRGroup = new THREE.Group();
        wingRGroup.add(rightWing);

        bird.add(wingLGroup, wingRGroup);
        bird.position.set(
            -22 - Math.random() * 18,
            4.5 + Math.random() * 5.0,
            (Math.random() - 0.5) * 26
        );
        bird.rotation.y = Math.PI / 2;
        scene.add(bird);

        birds.push({
            group: bird,
            wingL: wingLGroup,
            wingR: wingRGroup,
            speed: 1.6 + Math.random() * 1.4,
            phase: Math.random() * Math.PI * 2,
            baseY: bird.position.y
        });
    }

    // Outside Wooden Signboard (Target for Final Focusing Scene)
    const signGroup = new THREE.Group();
    signGroup.position.set(-12.2, 0, 0);
    scene.add(signGroup);

    // Two wooden posts planted in the sand
    [-1.4, 1.4].forEach(pz => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 2.9, 10), darkWoodMat);
        post.position.set(0, 1.25, pz);
        signGroup.add(post);
    });

    const beachSignBoard = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 1.95, 3.65),
        new THREE.MeshStandardMaterial({ map: createBeachSignTexture(), roughness: 0.72 })
    );
    beachSignBoard.position.set(0, 2.35, 0);
    signGroup.add(beachSignBoard);

    // Subtle warm spotlight on the outside signboard so it reads crisply on zoom
    const signLight = new THREE.PointLight(0xffd6a5, 14, 12, 1.4);
    signLight.position.set(-9.2, 3.4, 0.5);
    scene.add(signLight);

    // =========================================================================
    // 8. FLOATING ATMOSPHERIC DUST MOTES
    // =========================================================================
    const dustCount = 180;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
        dustPos[i * 3] = (Math.random() - 0.5) * 9.2;
        dustPos[i * 3 + 1] = 0.4 + Math.random() * 4.6;
        dustPos[i * 3 + 2] = (Math.random() - 0.5) * 9.2;
    }
    const dustGeom = new THREE.BufferGeometry();
    dustGeom.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
        color: 0xffdfad,
        size: 0.035,
        transparent: true,
        opacity: 0.45
    });
    const dustParticles = new THREE.Points(dustGeom, dustMat);
    scene.add(dustParticles);

    return {
        doorPivot,
        roomLight,
        bulbMat,
        porchLight,
        laptopScreen,
        ocean,
        birds,
        dustParticles,
        animatedWires
    };
}