# Demo runbook

This runbook describes a repeatable demonstration. The no-camera path is suitable for screen sharing; live gesture tracking requires a webcam and browser permission.

## 45-second no-camera demo

1. Open the GitHub Pages demo after completing the one-time Pages activation in the project README, or run the site locally.
2. Leave **Demo mode** running.
3. Show the six geometry buttons and select **Heart**, **Saturn**, then **Galaxy** to demonstrate direct manipulation.
4. Select **Demo mode**. The system cycles through all six shapes automatically while the particle field pulses and rotates.
5. Pause, resume, and reset the field to show the interaction controls.

Expected result: the particle cloud morphs smoothly between recognizable forms; no webcam permission prompt appears in demo mode.

## Live hand-tracking demo

1. Open the site over HTTPS (or run it on `localhost`).
2. Click **Enable camera** and grant browser camera permission.
3. Hold one hand in view, palm facing the camera. Keep the full hand inside the preview.
4. Spread four fingers to cycle to the next shape. Hold the hand steady briefly; a cooldown prevents repeated switching.
5. Bring thumb and index fingertips close together to expand the particle field.
6. Move the hand around the frame to perturb particles near the mapped hand position.
7. Click **Stop camera**. The video preview disappears and media tracks are stopped.

Expected result: the status changes to Tracking, the gesture meter responds, an open palm advances the geometry, and a pinch expands the point cloud. The camera can be stopped without reloading the page.

## Verification checklist

- [ ] Page loads and the 3D field renders.
- [ ] All six geometry buttons switch the particle target.
- [ ] Demo mode cycles shapes with no camera permission.
- [ ] Pause/resume freezes and restarts animation.
- [ ] Reset returns to the sphere and starts demo mode.
- [ ] Camera starts only after the user clicks Enable camera.
- [ ] Permission denial leaves demo mode usable.
- [ ] Stopping camera ends the media tracks.
- [ ] Mobile layout keeps the controls usable.

## Recording suggestion

For a portfolio capture, record the 45-second no-camera demo first, then add a short live camera segment. Do not show the webcam preview unless the presenter has granted permission and is comfortable displaying it.
