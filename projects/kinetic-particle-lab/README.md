# Kinetic Particle Lab

A browser-based 3D particle experience built with **Three.js** and **MediaPipe Tasks Vision**. The particle cloud morphs between six mathematical geometries and responds to live hand landmarks.

## Live demo

The intended GitHub Pages URL is:

**https://princekumar06.github.io/PRINCEKUMAR06/projects/kinetic-particle-lab/**

The source and workflow are committed. GitHub requires a one-time Pages setup in this repository before the live URL can become available:

1. Open the repository **Settings → Pages**.
2. Under **Build and deployment**, set **Source** to **GitHub Actions** and save.
3. Open **Actions → Deploy Kinetic Particle Lab to GitHub Pages** and run the workflow (or push another project change).

The workflow is configured to deploy the repository after Pages is enabled. GitHub's Actions token cannot enable Pages for this repository automatically, so the one-time setting must be changed by a repository administrator.

## Features

- 11,000 GPU-rendered particles using a custom vertex/fragment shader.
- Six morph targets: sphere, heart, Saturn, flower, galaxy, and helix.
- Live webcam hand tracking through MediaPipe Hand Landmarker.
- Open-palm gesture cycles the geometry; pinch expands the field; hand position perturbs nearby particles.
- Demo mode automatically morphs shapes without requesting camera access.
- Manual shape controls, pause/resume, reset, responsive layout, and GPU-to-CPU inference fallback.
- Hand landmark inference runs in the browser. Camera access is opt-in and the camera stream is stopped when tracking is stopped.

## Run locally

Camera access requires a secure context (`https://` or `http://localhost`). You can run the static site with Python:

```bash
cd projects/kinetic-particle-lab
python -m http.server 8000
```

Open <http://localhost:8000>. Click **Demo mode** for a no-camera walkthrough, or **Enable camera** and grant permission to use hand tracking.

No build step or API key is required. The app loads Three.js, MediaPipe Tasks Vision, and the hand model from their public CDNs at runtime, so an internet connection is required.

## Gesture mapping

| Input | Result |
|---|---|
| Open palm (four fingers extended) | Advance to the next geometry |
| Pinch (thumb and index finger close) | Expand the particle field |
| Move hand | Repel/perturb particles near the hand position |
| Demo mode | Automatically cycle all geometries without camera access |

## Stack

- Three.js `0.164.1` — WebGL scene, buffer geometry, shader material, animation.
- MediaPipe Tasks Vision `0.10.14` — on-device hand landmark inference.
- Vanilla HTML, CSS, and JavaScript modules — no bundler.

## Browser notes

Use an up-to-date Chrome, Edge, Firefox, or Safari browser with WebGL and WebAssembly support. Webcam access is available only in secure contexts and may be restricted by browser permissions or device policy. If GPU inference is unavailable, the app attempts CPU inference.

## Project structure

```text
projects/kinetic-particle-lab/
├── index.html      # Complete browser prototype
├── README.md       # Setup and technical notes
└── DEMO.md         # Repeatable demo and verification checklist
```

## Credits and attribution

The interaction concept was prototyped from a Three.js + MediaPipe hand-controlled particle experiment and then reworked into this standalone demo with updated hand-tracking APIs, interaction states, UI controls, and error handling.
