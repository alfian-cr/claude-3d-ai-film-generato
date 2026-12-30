// Narrative-Driven 15-Second Storyboard & Continuity Director
// Project: templates/amel-bumara-isometrik ("Panci Misterius di Jl. Melati")
// Every narration sentence maps explicitly to physical character actions,
// motivated camera shot types, interactive prop states, and continuous positions.

function clamp01(v) { return Math.max(0, Math.min(1, v)); }
function mix(a, b, k) { return a + (b - a) * k; }

export const STORY_METADATA = {
  id: 'panci-misterius-15s',
  title: 'Panci Misterius di Jl. Melati',
  duration: 15.0,
  fps: 30,
  aspectRatio: '9:16',
  styleLock: {
    characters: '2D cartoon with thick dark ink outlines (#1d1519), flat shading, expressive faces',
    environment: 'Detailed PBR 3D stylized diorama with cinematic golden lighting & ground shadows',
    protagonists: ['amel', 'bumara'],
  },
};

export const STORY_15S_SHOTS = [
  {
    id: 'shot_01_buka',
    label: 'SHOT 1 · ESTABLISHING',
    shotType: 'ESTABLISHING',
    start: 0.0,
    duration: 2.6,
    mode: 'diorama',
    narration: 'Di sore hari di Jl. Melati, Amel membuka pintu rumah dan memanggil Bumara.',
    caption: 'Di sore hari, Amel membuka pintu dan memanggil Bumara.',
    motivation: 'Memperkenalkan latar Jl. Melati, pintu terbuka, dan arah gerak Bumara menuju halaman.',
    requiredObjects: ['door', 'pot', 'amel', 'bumara'],
    expectedActions: { amel: ['open_door', 'wave'], bumara: ['walk'] },
    camFrom: [2.8, 5.2, 13.8],
    camTo: [1.8, 4.5, 12.2],
    lookFrom: [0.4, 1.0, 0.8],
    lookTo: [0.25, 0.98, 1.0],
    fovFrom: 38,
    fovTo: 35,
    worldProps: (lt) => ({
      doorOpen: clamp01(lt / 1.4),
      lidLift: 0.0,
      potGlow: 0.2,
    }),
    cast: (lt, t) => {
      const kWalk = clamp01(lt / 2.6);
      const amelOpen = lt < 1.3;
      return {
        amel: {
          position: [-1.75 + clamp01((lt - 0.8) / 1.8) * 0.1, 0, 0.35 + clamp01((lt - 0.8) / 1.8) * 0.6],
          action: amelOpen ? 'open_door' : 'wave',
          expr: 'happy',
          facing: 1,
          t,
          speak: amelOpen ? 0 : Math.abs(Math.sin(t * 10)) * 0.6,
          tint: '#fff3de',
        },
        bumara: {
          position: [mix(3.2, 2.25, kWalk), 0, 1.55],
          action: 'walk',
          expr: 'happy',
          facing: -1,
          t,
          tint: '#fff3de',
        },
      };
    },
  },
  {
    id: 'shot_02_aroma',
    label: 'SHOT 2 · SIDE TRACKING',
    shotType: 'SIDE_TRACKING',
    start: 2.6,
    duration: 2.6,
    mode: 'diorama',
    narration: 'Bumara berjalan menyusuri trotoar, lalu tiba-tiba mencium aroma aneh.',
    caption: 'Bumara berjalan, lalu tiba-tiba mencium aroma aneh.',
    motivation: 'Kamera mengikuti gerak Bumara ke kiri dan berhenti saat ia menoleh penasaran.',
    requiredObjects: ['bumara', 'pot'],
    expectedActions: { bumara: ['walk', 'turn_look'] },
    camFrom: [2.5, 2.35, 7.8],
    camTo: [0.95, 2.15, 6.8],
    lookFrom: [1.55, 1.05, 1.45],
    lookTo: [0.65, 1.0, 1.4],
    fovFrom: 32,
    fovTo: 30,
    worldProps: () => ({
      doorOpen: 1.0,
      lidLift: 0.0,
      potGlow: 0.28,
    }),
    cast: (lt, t) => {
      const walking = lt < 1.45;
      const k = clamp01(lt / 1.45);
      return {
        amel: {
          position: [-1.65, 0, 0.95],
          action: 'look',
          expr: 'happy',
          facing: 1,
          t,
          tint: '#fff3de',
        },
        bumara: {
          position: [mix(2.25, 1.25, k), 0, mix(1.55, 1.48, k)],
          action: walking ? 'walk' : 'turn_look',
          expr: walking ? 'happy' : 'curious',
          facing: -1,
          t,
          tint: '#fff3de',
        },
      };
    },
  },
  {
    id: 'shot_03_reveal',
    label: 'SHOT 3 · OVER THE SHOULDER',
    shotType: 'OVER_SHOULDER',
    start: 5.2,
    duration: 2.6,
    mode: 'diorama',
    narration: 'Di dekat halaman, muncul panci misterius yang mengepul hangat!',
    caption: 'Di halaman, muncul panci misterius yang mengepul hangat!',
    motivation: 'Shot dari belakang bahu Bumara untuk mengungkap panci mengepul sebagai fokus cerita.',
    requiredObjects: ['bumara', 'pot', 'steam'],
    expectedActions: { bumara: ['point'] },
    camFrom: [2.85, 2.25, 4.65],
    camTo: [2.25, 1.98, 3.85],
    lookFrom: [0.45, 0.88, 1.38],
    lookTo: [0.35, 0.92, 1.38],
    fovFrom: 40,
    fovTo: 37,
    worldProps: (lt) => ({
      doorOpen: 1.0,
      lidLift: 0.0,
      potGlow: mix(0.28, 0.55, clamp01(lt / 2.6)),
    }),
    cast: (lt, t) => ({
      amel: {
        position: [-1.65, 0, 0.95],
        action: 'look',
        expr: 'curious',
        facing: 1,
        t,
        tint: '#ffe9c6',
      },
      bumara: {
        position: [1.25, 0, 1.48],
        action: 'point',
        expr: 'curious',
        facing: -1,
        t,
        tint: '#ffe9c6',
      },
    }),
  },
  {
    id: 'shot_04_closeup',
    label: 'SHOT 4 · CLOSE UP DOLLY IN',
    shotType: 'CLOSE_UP',
    start: 7.8,
    duration: 2.6,
    mode: 'diorama',
    narration: 'Bumara mendekat dan mengangkat tutup panci dengan penuh penasaran.',
    caption: 'Bumara mendekat dan mengangkat tutup panci.',
    motivation: 'Dolly-in dekat memperlihatkan interaksi tangan Bumara dengan tutup panci & uap emas.',
    requiredObjects: ['bumara', 'pot', 'lid'],
    expectedActions: { bumara: ['walk', 'pickup'] },
    camFrom: [1.2, 1.95, 6.7],
    camTo: [0.75, 1.72, 5.6],
    lookFrom: [0.42, 0.95, 1.38],
    lookTo: [0.38, 0.98, 1.38],
    fovFrom: 34,
    fovTo: 32,
    worldProps: (lt) => {
      const kLift = clamp01((lt - 0.85) / 1.35);
      return {
        doorOpen: 1.0,
        lidLift: kLift,
        potGlow: mix(0.55, 1.0, kLift),
      };
    },
    cast: (lt, t) => {
      const stepping = lt < 0.85;
      const kStep = clamp01(lt / 0.85);
      return {
        amel: {
          position: [-1.65, 0, 0.95],
          action: 'react_curious',
          expr: 'curious',
          facing: 1,
          t,
          tint: '#ffe3b3',
        },
        bumara: {
          position: [mix(1.25, 0.82, kStep), 0, mix(1.48, 1.42, kStep)],
          action: stepping ? 'walk' : 'pickup',
          expr: lt > 1.55 ? 'surprised' : 'curious',
          facing: -1,
          t,
          speak: lt > 1.55 ? 0.55 : 0,
          tint: '#ffe3b3',
        },
      };
    },
  },
  {
    id: 'shot_05_reaction',
    label: 'SHOT 5 · REACTION SHOT',
    shotType: 'REACTION_SHOT',
    start: 10.4,
    duration: 2.4,
    mode: 'diorama',
    narration: 'Amel bergegas mendekat sambil menunjuk isi panci yang berkilau!',
    caption: 'Amel bergegas mendekat melihat isi panci yang berkilau!',
    motivation: 'Reaction shot pada Amel saat ia berlari mendekat dan terkejut gembira melihat sup hangat.',
    requiredObjects: ['amel', 'pot', 'bumara'],
    expectedActions: { amel: ['run', 'point'], bumara: ['surprised', 'talk'] },
    camFrom: [-1.85, 2.0, 7.2],
    camTo: [-1.05, 1.78, 6.0],
    lookFrom: [-0.65, 1.0, 1.35],
    lookTo: [-0.3, 1.0, 1.38],
    fovFrom: 35,
    fovTo: 32,
    worldProps: () => ({
      doorOpen: 1.0,
      lidLift: 1.0,
      potGlow: 1.0,
    }),
    cast: (lt, t) => {
      const running = lt < 1.15;
      const kRun = clamp01(lt / 1.15);
      return {
        amel: {
          position: [mix(-1.65, -0.95, kRun), 0, mix(0.95, 1.45, kRun)],
          action: running ? 'run' : 'point',
          expr: running ? 'curious' : 'surprised',
          facing: 1,
          t,
          speak: running ? 0 : 0.65,
          tint: '#ffe0a8',
        },
        bumara: {
          position: [0.82, 0, 1.42],
          action: lt < 1.2 ? 'surprised' : 'talk',
          expr: 'happy',
          facing: -1,
          t,
          speak: lt >= 1.2 ? Math.abs(Math.sin(t * 11)) * 0.7 : 0,
          tint: '#ffe0a8',
        },
      };
    },
  },
  {
    id: 'shot_06_finale',
    label: 'SHOT 6 · MEDIUM TWO-SHOT',
    shotType: 'MEDIUM_TWO_SHOT',
    start: 12.8,
    duration: 2.2,
    mode: 'diorama',
    narration: 'Mereka pun tertawa senang—ternyata itu sup hangat untuk makan bersama!',
    caption: 'Ternyata itu sup hangat untuk makan bersama!',
    motivation: 'Two-shot pull-back hangat menutup cerita dengan Amel & Bumara merayakan bersama.',
    requiredObjects: ['amel', 'bumara', 'pot'],
    expectedActions: { amel: ['interact', 'cheer'], bumara: ['interact', 'cheer'] },
    camFrom: [0.1, 2.2, 6.8],
    camTo: [1.85, 3.85, 10.6],
    lookFrom: [-0.05, 1.02, 1.35],
    lookTo: [0.0, 1.05, 0.95],
    fovFrom: 32,
    fovTo: 34,
    worldProps: () => ({
      doorOpen: 1.0,
      lidLift: 1.0,
      potGlow: 1.0,
    }),
    cast: (lt, t) => {
      const cheer = lt > 0.95;
      return {
        amel: {
          position: [-0.95, 0, 1.45],
          action: cheer ? 'cheer' : 'interact',
          expr: cheer ? 'laugh' : 'happy',
          facing: 1,
          t,
          speak: cheer ? 0 : Math.abs(Math.sin(t * 10)) * 0.5,
          tint: '#ffe6ba',
        },
        bumara: {
          position: [0.82, 0, 1.42],
          action: cheer ? 'cheer' : 'interact',
          expr: cheer ? 'laugh' : 'happy',
          facing: -1,
          t,
          speak: cheer ? 0 : Math.abs(Math.sin(t * 9 + 1)) * 0.5,
          tint: '#ffe6ba',
        },
      };
    },
  },
];

// Export compact JSON-serializable storyboard snapshot for MUSE Storyboard Validator & QC
export function getStoryboardSpec() {
  return {
    metadata: STORY_METADATA,
    shots: STORY_15S_SHOTS.map((s) => ({
      id: s.id,
      label: s.label,
      shotType: s.shotType,
      start: s.start,
      duration: s.duration,
      end: Number((s.start + s.duration).toFixed(2)),
      narration: s.narration,
      motivation: s.motivation,
      requiredObjects: s.requiredObjects,
      expectedActions: s.expectedActions,
      camFrom: s.camFrom,
      camTo: s.camTo,
    })),
  };
}
