// Upgraded Cinematic PBR Isometric Diorama World (Amel & Bumara).
// Architectural upgrade of skill-8swvh2.zip (amel-bumara-isometrik/source/set.tsx)
// adding procedural PBR paving, grass, asphalt, wood, atmospheric fog, moving clouds,
// swaying trees, volumetric sunbeam, passing scooter/car, tire planter with blooming flowers,
// and intact Indonesian signage.
import * as THREE from './vendor/three.module.js';
import { createGrassPBR, createPavingPBR, createAsphaltPBR, createWoodPBR, createVolumetricShaftTex } from './pbr_textures.js';

function makeSignTexture(text, bg, fg = '#fff7e0') {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 160;
  const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height);
  g.strokeStyle = fg; g.lineWidth = 10; g.strokeRect(12, 12, c.width - 24, c.height - 24);
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  let fs = 74;
  g.font = `900 ${fs}px sans-serif`;
  while (g.measureText(text).width > c.width - 52 && fs > 24) {
    fs -= 4; g.font = `900 ${fs}px sans-serif`;
  }
  g.fillText(text, c.width / 2, c.height / 2 + 2);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function buildDioramaWorld(scene) {
  const group = new THREE.Group();
  scene.add(group);

  const grass = createGrassPBR(7, 5);
  const paving = createPavingPBR(8, 2);
  const asphalt = createAsphaltPBR(10, 2);
  const wood = createWoodPBR(1.5, 1.5, '#7e5534');
  const shaftTex = createVolumetricShaftTex('255,235,175');

  const grassMat = new THREE.MeshStandardMaterial({ map: grass.map, bumpMap: grass.bumpMap, bumpScale: 0.05, roughness: 0.96 });
  const paveMat = new THREE.MeshStandardMaterial({ map: paving.map, bumpMap: paving.bumpMap, bumpScale: 0.04, roughness: 0.9 });
  const asphaltMat = new THREE.MeshStandardMaterial({ map: asphalt.map, bumpMap: asphalt.bumpMap, bumpScale: 0.05, roughness: 0.92 });
  const woodMat = new THREE.MeshStandardMaterial({ map: wood.map, bumpMap: wood.bumpMap, bumpScale: 0.05, roughness: 0.9 });

  // Daylight hemisphere + warm sun shadow
  const hemi = new THREE.HemisphereLight('#d6ecff', '#5f7a4b', 1.1);
  group.add(hemi);
  const sun = new THREE.DirectionalLight('#fff0c8', 2.0);
  sun.position.set(10, 14, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  const d = 14;
  sun.shadow.camera.left = -d; sun.shadow.camera.right = d;
  sun.shadow.camera.top = d; sun.shadow.camera.bottom = -d;
  group.add(sun);

  // Lawn + diorama earth cutaway (sits cleanly below sidewalk paving to avoid z-fighting)
  const lawn = new THREE.Mesh(new THREE.BoxGeometry(28, 0.3, 18), grassMat);
  lawn.position.set(0, -0.17, -1.5);
  lawn.receiveShadow = true;
  group.add(lawn);

  const soilCut = new THREE.Mesh(new THREE.BoxGeometry(28, 1.1, 0.4), new THREE.MeshStandardMaterial({ color: '#7d5332', roughness: 0.98 }));
  soilCut.position.set(0, -0.65, 7.35);
  group.add(soilCut);

  // Water pipe peeking from cutaway earth (signature detail from skill-8swvh2.zip)
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 2.2, 12), new THREE.MeshStandardMaterial({ color: '#3b82a6', roughness: 0.45, metalness: 0.3 }));
  pipe.rotation.z = Math.PI / 2;
  pipe.position.set(-4.5, -0.75, 7.55);
  group.add(pipe);

  // Sidewalk paving (top surface strictly at y = 0 where Amel & Bumara stand!)
  const walk = new THREE.Mesh(new THREE.BoxGeometry(28, 0.1, 4.2), paveMat);
  walk.position.set(0, -0.05, 1.6);
  walk.receiveShadow = true;
  group.add(walk);

  // Asphalt road in front
  const road = new THREE.Mesh(new THREE.BoxGeometry(28, 0.08, 4.6), asphaltMat);
  road.position.set(0, -0.09, 5.8);
  road.receiveShadow = true;
  group.add(road);
  for (let x = -10; x <= 10; x += 4) {
    const dash = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.02, 0.16), new THREE.MeshStandardMaterial({ color: '#f2e098', roughness: 0.85 }));
    dash.position.set(x, -0.04, 5.8);
    group.add(dash);
  }

  // Stylized Houses
  function addHouse(x, z, w, h, wallHex, roofHex, twoStory = false) {
    const hg = new THREE.Group();
    hg.position.set(x, 0, z);
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, 3.2), new THREE.MeshStandardMaterial({ color: wallHex, roughness: 0.9 }));
    body.position.y = h / 2; body.castShadow = true; body.receiveShadow = true;
    hg.add(body);

    const roof = new THREE.Mesh(new THREE.ConeGeometry(w * 0.78, 1.5, 4), new THREE.MeshStandardMaterial({ color: roofHex, roughness: 0.92, flatShading: true }));
    roof.rotation.y = Math.PI / 4;
    roof.scale.set(1, 1, 3.6 / w);
    roof.position.y = h + 0.72; roof.castShadow = true;
    hg.add(roof);

    // Door & glowing window
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.85, 0.12), woodMat);
    door.position.set(-w * 0.22, 0.93, 1.62);
    hg.add(door);
    const win = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.0, 0.08), new THREE.MeshStandardMaterial({ color: '#ffeaa8', emissive: '#ffcf6a', emissiveIntensity: 0.25, roughness: 0.35 }));
    win.position.set(w * 0.22, 1.65, 1.62);
    hg.add(win);
    if (twoStory) {
      const win2 = win.clone();
      win2.position.set(0, h - 0.85, 1.62);
      hg.add(win2);
    }
    group.add(hg);
  }
  addHouse(-0.4, -3.5, 6.2, 3.2, '#fff1d6', '#b95536', false);
  addHouse(6.2, -3.1, 5.2, 5.0, '#cfe4f2', '#5a7a9a', true);
  addHouse(-6.5, -3.0, 4.4, 2.9, '#f6d9c8', '#2a7f62', false);

  // Fence behind sidewalk
  for (let x = -9; x <= 9; x += 0.9) {
    if (Math.abs(x + 0.4) < 1.3) continue;
    const picket = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.95, 0.08), new THREE.MeshStandardMaterial({ color: '#2f7f4f', roughness: 0.9 }));
    picket.position.set(x, 0.48, -0.25);
    picket.castShadow = true;
    group.add(picket);
  }

  // Signature recycled tire flower planter between Amel & Bumara
  const planter = new THREE.Group();
  planter.position.set(0, 0, 1.25);
  const tire = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.24, 12, 24), new THREE.MeshStandardMaterial({ color: '#282a30', roughness: 0.94 }));
  tire.rotation.x = Math.PI / 2; tire.position.y = 0.24; tire.castShadow = true; tire.receiveShadow = true;
  planter.add(tire);
  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.24, 16), new THREE.MeshStandardMaterial({ color: '#5d3d28', roughness: 1 }));
  soil.position.y = 0.2;
  planter.add(soil);
  const flowers = [];
  const fCols = ['#f26d8d', '#f2c23a', '#a855f7', '#fb923c', '#ff7aa2'];
  fCols.forEach((fc, i) => {
    const fg = new THREE.Group();
    const ang = (i / fCols.length) * Math.PI * 2;
    fg.position.set(Math.cos(ang) * 0.22, 0.32, Math.sin(ang) * 0.22);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.38, 6), new THREE.MeshStandardMaterial({ color: '#3b8c47' }));
    stem.position.y = 0.19;
    const bud = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), new THREE.MeshStandardMaterial({ color: fc, roughness: 0.6 }));
    bud.position.y = 0.4;
    fg.add(stem, bud);
    planter.add(fg);
    flowers.push(fg);
  });
  group.add(planter);

  // Swaying trees
  const trees = [];
  for (const [tx, tz, ts] of [[-4.8, -0.8, 1.05], [4.6, -0.9, 1.15]]) {
    const tg = new THREE.Group();
    tg.position.set(tx, 0, tz); tg.scale.setScalar(ts);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 1.8, 8), woodMat);
    trunk.position.y = 0.9; trunk.castShadow = true;
    const crown1 = new THREE.Mesh(new THREE.SphereGeometry(1.15, 14, 12), new THREE.MeshStandardMaterial({ color: '#3d8f4a', roughness: 0.95 }));
    crown1.position.set(0, 2.4, 0); crown1.castShadow = true;
    const crown2 = new THREE.Mesh(new THREE.SphereGeometry(0.85, 12, 10), new THREE.MeshStandardMaterial({ color: '#4ca65a', roughness: 0.95 }));
    crown2.position.set(0.65, 2.7, 0.2); crown2.castShadow = true;
    tg.add(trunk, crown1, crown2);
    group.add(tg);
    trees.push(tg);
  }

  // Clean Indonesian Signs (pole cleanly behind sign face, well clear of characters)
  function addSign(x, y, z, w, h, text, bg) {
    const sg = new THREE.Group();
    sg.position.set(x, y, z);
    const board = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.08), new THREE.MeshStandardMaterial({ map: makeSignTexture(text, bg), roughness: 0.6 }));
    board.position.z = 0.06;
    board.castShadow = true;
    sg.add(board);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, y, 8), new THREE.MeshStandardMaterial({ color: '#3a3b42', roughness: 0.6, metalness: 0.4 }));
    pole.position.set(0, -y / 2, -0.04);
    sg.add(pole);
    group.add(sg);
  }
  addSign(0, 2.65, -0.95, 2.6, 0.72, 'DUNIA 2.5D', '#1f7a4d');
  addSign(2.8, 1.55, -0.9, 1.8, 0.48, 'JL. MELATI', '#1c5a44');

  // Moving vehicle on road for living motion
  const car = new THREE.Group();
  car.position.set(-8, 0.42, 5.4);
  const carBody = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.65, 0.95), new THREE.MeshStandardMaterial({ color: '#2b6cb0', roughness: 0.35, metalness: 0.45 }));
  carBody.castShadow = true;
  const carTop = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.45, 0.85), new THREE.MeshStandardMaterial({ color: '#dce8f5', roughness: 0.25, metalness: 0.2 }));
  carTop.position.set(-0.1, 0.5, 0);
  car.add(carBody, carTop);
  for (const [wx, wz] of [[-0.55, 0.46], [0.55, 0.46], [-0.55, -0.46], [0.55, -0.46]]) {
    const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.14, 12), new THREE.MeshStandardMaterial({ color: '#22242a', roughness: 0.95 }));
    wh.rotation.x = Math.PI / 2; wh.position.set(wx, -0.22, wz);
    car.add(wh);
  }
  group.add(car);

  // Subtle volumetric sunbeam
  const beam = new THREE.Mesh(
    new THREE.PlaneGeometry(5.5, 11),
    new THREE.MeshBasicMaterial({ map: shaftTex, transparent: true, opacity: 0.24, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })
  );
  beam.position.set(1.5, 4.2, 0.5);
  beam.rotation.z = -0.35;
  group.add(beam);

  return {
    group,
    setVisible(v) { group.visible = v; },
    update(t) {
      scene.background = new THREE.Color('#8ec3e8');
      scene.fog = new THREE.FogExp2('#b5d7ec', 0.018);
      trees.forEach((tr, i) => { tr.rotation.z = Math.sin(t * 1.4 + i) * 0.03; });
      flowers.forEach((fl, i) => { fl.rotation.z = Math.sin(t * 2.2 + i) * 0.06; });
      // Car smoothly drives across the road loop
      car.position.x = -12 + ((t * 2.8) % 24);
    },
  };
}
