// Articulated 2D Hand-Drawn Cartoon Character Rig for 2.5D Cinematic Integration.
// Strictly preserves original designs:
//   - Michel Siffre, Scientist A, Scientist B (from projects/michel-siffre-63-hari/keyframes)
//   - Amel, Bumara (exact colors/outfits from skill-8swvh2.zip / amel-bumara-isometrik)
// Supports independent head/torso/2-segment arm & leg animation, auto-blinking,
// dialogue lip-sync, facial expressions, secondary motion, grounded feet (y=0),
// contact shadows, and directional cast shadows.
import * as THREE from './vendor/three.module.js';

const INK = '#1d1519';

export const CHARACTER_DEFS = {
  michel: {
    name: 'Michel Siffre',
    skin: '#F8F6F0',
    hair: '#4B3022',
    hat: 'beanie',
    hatColor: '#D4A017',
    outfit: 'jacket',
    main: '#2D8B86',
    second: '#236E6A',
    accent: '#FFFFFF',
    scale: 1.0,
    seed: 11,
  },
  scientist_a: {
    name: 'Ilmuwan Senior',
    skin: '#F8F6F0',
    hair: '#3A2820',
    hat: 'bowler',
    hatColor: '#2B2B2B',
    mustache: true,
    outfit: 'labcoat',
    main: '#EAEAEA',
    second: '#CCCCCC',
    accent: '#C93A2B',
    scale: 1.02,
    seed: 23,
  },
  scientist_b: {
    name: 'Ilmuwan Pengamat',
    skin: '#F8F6F0',
    hair: '#96969C',
    hat: 'bowler',
    hatColor: '#2B2B2B',
    glasses: true,
    outfit: 'vest',
    main: '#6E2C3E',
    second: '#54606A',
    accent: '#E0B84C',
    scale: 0.97,
    seed: 37,
  },
  amel: {
    name: 'Amel',
    skin: '#f8e6d6',
    hair: '#4a2a1e',
    hairStyle: 'wave',
    outfit: 'dress',
    main: '#1f7a4d',
    second: '#fff3da',
    accent: '#7ed492',
    dots: '#bfe8c8',
    shoe: '#3a2620',
    scale: 0.96,
    seed: 51,
  },
  bumara: {
    name: 'Bumara',
    skin: '#f0d2b6',
    hair: '#2a1f1a',
    hairStyle: 'slick',
    outfit: 'hoodie',
    main: '#2e9e4f',
    second: '#ffffff',
    accent: '#d93a2b',
    pants: '#2f5fb3',
    shoe: '#3a2620',
    scale: 0.99,
    seed: 71,
  },
  captain: {
    name: 'Kapten Pelabuhan',
    skin: '#f2dcc4',
    hair: '#5a5552',
    hat: 'cap',
    hatColor: '#1f3654',
    mustache: true,
    outfit: 'captain_coat',
    main: '#233c5a',
    second: '#1a2c42',
    accent: '#e4b84d',
    pants: '#1f2b3a',
    shoe: '#261c18',
    scale: 1.03,
    seed: 83,
  },
  merchant: {
    name: 'Pedagang Rempah',
    skin: '#edd0b0',
    hair: '#3b281f',
    hat: 'beanie',
    hatColor: '#a84e2d',
    outfit: 'vest',
    main: '#b85630',
    second: '#f3ead8',
    accent: '#e5b84c',
    pants: '#4d3b32',
    shoe: '#3a2620',
    scale: 0.97,
    seed: 97,
  },
  dockworker: {
    name: 'Pekerja Dermaga',
    skin: '#e8c7a6',
    hair: '#2d221c',
    hat: 'cap',
    hatColor: '#6d4c32',
    outfit: 'jacket',
    main: '#4a6073',
    second: '#364959',
    accent: '#d9b56e',
    pants: '#3a4652',
    shoe: '#2d221c',
    scale: 1.0,
    seed: 109,
  },
};

// Realistic periodic blinking curve (0 = open, 1 = closed)
function blinkAmount(t, seed = 1) {
  const period = 3.2 + (seed % 7) * 0.22;
  const phase = ((t + seed * 0.73) % period);
  if (phase < 0.08) return phase / 0.08;
  if (phase < 0.14) return 1;
  if (phase < 0.24) return 1 - (phase - 0.14) / 0.10;
  return 0;
}

// Computes smooth 2-segment limb joints & body pose with anticipation / follow-through
function computePose(action, t, seed) {
  const breath = Math.sin(t * 2.2 + seed) * 0.03;
  const p = {
    bobY: breath * 5,
    lean: Math.sin(t * 1.1 + seed) * 0.025,
    headTilt: Math.sin(t * 1.4 + seed) * 0.04,
    headTurn: 0,
    // Angles in radians relative to straight down (0 = down, + = forward/right, - = back/left)
    lArm1: -0.25, lArm2: -0.15,
    rArm1: 0.28, rArm2: 0.18,
    lLeg1: -0.06, lLeg2: 0.04,
    rLeg1: 0.06, rLeg2: -0.04,
    lanternSwing: Math.sin(t * 2.6 + seed) * 0.09,
    mouthOpen: 0,
    exprShift: 0,
    squash: 1 + breath * 0.6,
  };

  if (action === 'walk') {
    const w = t * 6.4;
    const stride = Math.sin(w);
    const liftL = Math.max(0, Math.cos(w));
    const liftR = Math.max(0, -Math.cos(w));
    p.bobY = Math.abs(Math.cos(w)) * -10 + breath * 2;
    p.lean = 0.08 + Math.sin(w * 2) * 0.02;
    p.headTilt = Math.sin(w) * 0.03;
    p.lLeg1 = stride * 0.42; p.lLeg2 = liftL * 0.45;
    p.rLeg1 = -stride * 0.42; p.rLeg2 = liftR * 0.45;
    p.lArm1 = -stride * 0.36; p.lArm2 = -0.2 - liftR * 0.15;
    p.rArm1 = stride * 0.36; p.rArm2 = -0.2 - liftL * 0.15;
    p.lanternSwing = -stride * 0.22;
  } else if (action === 'hold_lantern') {
    const w = t * 4.4;
    const stride = Math.sin(w);
    p.bobY = Math.abs(Math.cos(w)) * -7;
    p.lean = 0.06;
    p.lLeg1 = stride * 0.28; p.lLeg2 = Math.max(0, Math.cos(w)) * 0.32;
    p.rLeg1 = -stride * 0.28; p.rLeg2 = Math.max(0, -Math.cos(w)) * 0.32;
    p.lArm1 = -0.28 - stride * 0.12; p.lArm2 = -0.15;
    p.rArm1 = 0.72; p.rArm2 = 0.38; // Holds lantern forward cleanly
    p.lanternSwing = Math.sin(w - 0.5) * 0.14;
    p.headTurn = 0.16;
  } else if (action === 'point') {
    const emph = Math.sin(t * 4.2) * 0.06;
    p.lean = 0.07;
    p.lArm1 = -0.58; p.lArm2 = 0.95; // Hand on hip
    p.rArm1 = 1.48 + emph; p.rArm2 = 0.08;
    p.headTilt = -0.04;
    p.headTurn = 0.14;
  } else if (action === 'wave') {
    const wv = Math.sin(t * 8.2);
    p.bobY = Math.sin(t * 4.1) * -4;
    p.lArm1 = -0.35; p.lArm2 = -0.12;
    p.rArm1 = 2.35 + wv * 0.24; p.rArm2 = 0.45 + wv * 0.32;
    p.headTilt = wv * 0.06;
  } else if (action === 'laugh') {
    const h = Math.sin(t * 14.0);
    p.bobY = Math.abs(h) * -6;
    p.lean = -0.06 + h * 0.025;
    p.headTilt = -0.08 + h * 0.06;
    p.lArm1 = -0.68; p.lArm2 = 1.05;
    p.rArm1 = 1.52 + h * 0.05; p.rArm2 = 0.08;
    p.mouthOpen = 0.7 + Math.abs(h) * 0.3;
  } else if (action === 'surprised') {
    const j = Math.sin(t * 3.0) * 0.04;
    p.bobY = -8 + j * 10;
    p.lean = -0.05;
    p.lArm1 = -1.75; p.lArm2 = -0.4;
    p.rArm1 = 2.15; p.rArm2 = 0.45;
    p.headTilt = 0.09;
    p.mouthOpen = 0.65;
  } else if (action === 'talk' || action === 'present') {
    const g = Math.sin(t * 5.2);
    p.bobY = Math.sin(t * 2.6) * -3;
    p.lean = Math.sin(t * 2.0) * 0.035;
    p.lArm1 = -0.55 + g * 0.16; p.lArm2 = -0.55;
    p.rArm1 = 0.85 - g * 0.22; p.rArm2 = 0.52 + g * 0.18;
    p.mouthOpen = Math.max(0, Math.sin(t * 10.5) * 0.55 + Math.sin(t * 16.3) * 0.35);
    p.headTilt = Math.sin(t * 3.1) * 0.05;
  } else if (action === 'cheer') {
    const b = Math.abs(Math.sin(t * 6.5));
    p.bobY = -b * 18;
    p.lArm1 = -2.45; p.lArm2 = -0.25;
    p.rArm1 = 2.45; p.rArm2 = 0.25;
    p.lLeg1 = -0.14; p.rLeg1 = 0.14;
    p.mouthOpen = 0.75;
  } else if (action === 'shrug') {
    p.bobY = -3;
    p.lArm1 = -1.15; p.lArm2 = -0.95;
    p.rArm1 = 1.15; p.rArm2 = 0.95;
    p.headTilt = 0.1;
  } else if (action === 'run') {
    const w = t * 11.0;
    const stride = Math.sin(w);
    const liftL = Math.max(0, Math.cos(w));
    const liftR = Math.max(0, -Math.cos(w));
    p.bobY = Math.abs(Math.cos(w)) * -18;
    p.lean = 0.18 + Math.sin(w * 2) * 0.03;
    p.headTilt = -0.05;
    p.lLeg1 = stride * 0.65; p.lLeg2 = liftL * 0.72;
    p.rLeg1 = -stride * 0.65; p.rLeg2 = liftR * 0.72;
    p.lArm1 = -stride * 0.58; p.lArm2 = -0.75;
    p.rArm1 = stride * 0.58; p.rArm2 = -0.75;
  } else if (action === 'turn_look' || action === 'look') {
    const scan = Math.sin(t * 2.4);
    p.bobY = Math.sin(t * 1.8) * -2;
    p.lean = 0.04;
    p.headTurn = action === 'turn_look' ? 0.45 + scan * 0.12 : 0.28 + scan * 0.15;
    p.headTilt = 0.08;
    p.lArm1 = -0.35; p.lArm2 = -0.25;
    p.rArm1 = 0.55; p.rArm2 = 0.75; // Thoughtful chin/curious pose
  } else if (action === 'pickup') {
    const reach = 0.5 + 0.5 * Math.sin(t * 3.0);
    p.bobY = 12 + reach * 8;
    p.lean = 0.22 + reach * 0.10;
    p.headTilt = 0.14;
    p.headTurn = 0.22;
    p.lArm1 = 0.45; p.lArm2 = 0.55;
    p.rArm1 = 0.95 + reach * 0.35; p.rArm2 = 0.35;
    p.lLeg1 = -0.18; p.lLeg2 = 0.28;
    p.rLeg1 = 0.18; p.rLeg2 = 0.22;
  } else if (action === 'open_door') {
    const pull = 0.5 + 0.5 * Math.sin(t * 2.6);
    p.lean = 0.05 - pull * 0.04;
    p.lArm1 = -0.35; p.lArm2 = -0.15;
    p.rArm1 = 1.25 - pull * 0.35; p.rArm2 = 0.32 + pull * 0.25;
    p.headTurn = 0.15;
  } else if (action === 'sit') {
    p.bobY = 26;
    p.lean = -0.02;
    p.lLeg1 = 0.85; p.lLeg2 = -0.82;
    p.rLeg1 = 0.78; p.rLeg2 = -0.78;
    p.lArm1 = -0.28; p.lArm2 = 0.45;
    p.rArm1 = 0.28; p.rArm2 = -0.45;
  } else if (action === 'react_curious') {
    const tilt = Math.sin(t * 2.8) * 0.05;
    p.bobY = -4 + tilt * 12;
    p.lean = 0.10;
    p.headTilt = 0.16 + tilt;
    p.headTurn = 0.24;
    p.lArm1 = -0.58; p.lArm2 = 0.85;
    p.rArm1 = 1.05; p.rArm2 = 0.85;
    p.mouthOpen = 0.22;
  } else if (action === 'interact') {
    const g = Math.sin(t * 4.5);
    p.bobY = Math.sin(t * 2.4) * -3;
    p.lean = 0.06;
    p.lArm1 = -0.42 + g * 0.18; p.lArm2 = -0.38;
    p.rArm1 = 1.05 - g * 0.18; p.rArm2 = 0.42;
    p.mouthOpen = Math.max(0, Math.sin(t * 9.0) * 0.45);
    p.headTurn = 0.2;
  }
  return p;
}

function drawLimb(g, x0, y0, len1, a1, len2, a2, color, width, hasShoe = false, shoeColor = INK, handBall = false) {
  const x1 = x0 + Math.sin(a1) * len1;
  const y1 = y0 + Math.cos(a1) * len1;
  const x2 = x1 + Math.sin(a1 + a2) * len2;
  const y2 = y1 + Math.cos(a1 + a2) * len2;

  g.save();
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.strokeStyle = color;
  g.lineWidth = width;
  g.beginPath();
  g.moveTo(x0, y0);
  g.quadraticCurveTo(x1, y1, x2, y2);
  g.stroke();

  if (handBall) {
    g.fillStyle = color;
    g.beginPath();
    g.arc(x2, y2, width * 0.85, 0, Math.PI * 2);
    g.fill();
  }
  if (hasShoe) {
    g.fillStyle = shoeColor;
    g.beginPath();
    const dir = Math.sign(a1 + a2) || 1;
    g.ellipse(x2 + dir * 7, y2 + 2, 13, 6.5, 0, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
  return [x2, y2];
}

function drawLantern(g, hx, hy, swing) {
  g.save();
  g.translate(hx, hy);
  g.rotate(swing);
  // Warm glow halo behind lantern
  const glow = g.createRadialGradient(0, 44, 6, 0, 44, 72);
  glow.addColorStop(0, 'rgba(255,210,108,0.85)');
  glow.addColorStop(0.45, 'rgba(245,140,42,0.34)');
  glow.addColorStop(1, 'rgba(245,140,42,0.0)');
  g.fillStyle = glow;
  g.beginPath(); g.arc(0, 44, 72, 0, Math.PI * 2); g.fill();

  // Wire handle
  g.strokeStyle = '#3d2a20';
  g.lineWidth = 4;
  g.beginPath(); g.arc(0, 12, 15, Math.PI, 0, false); g.stroke();

  // Red vintage body
  g.fillStyle = '#c83728';
  g.strokeStyle = INK;
  g.lineWidth = 4.5;
  g.beginPath();
  g.roundRect(-18, 22, 36, 42, 9);
  g.fill(); g.stroke();

  // Glass window
  const fg = g.createRadialGradient(0, 43, 2, 0, 43, 18);
  fg.addColorStop(0, '#fff7cc');
  fg.addColorStop(0.65, '#f6b33c');
  fg.addColorStop(1, '#c95a20');
  g.fillStyle = fg;
  g.beginPath(); g.roundRect(-11, 29, 22, 26, 6); g.fill(); g.stroke();

  // Cap & base
  g.fillStyle = '#a8291e';
  g.beginPath(); g.roundRect(-22, 16, 44, 9, 4); g.fill(); g.stroke();
  g.beginPath(); g.roundRect(-22, 60, 44, 10, 4); g.fill(); g.stroke();
  g.restore();
}

export function drawCharacterToCanvas(ctx, id, state = {}) {
  const def = CHARACTER_DEFS[id] || CHARACTER_DEFS.michel;
  const W = ctx.canvas.width, H = ctx.canvas.height;
  ctx.clearRect(0, 0, W, H);

  const t = state.t ?? 0;
  const action = state.action ?? 'idle';
  const expr = state.expr ?? 'neutral';
  const facing = state.facing ?? 1;
  const speak = state.speak ?? 0;
  const hasLantern = Boolean(state.lantern);
  const pose = computePose(action, t, def.seed);
  const blink = state.forceBlink ? 1 : blinkAmount(t, def.seed);
  const mouthOpen = Math.max(pose.mouthOpen, speak);

  ctx.save();
  // Anchor ground line cleanly at bottom of canvas (y = H - 22)
  const groundY = H - 26;
  ctx.translate(W * 0.5, groundY);
  ctx.scale(facing * def.scale, def.scale);

  // Feet coordinates relative to hip
  const hipY = -175 + pose.bobY;
  const legLen1 = 84, legLen2 = 88;
  // Slightly wider stance for solid silhouette
  drawLimb(ctx, -28, hipY + 12, legLen1, pose.lLeg1, legLen2, pose.lLeg2, def.pants || INK, def.pants ? 16 : 9, true, def.shoe || INK, false);
  drawLimb(ctx, 28, hipY + 12, legLen1, pose.rLeg1, legLen2, pose.rLeg2, def.pants || INK, def.pants ? 16 : 9, true, def.shoe || INK, false);

  // Upper body group (leans from hip)
  ctx.save();
  ctx.translate(0, hipY);
  ctx.rotate(pose.lean);
  ctx.scale(1 / Math.sqrt(pose.squash), pose.squash);

  // Back arm (left)
  drawLimb(ctx, -64, -108, 66, pose.lArm1, 64, pose.lArm2, INK, 9, false, INK, true);

  // Torso
  ctx.fillStyle = def.main;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 8.5;
  if (def.outfit === 'dress') {
    // Amel leaf-patterned green A-line dress
    ctx.beginPath();
    ctx.moveTo(-48, -124);
    ctx.lineTo(48, -124);
    ctx.lineTo(78, 22);
    ctx.quadraticCurveTo(0, 34, -78, 22);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Leaf dots motif
    ctx.fillStyle = def.dots || '#bfe8c8';
    for (let r = 0; r < 4; r++) {
      for (let c = -2; c <= 2; c++) {
        ctx.beginPath();
        ctx.ellipse(c * 24 + (r % 2) * 10, -92 + r * 28, 6, 4, 0.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Collar + belt accent
    ctx.fillStyle = def.second;
    ctx.beginPath(); ctx.ellipse(0, -122, 34, 14, 0, 0, Math.PI); ctx.fill(); ctx.stroke();
    ctx.fillStyle = def.accent;
    ctx.fillRect(-54, -56, 108, 12);
    ctx.strokeRect(-54, -56, 108, 12);
  } else {
    // Classic capsule torso (Michel, Scientist A, Scientist B, Bumara)
    ctx.beginPath();
    ctx.ellipse(0, -68, 72, 92, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Subtle fabric shading on side
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, -68, 68, 88, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.beginPath(); ctx.ellipse(-52, -58, 48, 92, 0, 0, Math.PI * 2); ctx.fill();

    if (def.outfit === 'jacket') {
      // Michel collar + single white button
      ctx.strokeStyle = INK; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-26, -156); ctx.lineTo(0, -124); ctx.lineTo(26, -156); ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(0, -104, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (def.outfit === 'labcoat') {
      // Scientist A double-breasted white coat + red pocket pen
      ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.moveTo(-24, -156); ctx.lineTo(0, -110); ctx.lineTo(24, -156); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -110); ctx.lineTo(0, 26); ctx.stroke();
      ctx.fillStyle = INK;
      for (const ry of [-88, -56, -24]) {
        ctx.beginPath(); ctx.arc(-20, ry, 6.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(20, ry, 6.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(24, -114, 24, 18); ctx.strokeRect(24, -114, 24, 18);
      ctx.fillStyle = def.accent; ctx.fillRect(32, -126, 7, 16);
    } else if (def.outfit === 'vest') {
      // Scientist B maroon vest over grey shirt + gold badge chain
      ctx.fillStyle = def.second;
      ctx.beginPath(); ctx.moveTo(-26, -156); ctx.lineTo(0, -96); ctx.lineTo(26, -156); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = def.accent; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-20, -70); ctx.quadraticCurveTo(8, -48, 30, -78); ctx.stroke();
      ctx.fillStyle = def.accent; ctx.fillRect(-26, -86, 10, 20);
      ctx.strokeStyle = 'rgba(0,0,0,0.16)'; ctx.lineWidth = 3;
      for (let x = -56; x <= 56; x += 18) { ctx.beginPath(); ctx.moveTo(x, -140); ctx.lineTo(x, 20); ctx.stroke(); }
    } else if (def.outfit === 'hoodie') {
      // Bumara green hoodie with white drawstrings & red front pocket accent
      ctx.fillStyle = def.second;
      ctx.strokeStyle = INK; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-18, -146); ctx.lineTo(-14, -104); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(18, -146); ctx.lineTo(14, -104); ctx.stroke();
      ctx.fillStyle = def.accent;
      ctx.beginPath(); ctx.roundRect(-36, -54, 72, 34, 10); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }

  // Front arm (right) + optional lantern
  const [rx, ry] = drawLimb(ctx, 64, -108, 68, pose.rArm1, 64, pose.rArm2, INK, 9, false, INK, true);
  if (hasLantern) drawLantern(ctx, rx, ry, pose.lanternSwing);

  // Head
  ctx.save();
  ctx.translate(0, -228);
  ctx.rotate(pose.headTilt);

  // Hair behind head (Amel wave)
  if (def.hairStyle === 'wave') {
    ctx.fillStyle = def.hair;
    ctx.strokeStyle = INK; ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.ellipse(0, 4, 104, 92, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
  }

  // Round head base
  ctx.fillStyle = def.skin;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 8.5;
  ctx.beginPath();
  ctx.ellipse(0, 0, 92, 84, 0, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();

  // Subtle rim shade inside head
  ctx.save();
  ctx.beginPath(); ctx.ellipse(0, 0, 88, 80, 0, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = 'rgba(130,115,105,0.13)';
  ctx.beginPath(); ctx.ellipse(-70, 10, 44, 86, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Side hair for Michel / Bumara / Scientist
  if (def.hair && !def.hairStyle) {
    ctx.fillStyle = def.hair;
    ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(-68, -14, 24, 0.7, Math.PI * 1.9);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(68, -14, 20, Math.PI * 1.1, Math.PI * 2.2);
    ctx.fill();
  }
  if (def.hairStyle === 'slick') {
    ctx.fillStyle = def.hair;
    ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(0, -48, 82, 34, 0, Math.PI, 0, false);
    ctx.quadraticCurveTo(28, -22, -72, -32);
    ctx.fill(); ctx.stroke();
  }
  if (def.hairStyle === 'wave') {
    ctx.fillStyle = def.hair;
    ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(0, -44, 86, 38, 0, Math.PI, 0, false);
    ctx.quadraticCurveTo(36, -16, -84, -30);
    ctx.fill(); ctx.stroke();
  }

  // Hat (Michel mustard beanie / Scientist bowler)
  if (def.hat === 'beanie') {
    ctx.fillStyle = def.hatColor;
    ctx.strokeStyle = INK; ctx.lineWidth = 7.5;
    ctx.beginPath();
    ctx.ellipse(0, -34, 88, 60, 0, Math.PI, 0, false);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Vertical knit ribs
    ctx.strokeStyle = 'rgba(72,46,12,0.45)'; ctx.lineWidth = 3.5;
    for (let x = -60; x <= 60; x += 20) {
      ctx.beginPath(); ctx.moveTo(x, -34); ctx.quadraticCurveTo(x * 0.7, -86, 0, -93); ctx.stroke();
    }
    // Folded cuff
    ctx.fillStyle = def.hatColor;
    ctx.strokeStyle = INK; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.roundRect(-92, -46, 184, 24, 10); ctx.fill(); ctx.stroke();
  } else if (def.hat === 'bowler') {
    ctx.fillStyle = def.hatColor;
    ctx.strokeStyle = INK; ctx.lineWidth = 7.5;
    ctx.beginPath(); ctx.ellipse(0, -56, 70, 48, 0, Math.PI, 0, false); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, -48, 102, 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.beginPath(); ctx.ellipse(-22, -74, 24, 10, -0.35, 0, Math.PI * 2); ctx.fill();
  } else if (def.hat === 'cap') {
    ctx.fillStyle = def.hatColor;
    ctx.strokeStyle = INK; ctx.lineWidth = 7.5;
    ctx.beginPath(); ctx.ellipse(0, -52, 86, 46, 0, Math.PI, 0, false); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(-84, -56, 168, 20, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1b1d24';
    ctx.beginPath(); ctx.ellipse(18, -38, 66, 12, 0.04, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (def.accent && def.outfit === 'captain_coat') {
      ctx.fillStyle = def.accent;
      ctx.beginPath(); ctx.arc(0, -68, 8, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Facial features shifted subtly by headTurn for 2.5D perspective
  const fx = pose.headTurn * 36;
  const eyeY = -4;
  const eyeL = -26 + fx, eyeR = 26 + fx;

  // Eyebrows
  ctx.strokeStyle = INK; ctx.lineWidth = 5.5; ctx.lineCap = 'round';
  const browLift = expr === 'surprised' ? -14 : expr === 'curious' ? -9 : expr === 'worried' ? -4 : expr === 'happy' || expr === 'laugh' ? -6 : 0;
  const browAng = expr === 'worried' ? 0.25 : expr === 'determined' ? -0.25 : expr === 'curious' ? -0.16 : 0;
  for (const [ex, side] of [[eyeL, -1], [eyeR, 1]]) {
    ctx.beginPath();
    ctx.moveTo(ex - 13, eyeY - 22 + browLift + browAng * side * 12);
    ctx.lineTo(ex + 13, eyeY - 22 + browLift - browAng * side * 12);
    ctx.stroke();
  }

  // Eyes (with realistic blink & laughing arcs)
  if (expr === 'laugh' || (expr === 'happy' && blink > 0.6)) {
    ctx.lineWidth = 6.5;
    for (const ex of [eyeL, eyeR]) {
      ctx.beginPath(); ctx.arc(ex, eyeY + 4, 12, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    }
  } else if (blink > 0.65) {
    ctx.lineWidth = 5.5;
    for (const ex of [eyeL, eyeR]) {
      ctx.beginPath(); ctx.moveTo(ex - 11, eyeY); ctx.lineTo(ex + 11, eyeY); ctx.stroke();
    }
  } else {
    const sy = Math.max(0.2, 1 - blink * 0.85);
    ctx.fillStyle = INK;
    for (const ex of [eyeL, eyeR]) {
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, expr === 'surprised' ? 8 : 7, (expr === 'surprised' ? 11 : 9.5) * sy, 0, 0, Math.PI * 2);
      ctx.fill();
      if (def.glasses) {
        ctx.strokeStyle = '#33343a'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(ex, eyeY, 17, 0, Math.PI * 2); ctx.stroke();
      }
    }
    if (def.glasses) {
      ctx.strokeStyle = '#33343a'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(eyeL + 17, eyeY); ctx.lineTo(eyeR - 17, eyeY); ctx.stroke();
    }
  }

  // Mustache (Scientist A)
  if (def.mustache) {
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.moveTo(fx, 18);
    ctx.bezierCurveTo(fx - 18, 6, fx - 44, 34, fx - 54, 14);
    ctx.bezierCurveTo(fx - 46, 38, fx - 12, 34, fx, 26);
    ctx.bezierCurveTo(fx + 12, 34, fx + 46, 38, fx + 54, 14);
    ctx.bezierCurveTo(fx + 44, 34, fx + 18, 6, fx, 18);
    ctx.fill();
  }

  // Mouth (expression + lip-sync openness)
  const my = def.mustache ? 38 : 30;
  ctx.strokeStyle = INK; ctx.lineWidth = 5.5;
  if (mouthOpen > 0.28 || expr === 'laugh') {
    ctx.fillStyle = '#4a1b22';
    ctx.beginPath();
    const mh = 10 + mouthOpen * 18;
    const mw = expr === 'surprised' ? 16 : 24;
    ctx.ellipse(fx, my + 4, mw, mh, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    // Tongue hint
    ctx.fillStyle = '#d46b76';
    ctx.beginPath(); ctx.ellipse(fx, my + mh * 0.55, mw * 0.55, mh * 0.35, 0, 0, Math.PI); ctx.fill();
  } else if (expr === 'happy') {
    ctx.beginPath(); ctx.arc(fx, my - 4, 18, 0.2, Math.PI - 0.2); ctx.stroke();
  } else if (expr === 'curious') {
    ctx.fillStyle = '#4a1b22';
    ctx.beginPath(); ctx.ellipse(fx + 2, my + 2, 10, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (expr === 'worried') {
    ctx.beginPath(); ctx.arc(fx, my + 14, 16, Math.PI + 0.35, -0.35); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(fx - 16, my); ctx.lineTo(fx + 16, my); ctx.stroke();
  }

  ctx.restore(); // head
  ctx.restore(); // torso
  ctx.restore(); // base
}

export class Character25D {
  constructor(id, shadowTex, opts = {}) {
    this.id = id;
    this.height = opts.height ?? 1.85;
    this.canvas = document.createElement('canvas');
    this.canvas.width = 512;
    this.canvas.height = 768;
    this.ctx = this.canvas.getContext('2d');
    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.minFilter = THREE.LinearFilter;

    this.group = new THREE.Group();

    // Character vertical plane anchored so feet sit STRICTLY at local y = 0
    const aspect = this.canvas.width / this.canvas.height;
    const geo = new THREE.PlaneGeometry(this.height * aspect, this.height);
    geo.translate(0, this.height / 2, 0);
    this.material = new THREE.MeshBasicMaterial({
      map: this.texture,
      transparent: true,
      alphaTest: 0.04,
      side: THREE.DoubleSide,
      color: new THREE.Color(opts.tint || '#ffffff'),
    });
    this.mesh = new THREE.Mesh(geo, this.material);
    this.group.add(this.mesh);

    // Soft grounded contact shadow directly beneath feet
    this.contactShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(this.height * 0.62, this.height * 0.28),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
      })
    );
    this.contactShadow.rotation.x = -Math.PI / 2;
    this.contactShadow.position.y = 0.014;
    this.group.add(this.contactShadow);

    // Directional projected shadow stretched away from light source
    this.castShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(this.height * 0.52, this.height * 0.82),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        opacity: 0.36,
        depthWrite: false,
      })
    );
    this.castShadow.rotation.x = -Math.PI / 2;
    this.castShadow.position.set(0.32, 0.012, -0.35);
    this.castShadow.rotation.z = -0.55;
    this.group.add(this.castShadow);
  }

  update(state, camera) {
    drawCharacterToCanvas(this.ctx, this.id, state);
    this.texture.needsUpdate = true;

    if (state.position) {
      this.group.position.set(state.position[0], state.position[1], state.position[2]);
    }
    if (state.tint) {
      this.material.color.set(state.tint);
    }
    // Billboard smoothly on Y axis so character always matches camera perspective
    if (camera) {
      const dx = camera.position.x - this.group.position.x;
      const dz = camera.position.z - this.group.position.z;
      this.mesh.rotation.y = Math.atan2(dx, dz);
    }
  }
}
