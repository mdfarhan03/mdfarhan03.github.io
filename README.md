# Md Farhan - The Room (cinematic 3D portfolio)

## Run it
1. Unzip the folder and open it in VS Code.
2. Right-click `index.html` -> **Open with Live Server** (or just double-click index.html - it also works from file://).
3. Click "Enter the room". W/S walk, A/D turn, or use the on-screen joystick. Click or tap the glowing dots.
   Lighting follows the clock; force it with ?time=morning, day, evening or night. Sensitivity: TURN / WALK_SPEED in js/game.js.

No images and no npm needed: every texture/object is generated in code. three.js is included locally (js/three.min.js).
Internet is only used for the optional Google Fonts (Cinzel, Caveat, Permanent Marker, Special Elite); without it the page falls back to system fonts.

## Files
- index.html         page shell + overlays
- css/style.css      captions, nav dots, loader, vignette
- js/config.js       <-- EDIT YOUR TEXT HERE (name plate, certificates, schedule, captions, quotes, final board)
- js/textures.js     procedural canvas textures (walls, floor, certificates, posters, sky, sand...)
- js/props.js        3D objects (door, bed, desk, laptop with live screen, medals, trophies, fan, cables, birds, palms...)
- js/world.js        builds hallway, room, window, beach and places everything
- js/main.js         renderer, flicker lights, scroll-driven camera path, captions

## Tweaks
- New objects, popups (report, exam paper), alarm timing and walkable areas: js/game.js.
- Achievements: js/config.js (add an optional `detail` line to any entry).
- Slow computer? Open index.html?low
