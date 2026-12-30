// Cinematic Camera Director for 2.5D Storytelling.
// Smooth cubic/quartic interpolation across establishing, medium, close-up,
// dolly, tracking, and arc shots with subtle handheld breathing.

export function easeInOutCubic(k) {
  k = Math.max(0, Math.min(1, k));
  return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
}

export function lerp(a, b, k) { return a + (b - a) * k; }

export function applyCameraShot(camera, shot, localT, totalT) {
  const k = easeInOutCubic(Math.min(1, localT / Math.max(0.1, shot.duration)));
  const px = lerp(shot.camFrom[0], shot.camTo[0], k);
  const py = lerp(shot.camFrom[1], shot.camTo[1], k);
  const pz = lerp(shot.camFrom[2], shot.camTo[2], k);

  const tx = lerp(shot.lookFrom[0], shot.lookTo[0], k);
  const ty = lerp(shot.lookFrom[1], shot.lookTo[1], k);
  const tz = lerp(shot.lookFrom[2], shot.lookTo[2], k);

  // Subtle handheld cinematic breathing for living camera feel
  const breathAmp = shot.breath ?? 0.035;
  const bx = Math.sin(totalT * 0.9) * breathAmp;
  const by = Math.cos(totalT * 1.25) * breathAmp * 0.7;

  camera.position.set(px + bx, py + by, pz);
  camera.lookAt(tx, ty, tz);

  const targetFov = lerp(shot.fovFrom ?? 38, shot.fovTo ?? 38, k);
  if (Math.abs(camera.fov - targetFov) > 0.05) {
    camera.fov = targetFov;
    camera.updateProjectionMatrix();
  }
}
