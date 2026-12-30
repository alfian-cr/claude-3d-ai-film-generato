// Cinematic Camera Director for 2.5D Storytelling.
// Smooth cubic/quartic interpolation across establishing, medium, close-up,
// dolly, tracking, and arc shots with subtle handheld breathing.

export function easeInOutCubic(k) {
  k = Math.max(0, Math.min(1, k));
  return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
}

export function easeOutQuad(k) {
  k = Math.max(0, Math.min(1, k));
  return 1 - (1 - k) * (1 - k);
}

export function lerp(a, b, k) { return a + (b - a) * k; }

export const CINEMATIC_SHOT_TYPES = new Set([
  'ESTABLISHING',
  'MEDIUM',
  'MEDIUM_TWO_SHOT',
  'CLOSE_UP',
  'REACTION_SHOT',
  'OVER_SHOULDER',
  'TRACKING',
  'SIDE_TRACKING',
  'DOLLY_IN',
  'ENV_REVEAL',
]);

export function applyCameraShot(camera, shot, localT, totalT) {
  const rawK = Math.max(0, Math.min(1, localT / Math.max(0.1, shot.duration)));
  const k = (shot.easing === 'linear') ? rawK : (shot.easing === 'outQuad' ? easeOutQuad(rawK) : easeInOutCubic(rawK));

  const camFrom = typeof shot.camFrom === 'function' ? shot.camFrom(localT, totalT) : shot.camFrom;
  const camTo = typeof shot.camTo === 'function' ? shot.camTo(localT, totalT) : shot.camTo;
  const lookFrom = typeof shot.lookFrom === 'function' ? shot.lookFrom(localT, totalT) : shot.lookFrom;
  const lookTo = typeof shot.lookTo === 'function' ? shot.lookTo(localT, totalT) : shot.lookTo;

  const px = lerp(camFrom[0], camTo[0], k);
  const py = lerp(camFrom[1], camTo[1], k);
  const pz = lerp(camFrom[2], camTo[2], k);

  const tx = lerp(lookFrom[0], lookTo[0], k);
  const ty = lerp(lookFrom[1], lookTo[1], k);
  const tz = lerp(lookFrom[2], lookTo[2], k);

  // Subtle handheld cinematic breathing tailored by shot type
  const defaultBreath = shot.shotType === 'CLOSE_UP' || shot.shotType === 'REACTION_SHOT' ? 0.018 : 0.032;
  const breathAmp = shot.breath ?? defaultBreath;
  const bx = Math.sin(totalT * 0.95) * breathAmp;
  const by = Math.cos(totalT * 1.3) * breathAmp * 0.65;

  camera.position.set(px + bx, py + by, pz);
  camera.lookAt(tx, ty, tz);

  const targetFov = lerp(shot.fovFrom ?? 38, shot.fovTo ?? 38, k);
  if (Math.abs(camera.fov - targetFov) > 0.05) {
    camera.fov = targetFov;
    camera.updateProjectionMatrix();
  }
}
