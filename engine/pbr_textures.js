// Procedural PBR Texture Generator for Cinematic 2.5D Environments.
// Produces paired albedo (map), bumpMap, and roughnessMap CanvasTextures
// so every 3D surface has tactile depth instead of flat untextured shading.
import * as THREE from './vendor/three.module.js';

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(size = 512) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  return [c, c.getContext('2d')];
}

function finalize(canvas, repeatX = 1, repeatY = 1, isSRGB = false) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  if (isSRGB) tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createRockPBR(repeatX = 2, repeatY = 2, baseHex = '#6c5a49') {
  const size = 512;
  const rng = mulberry32(101);
  const [ac, ag] = makeCanvas(size);
  const [bc, bg] = makeCanvas(size);
  const [rc, rg] = makeCanvas(size);

  ag.fillStyle = baseHex;
  ag.fillRect(0, 0, size, size);
  bg.fillStyle = '#808080';
  bg.fillRect(0, 0, size, size);
  rg.fillStyle = '#d4d4d4';
  rg.fillRect(0, 0, size, size);

  // Horizontal sedimentary rock strata
  for (let y = 0; y < size; y += 6 + Math.floor(rng() * 14)) {
    const shade = (rng() - 0.5) * 32;
    const h = 4 + rng() * 16;
    ag.fillStyle = shade > 0 ? `rgba(215,190,158,${0.08 + rng() * 0.14})` : `rgba(38,30,26,${0.12 + rng() * 0.18})`;
    ag.fillRect(0, y, size, h);
    const bv = Math.max(20, Math.min(240, 128 + shade * 2.1));
    bg.fillStyle = `rgb(${bv},${bv},${bv})`;
    bg.fillRect(0, y, size, h);
  }

  // Faceted rock chunks and crevices
  for (let i = 0; i < 420; i++) {
    const x = rng() * size, y = rng() * size;
    const w = 14 + rng() * 68, h = 8 + rng() * 34;
    const bright = rng() > 0.48;
    ag.fillStyle = bright
      ? `rgba(204,178,146,${0.05 + rng() * 0.1})`
      : `rgba(28,22,19,${0.08 + rng() * 0.16})`;
    ag.beginPath();
    ag.ellipse(x, y, w * 0.5, h * 0.5, (rng() - 0.5) * 0.45, 0, Math.PI * 2);
    ag.fill();

    const v = bright ? 165 + rng() * 65 : 40 + rng() * 60;
    bg.fillStyle = `rgba(${v},${v},${v},0.32)`;
    bg.beginPath();
    bg.ellipse(x, y, w * 0.5, h * 0.5, (rng() - 0.5) * 0.45, 0, Math.PI * 2);
    bg.fill();

    const rv = bright ? 200 + rng() * 45 : 230 + rng() * 25;
    rg.fillStyle = `rgba(${rv},${rv},${rv},0.28)`;
    rg.fillRect(x - w * 0.4, y - h * 0.4, w * 0.8, h * 0.8);
  }

  // Fine mineral cracks
  ag.strokeStyle = 'rgba(24,18,15,0.45)';
  bg.strokeStyle = 'rgba(15,15,15,0.75)';
  for (let i = 0; i < 36; i++) {
    let x = rng() * size, y = rng() * size;
    const len = 3 + Math.floor(rng() * 5);
    ag.lineWidth = bg.lineWidth = 1 + rng() * 2.2;
    ag.beginPath(); bg.beginPath();
    ag.moveTo(x, y); bg.moveTo(x, y);
    for (let s = 0; s < len; s++) {
      x += (rng() - 0.5) * 44;
      y += (rng() - 0.35) * 28;
      ag.lineTo(x, y); bg.lineTo(x, y);
    }
    ag.stroke(); bg.stroke();
  }

  return {
    map: finalize(ac, repeatX, repeatY, true),
    bumpMap: finalize(bc, repeatX, repeatY, false),
    roughnessMap: finalize(rc, repeatX, repeatY, false),
  };
}

export function createDirtPBR(repeatX = 4, repeatY = 4) {
  const size = 512;
  const rng = mulberry32(202);
  const [ac, ag] = makeCanvas(size);
  const [bc, bg] = makeCanvas(size);

  ag.fillStyle = '#7c6248';
  ag.fillRect(0, 0, size, size);
  bg.fillStyle = '#808080';
  bg.fillRect(0, 0, size, size);

  for (let i = 0; i < 1800; i++) {
    const x = rng() * size, y = rng() * size;
    const r = 1 + rng() * 4.5;
    const t = rng();
    ag.fillStyle = t > 0.65 ? 'rgba(196,166,128,0.42)' : t > 0.3 ? 'rgba(92,70,50,0.45)' : 'rgba(52,40,30,0.4)';
    ag.beginPath(); ag.arc(x, y, r, 0, Math.PI * 2); ag.fill();

    const bv = t > 0.6 ? 190 : 75;
    bg.fillStyle = `rgba(${bv},${bv},${bv},0.4)`;
    bg.beginPath(); bg.arc(x, y, r, 0, Math.PI * 2); bg.fill();
  }

  return {
    map: finalize(ac, repeatX, repeatY, true),
    bumpMap: finalize(bc, repeatX, repeatY, false),
  };
}

export function createWoodPBR(repeatX = 1, repeatY = 1, baseHex = '#8d623e') {
  const size = 512;
  const rng = mulberry32(303);
  const [ac, ag] = makeCanvas(size);
  const [bc, bg] = makeCanvas(size);

  ag.fillStyle = baseHex;
  ag.fillRect(0, 0, size, size);
  bg.fillStyle = '#909090';
  bg.fillRect(0, 0, size, size);

  const planks = 6;
  const pw = size / planks;
  for (let p = 0; p < planks; p++) {
    const x0 = p * pw;
    const tone = (rng() - 0.5) * 26;
    ag.fillStyle = tone > 0 ? `rgba(235,195,145,${0.12 + rng() * 0.1})` : `rgba(45,28,16,${0.12 + rng() * 0.1})`;
    ag.fillRect(x0, 0, pw, size);

    // Grain fibers
    for (let g = 0; g < 36; g++) {
      const gx = x0 + 3 + rng() * (pw - 6);
      ag.strokeStyle = rng() > 0.5 ? 'rgba(52,32,16,0.28)' : 'rgba(218,176,130,0.18)';
      ag.lineWidth = 1 + rng() * 2;
      ag.beginPath();
      ag.moveTo(gx, 0);
      ag.bezierCurveTo(gx + (rng() - 0.5) * 10, size * 0.35, gx + (rng() - 0.5) * 10, size * 0.65, gx, size);
      ag.stroke();
      bg.strokeStyle = rng() > 0.5 ? 'rgba(110,110,110,0.4)' : 'rgba(170,170,170,0.4)';
      bg.lineWidth = 1.2;
      bg.beginPath(); bg.moveTo(gx, 0); bg.lineTo(gx, size); bg.stroke();
    }

    // Plank seam
    ag.fillStyle = 'rgba(30,18,10,0.75)';
    ag.fillRect(x0, 0, 3.5, size);
    bg.fillStyle = '#181818';
    bg.fillRect(x0, 0, 4, size);
  }

  return {
    map: finalize(ac, repeatX, repeatY, true),
    bumpMap: finalize(bc, repeatX, repeatY, false),
  };
}

export function createPavingPBR(repeatX = 6, repeatY = 1.5) {
  const size = 512;
  const rng = mulberry32(404);
  const [ac, ag] = makeCanvas(size);
  const [bc, bg] = makeCanvas(size);

  ag.fillStyle = '#dcc59e';
  ag.fillRect(0, 0, size, size);
  bg.fillStyle = '#999999';
  bg.fillRect(0, 0, size, size);

  const tiles = 4;
  const ts = size / tiles;
  for (let y = 0; y < tiles; y++) {
    for (let x = 0; x < tiles; x++) {
      const shade = (rng() - 0.5) * 18;
      ag.fillStyle = shade > 0 ? `rgba(255,244,220,${0.18})` : `rgba(140,112,78,${0.16})`;
      ag.fillRect(x * ts + 4, y * ts + 4, ts - 8, ts - 8);
      ag.strokeStyle = '#9e8462';
      ag.lineWidth = 6;
      ag.strokeRect(x * ts + 2, y * ts + 2, ts - 4, ts - 4);
      bg.strokeStyle = '#222222';
      bg.lineWidth = 8;
      bg.strokeRect(x * ts + 2, y * ts + 2, ts - 4, ts - 4);
    }
  }
  for (let i = 0; i < 650; i++) {
    ag.fillStyle = rng() > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(90,70,45,0.1)';
    ag.fillRect(rng() * size, rng() * size, 3, 3);
  }
  return {
    map: finalize(ac, repeatX, repeatY, true),
    bumpMap: finalize(bc, repeatX, repeatY, false),
  };
}

export function createGrassPBR(repeatX = 6, repeatY = 4) {
  const size = 512;
  const rng = mulberry32(505);
  const [ac, ag] = makeCanvas(size);
  const [bc, bg] = makeCanvas(size);

  ag.fillStyle = '#5f9e49';
  ag.fillRect(0, 0, size, size);
  bg.fillStyle = '#787878';
  bg.fillRect(0, 0, size, size);

  for (let i = 0; i < 2400; i++) {
    const x = rng() * size, y = rng() * size;
    const h = 5 + rng() * 11;
    ag.strokeStyle = rng() > 0.48 ? 'rgba(130,192,90,0.48)' : 'rgba(54,110,42,0.45)';
    ag.lineWidth = 1.4;
    ag.beginPath();
    ag.moveTo(x, y);
    ag.lineTo(x + (rng() - 0.5) * 6, y - h);
    ag.stroke();

    const v = rng() > 0.5 ? 165 : 95;
    bg.strokeStyle = `rgba(${v},${v},${v},0.35)`;
    bg.beginPath(); bg.moveTo(x, y); bg.lineTo(x, y - h); bg.stroke();
  }
  return {
    map: finalize(ac, repeatX, repeatY, true),
    bumpMap: finalize(bc, repeatX, repeatY, false),
  };
}

export function createAsphaltPBR(repeatX = 10, repeatY = 2) {
  const size = 512;
  const rng = mulberry32(606);
  const [ac, ag] = makeCanvas(size);
  const [bc, bg] = makeCanvas(size);
  ag.fillStyle = '#40434e';
  ag.fillRect(0, 0, size, size);
  bg.fillStyle = '#808080';
  bg.fillRect(0, 0, size, size);
  for (let i = 0; i < 2600; i++) {
    const x = rng() * size, y = rng() * size;
    const light = rng() > 0.5;
    ag.fillStyle = light ? 'rgba(115,120,136,0.28)' : 'rgba(30,32,38,0.34)';
    ag.fillRect(x, y, 2 + rng() * 2, 2 + rng() * 2);
    bg.fillStyle = light ? 'rgba(180,180,180,0.35)' : 'rgba(60,60,60,0.35)';
    bg.fillRect(x, y, 2, 2);
  }
  return {
    map: finalize(ac, repeatX, repeatY, true),
    bumpMap: finalize(bc, repeatX, repeatY, false),
  };
}

export function createContactShadowTex() {
  const size = 256;
  const [c, g] = makeCanvas(size);
  const grad = g.createRadialGradient(size / 2, size / 2, 8, size / 2, size / 2, size * 0.46);
  grad.addColorStop(0, 'rgba(18,14,12,0.68)');
  grad.addColorStop(0.5, 'rgba(18,14,12,0.32)');
  grad.addColorStop(1, 'rgba(18,14,12,0.0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createVolumetricShaftTex(rgb = '255,222,162') {
  const [c, g] = makeCanvas(256);
  const grad = g.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, `rgba(${rgb},0.34)`);
  grad.addColorStop(0.45, `rgba(${rgb},0.14)`);
  grad.addColorStop(1, `rgba(${rgb},0.0)`);
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  // Soft horizontal feathering
  g.globalCompositeOperation = 'destination-in';
  const hg = g.createLinearGradient(0, 0, 256, 0);
  hg.addColorStop(0, 'rgba(0,0,0,0)');
  hg.addColorStop(0.5, 'rgba(0,0,0,1)');
  hg.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = hg;
  g.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createCobblePBR(repeatX = 6, repeatY = 6) {
  const size = 512;
  const rng = mulberry32(707);
  const [ac, ag] = makeCanvas(size);
  const [bc, bg] = makeCanvas(size);
  const [rc, rg] = makeCanvas(size);

  ag.fillStyle = '#4a433b';
  ag.fillRect(0, 0, size, size);
  bg.fillStyle = '#262626';
  bg.fillRect(0, 0, size, size);
  rg.fillStyle = '#d8d8d8';
  rg.fillRect(0, 0, size, size);

  const rows = 10;
  const cols = 8;
  const rh = size / rows;
  const cw = size / cols;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const x = c * cw + off + 3;
      const y = r * rh + 3;
      const w = cw - 6;
      const h = rh - 6;
      const v = Math.floor(118 + (rng() - 0.5) * 44);
      const warm = Math.floor((rng() - 0.3) * 18);
      ag.fillStyle = `rgb(${v + warm},${v - 2},${v - 10})`;
      ag.beginPath(); ag.roundRect(x, y, w, h, 8); ag.fill();
      ag.strokeStyle = 'rgba(28,22,18,0.55)';
      ag.lineWidth = 2.5;
      ag.stroke();

      const bv = Math.floor(155 + rng() * 65);
      bg.fillStyle = `rgb(${bv},${bv},${bv})`;
      bg.beginPath(); bg.roundRect(x, y, w, h, 8); bg.fill();

      const rv = Math.floor(175 + rng() * 55);
      rg.fillStyle = `rgb(${rv},${rv},${rv})`;
      rg.beginPath(); rg.roundRect(x, y, w, h, 8); rg.fill();
    }
  }
  return {
    map: finalize(ac, repeatX, repeatY, true),
    bumpMap: finalize(bc, repeatX, repeatY, false),
    roughnessMap: finalize(rc, repeatX, repeatY, false),
  };
}

export function createBrickPBR(repeatX = 2, repeatY = 2, baseHex = '#c9a684') {
  const size = 512;
  const rng = mulberry32(808);
  const [ac, ag] = makeCanvas(size);
  const [bc, bg] = makeCanvas(size);
  ag.fillStyle = baseHex;
  ag.fillRect(0, 0, size, size);
  bg.fillStyle = '#808080';
  bg.fillRect(0, 0, size, size);

  for (let i = 0; i < 900; i++) {
    const x = rng() * size, y = rng() * size;
    const s = 4 + rng() * 18;
    ag.fillStyle = rng() > 0.5 ? 'rgba(255,236,205,0.08)' : 'rgba(62,42,28,0.09)';
    ag.fillRect(x, y, s, s * 0.7);
    const bv = rng() > 0.5 ? 160 : 100;
    bg.fillStyle = `rgba(${bv},${bv},${bv},0.3)`;
    bg.fillRect(x, y, s, s * 0.7);
  }
  ag.strokeStyle = 'rgba(70,50,36,0.16)';
  bg.strokeStyle = 'rgba(40,40,40,0.4)';
  ag.lineWidth = bg.lineWidth = 2;
  for (let y = 0; y < size; y += 32) {
    ag.beginPath(); ag.moveTo(0, y); ag.lineTo(size, y); ag.stroke();
    bg.beginPath(); bg.moveTo(0, y); bg.lineTo(size, y); bg.stroke();
  }
  return {
    map: finalize(ac, repeatX, repeatY, true),
    bumpMap: finalize(bc, repeatX, repeatY, false),
  };
}

export function createWaterPBR(repeatX = 4, repeatY = 4) {
  const size = 512;
  const rng = mulberry32(909);
  const [ac, ag] = makeCanvas(size);
  const [bc, bg] = makeCanvas(size);
  ag.fillStyle = '#1f536e';
  ag.fillRect(0, 0, size, size);
  bg.fillStyle = '#808080';
  bg.fillRect(0, 0, size, size);

  for (let i = 0; i < 240; i++) {
    const x = rng() * size, y = rng() * size;
    const w = 28 + rng() * 90, h = 4 + rng() * 10;
    ag.fillStyle = rng() > 0.45 ? 'rgba(98,162,190,0.22)' : 'rgba(14,44,62,0.28)';
    ag.beginPath(); ag.ellipse(x, y, w * 0.5, h * 0.5, 0, 0, Math.PI * 2); ag.fill();
    const bv = rng() > 0.5 ? 195 : 65;
    bg.fillStyle = `rgba(${bv},${bv},${bv},0.35)`;
    bg.beginPath(); bg.ellipse(x, y, w * 0.5, h * 0.5, 0, 0, Math.PI * 2); bg.fill();
  }
  return {
    map: finalize(ac, repeatX, repeatY, true),
    bumpMap: finalize(bc, repeatX, repeatY, false),
  };
}

export function createAwningTex(colorA = '#b63a2e', colorB = '#f8ebd2') {
  const [c, g] = makeCanvas(256);
  const stripes = 8;
  const sw = 256 / stripes;
  for (let i = 0; i < stripes; i++) {
    g.fillStyle = i % 2 === 0 ? colorA : colorB;
    g.fillRect(i * sw, 0, sw, 256);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

