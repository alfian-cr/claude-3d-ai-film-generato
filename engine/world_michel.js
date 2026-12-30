// Rich 3D PBR Environment: Michel Siffre 1962 Cave & Mountain Outpost.
// Built with paired procedural PBR maps, soft PCF shadows, hemisphere GI fill,
// volumetric light shafts, flickering lantern practical light, drifting dust motes,
// swaying mountain pines, clouds, and atmospheric perspective fog.
import * as THREE from './vendor/three.module.js';
import { createRockPBR, createDirtPBR, createWoodPBR, createVolumetricShaftTex } from './pbr_textures.js';

function displaceGeo(geo, amp = 0.22, seed = 1) {
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const n = Math.sin(x * 1.7 + seed) * Math.cos(y * 1.9 + z * 1.3) +
              Math.sin(z * 2.3 - x * 1.1) * 0.45;
    pos.setXYZ(i, x + n * amp * 0.55, y + n * amp * 0.35, z + n * amp * 0.55);
  }
  geo.computeVertexNormals();
  return geo;
}

export function buildMichelWorld(scene) {
  const group = new THREE.Group();
  scene.add(group);

  // Cool alpine sky + atmospheric perspective fog
  scene.background = new THREE.Color('#9ab6c9');
  scene.fog = new THREE.FogExp2('#6d7f8f', 0.036);

  const rockWarm = createRockPBR(2.5, 2.5, '#7a634d');
  const rockCool = createRockPBR(2, 2, '#5c534a');
  const dirt = createDirtPBR(8, 8);
  const wood = createWoodPBR(1.5, 1.5, '#8c603c');
  const shaftTex = createVolumetricShaftTex('255,214,148');

  const rockMat = new THREE.MeshStandardMaterial({
    map: rockWarm.map, bumpMap: rockWarm.bumpMap, bumpScale: 0.14,
    roughnessMap: rockWarm.roughnessMap, roughness: 0.94, metalness: 0.03,
  });
  const rockDarkMat = new THREE.MeshStandardMaterial({
    map: rockCool.map, bumpMap: rockCool.bumpMap, bumpScale: 0.18,
    roughness: 0.96, metalness: 0.02,
  });
  const dirtMat = new THREE.MeshStandardMaterial({
    map: dirt.map, bumpMap: dirt.bumpMap, bumpScale: 0.08,
    roughness: 0.96, metalness: 0.01,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    map: wood.map, bumpMap: wood.bumpMap, bumpScale: 0.09,
    roughness: 0.88, metalness: 0.04,
  });

  // Ground plane (cave floor + outdoor slope)
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(46, 46, 24, 24), dirtMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  group.add(ground);

  // Lighting: GI hemisphere + warm directional sun + cool cave rim + flickering lantern
  const hemi = new THREE.HemisphereLight('#bfd9ee', '#4f3a2a', 0.95);
  group.add(hemi);

  const sun = new THREE.DirectionalLight('#ffdfaa', 2.1);
  sun.position.set(7.5, 11, 8.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.near = 1; sun.shadow.camera.far = 36;
  const d = 11;
  sun.shadow.camera.left = -d; sun.shadow.camera.right = d;
  sun.shadow.camera.top = d; sun.shadow.camera.bottom = -d;
  sun.shadow.bias = -0.0005;
  group.add(sun);

  const rim = new THREE.DirectionalLight('#7ea8cf', 0.65);
  rim.position.set(-7, 5, -9);
  group.add(rim);

  const lanternLight = new THREE.PointLight('#ff9f38', 5.2, 9.5, 1.5);
  lanternLight.position.set(0.65, 1.15, 0.55);
  group.add(lanternLight);

  // Massive mountain cliff & cave mouth arch (deep 3D silhouette)
  const cliffGroup = new THREE.Group();
  cliffGroup.position.set(-0.6, 0, -3.2);
  group.add(cliffGroup);

  const rockBlocks = [
    // Left cave pillar
    [-3.1, 2.2, 0.2, 2.8, 4.8, 3.6, rockMat],
    [-4.8, 3.6, -1.0, 3.5, 7.6, 4.2, rockDarkMat],
    // Right cave pillar
    [2.6, 2.3, -0.3, 2.6, 5.0, 3.4, rockMat],
    [4.6, 3.2, -1.2, 3.8, 7.0, 4.4, rockDarkMat],
    // Upper arch bridge
    [-0.2, 4.7, -0.1, 5.6, 2.6, 3.6, rockMat],
    [-1.4, 6.4, -1.4, 7.8, 3.4, 4.6, rockDarkMat],
    // Dark deep interior backdrop
    [-0.2, 2.4, -4.6, 6.4, 5.2, 1.8, new THREE.MeshStandardMaterial({ color: '#14171d', roughness: 1 })],
  ];
  for (let i = 0; i < rockBlocks.length; i++) {
    const [x, y, z, sx, sy, sz, mat] = rockBlocks[i];
    const geo = i < 6 ? displaceGeo(new THREE.BoxGeometry(sx, sy, sz, 4, 4, 4), 0.36, i * 2.1) : new THREE.BoxGeometry(sx, sy, sz);
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    cliffGroup.add(m);
  }

  // Stalactites hanging from cave arch
  for (let i = 0; i < 9; i++) {
    const sx = -2.1 + i * 0.52;
    const h = 0.5 + (i % 3) * 0.35;
    const st = new THREE.Mesh(new THREE.ConeGeometry(0.18 + (i % 2) * 0.08, h, 7), rockDarkMat);
    st.rotation.x = Math.PI;
    st.position.set(sx, 3.45 - h * 0.35, 1.15 - (i % 2) * 0.4);
    st.castShadow = true;
    cliffGroup.add(st);
  }

  // Weathered wooden monitoring outpost cabin on the right (matches shot_04.jpg!)
  const cabin = new THREE.Group();
  cabin.position.set(3.25, 0, 0.35);
  cabin.rotation.y = -0.32;
  group.add(cabin);

  const cabinBody = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.0, 2.8), woodMat);
  cabinBody.position.set(0, 1.5, 0);
  cabinBody.castShadow = true; cabinBody.receiveShadow = true;
  cabin.add(cabinBody);

  // Slanted overhang roof
  const roof = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.22, 3.5), woodMat);
  roof.position.set(0, 3.18, 0.2);
  roof.rotation.z = 0.14;
  roof.castShadow = true; roof.receiveShadow = true;
  cabin.add(roof);

  // Cabin door frame
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.95, 0.12), new THREE.MeshStandardMaterial({ color: '#5c3b24', roughness: 0.92 }));
  door.position.set(-0.45, 0.98, 1.42);
  cabin.add(door);

  // Monitoring table outside cabin
  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.1, 0.85), woodMat);
  tableTop.position.set(-0.95, 0.82, 2.1);
  tableTop.castShadow = true; tableTop.receiveShadow = true;
  cabin.add(tableTop);
  for (const [lx, lz] of [[-1.58, 1.78], [-0.32, 1.78], [-1.58, 2.42], [-0.32, 2.42]]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.82, 0.1), woodMat);
    leg.position.set(lx, 0.41, lz);
    leg.castShadow = true;
    cabin.add(leg);
  }
  // Vintage glowing desk lantern prop on table
  const deskLantern = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.11, 0.26, 8),
    new THREE.MeshStandardMaterial({ color: '#f5b342', emissive: '#e07a16', emissiveIntensity: 1.5, roughness: 0.3 })
  );
  deskLantern.position.set(-1.35, 1.0, 2.1);
  cabin.add(deskLantern);

  // Scattered 3D boulders & pebbles for grounded depth
  const boulderData = [
    [-2.5, 0.32, 1.5, 0.55], [-3.2, 0.45, 2.6, 0.72], [2.1, 0.22, 3.0, 0.38],
    [-1.7, 0.18, 3.6, 0.30], [0.9, 0.14, 4.1, 0.24], [-2.9, 0.26, 4.2, 0.44],
    [3.8, 0.35, 3.4, 0.52], [-0.8, 0.12, 2.8, 0.2], [1.4, 0.16, 1.2, 0.26],
  ];
  for (let i = 0; i < boulderData.length; i++) {
    const [bx, by, bz, s] = boulderData[i];
    const bGeo = displaceGeo(new THREE.DodecahedronGeometry(s, 1), s * 0.24, i * 3.7);
    const b = new THREE.Mesh(bGeo, i % 2 === 0 ? rockMat : rockDarkMat);
    b.position.set(bx, by * 0.75, bz);
    b.scale.set(1.2, 0.72, 1.0);
    b.castShadow = true; b.receiveShadow = true;
    group.add(b);
  }

  // Pine trees swaying subtly in alpine wind
  const pines = [];
  const pinePositions = [[-5.6, -1.8, 1.15], [-6.8, 1.6, 0.95], [6.2, -1.4, 1.2]];
  for (const [px, pz, ps] of pinePositions) {
    const tree = new THREE.Group();
    tree.position.set(px, 0, pz);
    tree.scale.setScalar(ps);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 1.6, 8), woodMat);
    trunk.position.y = 0.8; trunk.castShadow = true;
    tree.add(trunk);
    for (let l = 0; l < 3; l++) {
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(1.15 - l * 0.26, 1.5, 8),
        new THREE.MeshStandardMaterial({ color: l === 0 ? '#2f5a3e' : '#3a6e4c', roughness: 0.92 })
      );
      cone.position.y = 1.9 + l * 0.95; cone.castShadow = true;
      tree.add(cone);
    }
    group.add(tree);
    pines.push(tree);
  }

  // Volumetric sun shaft planes slanting into cave mouth
  const shafts = [];
  for (let i = 0; i < 2; i++) {
    const sh = new THREE.Mesh(
      new THREE.PlaneGeometry(3.4, 9.5),
      new THREE.MeshBasicMaterial({
        map: shaftTex, transparent: true, opacity: i === 0 ? 0.42 : 0.26,
        depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      })
    );
    sh.position.set(-0.5 + i * 1.4, 3.8, 0.4 + i * 0.8);
    sh.rotation.z = -0.34;
    sh.rotation.y = 0.25 * (i === 0 ? 1 : -1);
    group.add(sh);
    shafts.push(sh);
  }

  // Drifting clouds in alpine sky
  const clouds = [];
  for (let i = 0; i < 4; i++) {
    const c = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({ color: '#eef5fb', transparent: true, opacity: 0.78 });
    for (let p = 0; p < 3; p++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(1.2 + p * 0.2, 10, 8), mat);
      puff.position.set((p - 1) * 1.5, (p === 1 ? 0.35 : 0), 0);
      puff.scale.set(1.3, 0.55, 0.7);
      c.add(puff);
    }
    c.position.set(-8 + i * 6.5, 9.5 + (i % 2) * 1.4, -14);
    group.add(c);
    clouds.push(c);
  }

  // Ambient dust motes drifting in light shafts
  const moteCount = 140;
  const motePos = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i++) {
    motePos[i * 3] = (Math.random() - 0.5) * 9;
    motePos[i * 3 + 1] = 0.3 + Math.random() * 4.5;
    motePos[i * 3 + 2] = -2.5 + Math.random() * 7.5;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  const motes = new THREE.Points(
    moteGeo,
    new THREE.PointsMaterial({ color: '#ffe6b0', size: 0.038, transparent: true, opacity: 0.52, depthWrite: false })
  );
  group.add(motes);

  return {
    group,
    lanternLight,
    setVisible(v) { group.visible = v; },
    update(t, mode = 'cave') {
      // Warm lantern flicker for living atmosphere
      lanternLight.intensity = 4.6 + Math.sin(t * 7.2) * 0.55 + Math.sin(t * 13.7) * 0.32;
      // Subtle atmospheric mood shift between cave mouth and sunlit outpost
      if (mode === 'outpost') {
        scene.background.set('#a8c8dc');
        scene.fog.color.set('#9ab4c6');
        scene.fog.density = 0.022;
        sun.intensity = 2.35;
      } else {
        scene.background.set('#809db3');
        scene.fog.color.set('#3d434d');
        scene.fog.density = 0.042;
        sun.intensity = 1.95;
      }
      // Sway pines gently
      pines.forEach((tr, i) => { tr.rotation.z = Math.sin(t * 1.1 + i * 1.7) * 0.025; });
      // Drift clouds
      clouds.forEach((cl, i) => { cl.position.x = -12 + ((t * 0.25 + i * 7) % 26); });
      // Drift dust motes upward gently
      const arr = moteGeo.attributes.position.array;
      for (let i = 0; i < moteCount; i++) {
        arr[i * 3 + 1] += Math.sin(t * 0.8 + i) * 0.0016;
        arr[i * 3] += Math.cos(t * 0.5 + i * 0.3) * 0.001;
      }
      moteGeo.attributes.position.needsUpdate = true;
      shafts.forEach((sh, i) => { sh.material.opacity = (i === 0 ? 0.36 : 0.22) + Math.sin(t * 0.7 + i) * 0.04; });
    },
  };
}
