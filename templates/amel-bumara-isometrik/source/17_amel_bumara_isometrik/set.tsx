// Episode 10 isometrik: karakter kit 2D, dunia 3D pinggiran kota, kamera isometrik. set pinggiran kota gaya kit + ban pot bunga: rumah 1-2 lantai, warung, pos ronda,
// pagar + halaman, pohon, jalan di depan, skyline kota jauh. Bukan kampung, bukan pusat kota.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {useMats, type Mats} from '../../engine/kits/grocery/store';
import type {Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: null, bed: null};
export const useSetData = () => useMats();
type P = {d: Mats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};

const INK = '#241726';
const B: React.FC<{p: [number, number, number]; s: [number, number, number]; c: string; r?: [number, number, number]}> =
  ({p, s, c, r}) => (<mesh position={p} rotation={r} castShadow receiveShadow>
    <boxGeometry args={s} /><meshStandardMaterial color={c} roughness={0.92} /></mesh>);
const Cyl: React.FC<{p: [number, number, number]; r0: number; r1?: number; h: number; c: string; rot?: [number, number, number]}> =
  ({p, r0, r1, h, c, rot}) => (<mesh position={p} rotation={rot} castShadow receiveShadow>
    <cylinderGeometry args={[r1 ?? r0, r0, h, 12]} /><meshStandardMaterial color={c} roughness={0.95} /></mesh>);
const Ball: React.FC<{p: [number, number, number]; s: [number, number, number]; c: string}> =
  ({p, s, c}) => (<mesh position={p} scale={s} castShadow receiveShadow>
    <sphereGeometry args={[1, 18, 14]} /><meshStandardMaterial color={c} roughness={1} /></mesh>);

const Sign: React.FC<{p: [number, number, number]; w: number; h: number; text: string; bg: string; fg?: string; ry?: number}> =
  ({p, w, h, text, bg, fg = '#fff7e0', ry = 0}) => {
    const tex = useMemo(() => {
      const c = document.createElement('canvas'); c.width = 1024; c.height = Math.max(64, Math.round(1024 * h / w));
      const g = c.getContext('2d')!;
      g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height);
      g.strokeStyle = fg; g.lineWidth = 10; g.strokeRect(14, 14, c.width - 28, c.height - 28);
      g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
      let fs = c.height * 0.52; g.font = `900 ${fs}px "Archivo Black", Impact, sans-serif`;
      while (g.measureText(text).width > c.width - 90 && fs > 20) { fs -= 4; g.font = `900 ${fs}px "Archivo Black", Impact, sans-serif`; }
      g.fillText(text, c.width / 2, c.height / 2 + 4);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
    }, [text, bg, fg, w, h]);
    return (<group position={p} rotation={[0, ry, 0]}>
      <B p={[0, 0, -0.04]} s={[w + 0.08, h + 0.08, 0.07]} c={INK} />
      <mesh position={[0, 0, 0.01]}><planeGeometry args={[w, h]} /><meshBasicMaterial map={tex} /></mesh>
    </group>);
  };

const Roof: React.FC<{p: [number, number, number]; w: number; d: number; h: number; c: string}> = ({p, w, d, h, c}) => (
  <mesh position={p} rotation={[0, Math.PI / 4, 0]} scale={[w / Math.SQRT2, h, d / Math.SQRT2]} castShadow receiveShadow>
    <coneGeometry args={[1, 1, 4]} /><meshStandardMaterial color={c} roughness={0.95} flatShading /></mesh>);

const House: React.FC<{x: number; z: number; w: number; h: number; wall: string; roof: string; trim?: string; two?: boolean}> =
  ({x, z, w, h, wall, roof, trim = '#fff3da', two}) => (<group position={[x, 0, z]}>
    <B p={[0, h / 2, 0]} s={[w, h, 3.6]} c={wall} />
    <B p={[0, 0.22, 1.83]} s={[w, 0.44, 0.08]} c={trim} />
    <Roof p={[0, h + 0.62, 0]} w={w + 0.7} d={4.25} h={1.25} c={roof} />
    <B p={[0, h + 1.27, 0]} s={[0.5, 0.12, 0.5]} c={trim} />
    <B p={[-w / 4, 1.05, 1.84]} s={[0.95, 2.1, 0.1]} c="#7a4a2a" />
    <B p={[-w / 4 + 0.32, 1.05, 1.92]} s={[0.07, 0.07, 0.07]} c="#f2c23a" />
    <B p={[-w / 4, 2.32, 2.25]} s={[2.0, 0.12, 1.0]} c={roof} />
    {[-0.85, 0.85].map((dx, i) => <Cyl key={i} p={[-w / 4 + dx, 1.15, 2.68]} r0={0.055} h={2.3} c={trim} />)}
    {[w / 4, -w / 2 + 0.85].map((dx, i) => (<group key={i} position={[dx, 1.65, 1.84]}>
      <B p={[0, 0, 0]} s={[1.15, 1.25, 0.09]} c={trim} />
      <B p={[0, 0, 0.05]} s={[0.95, 1.05, 0.05]} c="#ffe9a8" />
      <B p={[0, 0, 0.09]} s={[0.06, 1.05, 0.03]} c={trim} /><B p={[0, 0, 0.09]} s={[0.95, 0.06, 0.03]} c={trim} />
    </group>))}
    {two && (<>
      <B p={[0, h - 1.55, 1.84]} s={[w - 0.6, 0.14, 0.1]} c={trim} />
      {[-w / 4, w / 4].map((dx, i) => (<group key={i} position={[dx, h - 0.75, 1.84]}>
        <B p={[0, 0, 0]} s={[1.0, 1.1, 0.09]} c={trim} /><B p={[0, 0, 0.05]} s={[0.82, 0.92, 0.05]} c="#bfe0f2" />
      </group>))}
      <B p={[w / 4, h - 1.62, 2.2]} s={[1.9, 0.1, 0.85]} c={trim} />
      {[-0.8, -0.4, 0, 0.4, 0.8].map((dx, i) => <B key={i} p={[w / 4 + dx, h - 1.32, 2.58]} s={[0.05, 0.55, 0.05]} c={trim} />)}
    </>)}
  </group>);

const Tree: React.FC<{x: number; z: number; s?: number; c?: string}> = ({x, z, s = 1, c = '#3f8a4a'}) => (
  <group position={[x, 0, z]} scale={s}>
    <Cyl p={[0, 0.9, 0]} r0={0.16} r1={0.1} h={1.8} c="#7a4a2a" />
    <Ball p={[0, 2.5, 0]} s={[1.15, 1.0, 1.05]} c={c} />
    <Ball p={[-0.8, 2.0, 0.2]} s={[0.75, 0.65, 0.7]} c={c} />
    <Ball p={[0.8, 2.1, -0.15]} s={[0.8, 0.7, 0.75]} c="#4d9e57" />
    <Ball p={[0.15, 3.25, 0]} s={[0.7, 0.6, 0.65]} c="#57ab63" />
  </group>);

const Bush: React.FC<{x: number; z: number; s?: number}> = ({x, z, s = 1}) => (
  <group position={[x, 0, z]} scale={s}>
    <Ball p={[0, 0.32, 0]} s={[0.55, 0.36, 0.45]} c="#4d9e57" />
    <Ball p={[0.45, 0.26, 0.1]} s={[0.4, 0.3, 0.36]} c="#3f8a4a" />
    {[[-0.3, 0.55], [0.15, 0.68], [0.55, 0.5]].map(([dx, y], i) =>
      <Ball key={i} p={[dx, y, 0.38]} s={[0.09, 0.09, 0.09]} c={['#f26d8d', '#f2c23a', '#ffffff'][i]} />)}
  </group>);

export const SetBefore: React.FC<P> = ({f}) => {
  const sway = Math.sin(f / 30 * 1.4) * 0.03;
  return (<>
    {[-26, -19, -13, 14, 20, 27].map((x, i) => (
      <B key={i} p={[x, 3.2 + (i % 3), -24]} s={[4.5, 6.4 + (i % 3) * 2, 3]} c="#9db8d6" />))}
    <Ball p={[-17, -1.2, -15]} s={[11, 3.4, 4]} c="#7fb069" />
    <Ball p={[18, -1.4, -15]} s={[12, 3.8, 4]} c="#74a75e" />
    {[[-11, 8.6], [0, 9.6], [12, 8.8]].map(([x, y], i) => (
      <group key={i} position={[x + Math.sin(f / 30 * 0.12 + i) * 0.4, y, -20]}>
        <Ball p={[0, 0, 0]} s={[2.4, 0.75, 0.8]} c="#ffffff" />
        <Ball p={[1.7, -0.15, 0]} s={[1.7, 0.6, 0.7]} c="#f4f8ff" />
        <Ball p={[-1.7, -0.18, 0]} s={[1.5, 0.55, 0.7]} c="#eef4ff" />
      </group>))}
    <B p={[0, -0.09, 4]} s={[90, 0.16, 46]} c="#6cab4e" />
    <B p={[0, -0.005, 5.05]} s={[30, 0.03, 3.3]} c="#86c463" />
    <B p={[0, 0.015, 8.35]} s={[90, 0.07, 3.5]} c="#dcc7a0" />
    {Array.from({length: 25}, (_, i) => -24 + i * 2).map((x, i) =>
      <B key={i} p={[x, 0.055, 8.35]} s={[0.07, 0.012, 3.5]} c="#bfa87e" />)}
    {[7.15, 8.35, 9.55].map((z, i) => <B key={`pz${i}`} p={[0, 0.055, z]} s={[30, 0.012, 0.07]} c="#bfa87e" />)}
    {/* tepi diorama isometrik: potongan tanah di bawah halaman/trotoar */}
    <B p={[0, -0.55, 10.18]} s={[30, 1.05, 0.18]} c="#8a5f3a" />
    <B p={[0, -0.95, 10.18]} s={[30, 0.28, 0.2]} c="#6e4829" />
    {Array.from({length: 40}, (_, i) => -14.5 + i * 0.75).map((x, i) =>
      <Ball key={`tuft${i}`} p={[x, 0.1, 6.05 + ((i * 37) % 5) * 0.16]} s={[0.16, 0.13, 0.14]} c={i % 2 ? '#5da24a' : '#4c9440'} />)}
    <B p={[0, -0.02, 13.4]} s={[90, 0.06, 6.4]} c="#4a4a55" />
    <B p={[0, 0.06, 10.25]} s={[90, 0.14, 0.35]} c="#d8cdb2" />
    {Array.from({length: 16}, (_, i) => -30 + i * 4).map((x, i) =>
      <B key={i} p={[x, 0.02, 13.4]} s={[2.0, 0.015, 0.18]} c="#f2e3a0" />)}
    <House x={-0.7} z={1.1} w={7.0} h={3.3} wall="#fff1d6" roof="#b95536" />
    <House x={6.4} z={1.9} w={5.6} h={5.4} wall="#cfe4f2" roof="#5a7a9a" two />
    <House x={-13.5} z={2.2} w={5.4} h={3.1} wall="#f6d9c8" roof="#a84a3a" />
    <House x={14.2} z={2.4} w={5.8} h={3.2} wall="#e6efd2" roof="#7a8a4a" />
    <group position={[-6.3, 0, 2.6]}>
      <B p={[0, 1.35, 0]} s={[4.4, 2.7, 3.0]} c="#ffe3ae" />
      <Roof p={[0, 3.35, 0]} w={5.4} d={4.0} h={1.3} c="#2f8a6a" />
      <B p={[0, 1.15, 1.55]} s={[3.4, 1.7, 0.1]} c="#8a5a32" />
      <B p={[0, 0.62, 1.95]} s={[3.6, 0.14, 0.9]} c="#a8743f" />
      {[-1.35, -0.45, 0.45, 1.35].map((dx, i) => (
        <B key={i} p={[dx, 2.28, 2.05]} s={[0.88, 0.08, 1.15]} c={i % 2 ? '#fff3da' : '#e8483a'} r={[0.42, 0, 0]} />))}
      {[-1.2, -0.4, 0.4, 1.2].map((dx, i) => (
        <B key={i} p={[dx, 0.95, 1.98]} s={[0.55, 0.5, 0.45]} c={['#f2b234', '#d0532f', '#3f8a86', '#7aa04a'][i]} />))}
      <Sign p={[0, 2.95, 1.72]} w={3.6} h={0.62} text="WARUNG BU SARI" bg="#1f6a4a" />
    </group>
    {Array.from({length: 53}, (_, i) => -14 + i * 0.55).filter((x) => Math.abs(x) > 1.6).map((x, i) => (
      <B key={i} p={[x, 0.56, 6.62]} s={[0.18, 1.12, 0.09]} c="#2f6a4a" />))}
    <B p={[-5.6, 0.82, 6.62]} s={[7.8, 0.1, 0.06]} c="#2f6a4a" />
    <B p={[5.6, 0.82, 6.62]} s={[7.8, 0.1, 0.06]} c="#2f6a4a" />
    {[-1.7, 1.7].map((x, i) => <B key={i} p={[x, 0.58, 6.62]} s={[0.26, 1.16, 0.26]} c="#c85a3a" />)}
    <B p={[0, 0.012, 5.1]} s={[1.7, 0.025, 3.2]} c="#ead9b8" />
    <group rotation={[0, 0, sway]}><Tree x={-4.6} z={4.6} s={1.05} /></group>
    <Tree x={4.9} z={4.4} s={0.95} c="#357a42" />
    <Tree x={-11.2} z={5.0} s={1.15} />
    <Tree x={11.6} z={5.2} s={1.0} c="#357a42" />
    <Bush x={-2.9} z={6.15} /><Bush x={3.1} z={6.15} s={0.9} /><Bush x={-6.2} z={6.2} s={0.85} /><Bush x={6.6} z={6.2} />
    {[-2.2, 2.4].map((x, i) => (<group key={i} position={[x, 0, 6.95]}>
      <Cyl p={[0, 0.22, 0]} r0={0.3} r1={0.38} h={0.44} c="#c85a3a" />
      <Ball p={[0, 0.62, 0]} s={[0.42, 0.34, 0.4]} c="#4d9e57" />
    </group>))}
    <group position={[-5.6, 0, 8.9]}>
      <B p={[0, 0.55, 0]} s={[1.9, 0.16, 1.5]} c="#a8743f" />
      {[-0.8, 0.8].map((dx, i) => [-0.6, 0.6].map((dz, j) =>
        <Cyl key={`${i}-${j}`} p={[dx, 1.25, dz]} r0={0.06} h={1.5} c="#7a4a2a" />))}
      <Roof p={[0, 2.35, 0]} w={2.6} d={2.2} h={0.85} c="#8a5a32" />
      <B p={[0, 0.95, -0.68]} s={[1.7, 0.85, 0.08]} c="#c89a6a" />
      <Sign p={[0, 1.92, 0.78]} w={1.7} h={0.42} text="POS RONDA" bg="#7a4a2a" />
    </group>
    <group position={[4.15, 0, 9.55]}>
      <Cyl p={[0, 1.25, 0]} r0={0.055} h={2.5} c="#5a5a66" />
      <Sign p={[0, 2.35, 0]} w={2.1} h={0.5} text="JL. MELATI" bg="#1f6a4a" />
    </group>
    {[-9.5, 9.8].map((x, i) => (<group key={i} position={[x, 0, 9.9]}>
      <Cyl p={[0, 2.9, 0]} r0={0.09} r1={0.07} h={5.8} c="#6a5a4a" />
      <B p={[0, 5.35, 0]} s={[1.7, 0.1, 0.1]} c="#6a5a4a" />
      <B p={[0, 4.85, 0]} s={[1.3, 0.09, 0.09]} c="#6a5a4a" />
    </group>))}
    <group position={[6.1, 0, 9.7]} rotation={[0, -0.25, 0]}>
      {[-0.62, 0.62].map((dx, i) => (
        <mesh key={i} position={[dx, 0.34, 0]} castShadow>
          <torusGeometry args={[0.3, 0.085, 10, 24]} /><meshStandardMaterial color="#24242a" roughness={0.95} /></mesh>))}
      <B p={[0, 0.62, 0]} s={[1.25, 0.22, 0.3]} c="#2f8a9a" r={[0, 0, 0.1]} />
      <B p={[-0.28, 0.85, 0]} s={[0.72, 0.14, 0.34]} c="#33333d" />
      <B p={[0.58, 0.95, 0]} s={[0.16, 0.62, 0.2]} c="#2f8a9a" r={[0, 0, -0.35]} />
      <B p={[0.78, 1.28, 0]} s={[0.5, 0.07, 0.07]} c="#33333d" />
      <Ball p={[0.72, 1.08, 0]} s={[0.13, 0.13, 0.13]} c="#ffe9a8" />
    </group>
    <group position={[-3.9, 0, 9.7]}>
      <Cyl p={[0, 0.4, 0]} r0={0.27} r1={0.32} h={0.8} c="#3f8a4a" />
      <Cyl p={[0, 0.84, 0]} r0={0.34} h={0.08} c="#2f6a3a" />
    </group>
  </>);
};

const cl01 = (x: number) => Math.min(1, Math.max(0, x));
const popK = (t: number, a: number, b: number) => { const k = cl01((t - a) / 0.35) * (1 - cl01((t - b) / 0.3)); return k <= 0 ? 0 : 0.2 + 0.8 * k + Math.sin(k * Math.PI) * 0.12; };
const Lettuce: React.FC<{x: number; y: number; z: number; s: number; sway: number}> = ({x, y, z, s, sway}) => (
  <group position={[x, y, z]} scale={s} rotation={[0, 0, sway]}>
    <Cyl p={[0, 0.02, 0]} r0={0.11} r1={0.14} h={0.16} c="#33333d" />
    <Ball p={[0, 0.24, 0]} s={[0.24, 0.17, 0.22]} c="#57ab63" />
    <Ball p={[-0.17, 0.16, 0.05]} s={[0.16, 0.12, 0.15]} c="#3f9e4d" />
    <Ball p={[0.17, 0.16, 0.05]} s={[0.16, 0.12, 0.15]} c="#7ac74f" />
    <Ball p={[0, 0.36, 0]} s={[0.15, 0.13, 0.14]} c="#8fd45e" />
  </group>);

export const SetAfter: React.FC<P> = ({f}) => {
  const t = f / 30;
  const a = Math.sin(t * 2.2) * 0.18;
  const grow = cl01((t - 6.5) / 1.5);
  const soil = 1;
  const wash = false;
  const hook = t < 3, retak = t >= 3 && t < 6, akhir = t >= 9;
  const bob = Math.sin(t * 3) * 0.03;
  const sunK = cl01((t - 6.5) / 1.8);
  return (<>
    {/* ayunan ban Episode 09 di latar kanan */}
    <group position={[2.6, 0, 5.5]} scale={0.6}>
      <mesh position={[-0.75, 1.05, 0]} rotation={[0, 0, 0.18]} castShadow><cylinderGeometry args={[0.045, 0.045, 2.3, 10]} /><meshStandardMaterial color="#7a4a2a" roughness={0.9} /></mesh>
      <mesh position={[0.75, 1.05, 0]} rotation={[0, 0, -0.18]} castShadow><cylinderGeometry args={[0.045, 0.045, 2.3, 10]} /><meshStandardMaterial color="#7a4a2a" roughness={0.9} /></mesh>
      <mesh position={[0, 2.12, 0]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.04, 0.04, 1.9, 10]} /><meshStandardMaterial color="#8a5a32" roughness={0.9} /></mesh>
      <group position={[0, 2.12, 0]} rotation={[a, 0, 0]}>
        <mesh position={[-0.22, -0.65, 0]}><cylinderGeometry args={[0.016, 0.016, 1.3, 8]} /><meshStandardMaterial color="#e8d8b8" roughness={1} /></mesh>
        <mesh position={[0.22, -0.65, 0]}><cylinderGeometry args={[0.016, 0.016, 1.3, 8]} /><meshStandardMaterial color="#e8d8b8" roughness={1} /></mesh>
        <mesh position={[0, -1.45, 0]} castShadow><torusGeometry args={[0.34, 0.13, 14, 32]} /><meshStandardMaterial color="#24242a" roughness={0.95} /></mesh>
      </group>
    </group>
    {/* ban satunya jadi pot bunga, tengah depan tokoh */}
    <group position={[0, 0, 7.05]} scale={0.92}>
      <mesh position={[0, 0.22, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <torusGeometry args={[0.42, 0.2, 16, 36]} /><meshStandardMaterial color="#26262e" roughness={0.95} /></mesh>
      <mesh position={[0, 0.42, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.42, 0.045, 10, 36]} /><meshStandardMaterial color="#e2483d" roughness={0.8} /></mesh>
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.78, 28]} /><meshBasicMaterial color="#000000" transparent opacity={0.22} /></mesh>
      {Array.from({length: 18}, (_, i) => { const ang = i / 18 * Math.PI * 2;
        return <B key={`tread${i}`} p={[Math.cos(ang) * 0.6, 0.22, Math.sin(ang) * 0.6]} s={[0.16, 0.34, 0.1]} c="#17171d" r={[0, -ang, 0]} />; })}
      {soil > 0 && <mesh position={[0, 0.3 + soil * 0.08, 0]} scale={[soil, 1, soil]} receiveShadow>
        <cylinderGeometry args={[0.4, 0.4, 0.14, 24]} /><meshStandardMaterial color="#5a3d26" roughness={1} /></mesh>}
      {retak && <B p={[0.3, 0.38, 0.32]} s={[0.05, 0.3, 0.03]} c="#ffd23d" r={[0, 0, 0.5]} />}
      {wash && Array.from({length: 14}, (_, i) => {
        const ang = i / 14 * Math.PI * 2, r = 0.42 + Math.sin(t * 4 + i) * 0.05;
        return <Ball key={i} p={[Math.cos(ang) * r, 0.42 + Math.abs(Math.sin(t * 3 + i * 1.7)) * 0.12, Math.sin(ang) * r * 0.7]} s={[0.09, 0.09, 0.09]} c="#ffffff" />;
      })}
      {grow > 0 && ([[-0.18, 0.05, '#e2483d'], [0.05, -0.12, '#ffd23d'], [0.22, 0.12, '#ff7ab8'], [-0.02, 0.2, '#b388ff']] as [number, number, string][]).map(([x, z, c], i) => (
        <group key={i} position={[x, 0.38, z]} scale={0.25 + grow * 0.75}>
          <mesh position={[0, 0.22, 0]}><cylinderGeometry args={[0.025, 0.03, 0.45, 8]} /><meshStandardMaterial color="#2e9e4f" roughness={1} /></mesh>
          <Ball p={[0, 0.52 + bob, 0]} s={[0.18, 0.18, 0.18]} c={c} />
          <Ball p={[0, 0.5 + bob, 0.1]} s={[0.07, 0.07, 0.07]} c="#fff7e0" />
        </group>))}
      {t > 6.5 && t < 9 && [0, 1, 2].map((i) => (
        <Ball key={i} p={[0.35, 0.18 - ((t * 0.5 + i * 0.33) % 0.18), 0.25]} s={[0.035, 0.055, 0.035]} c="#4db2ff" />))}
    </group>
    {/* ember praktik Sasa */}
    <group position={[1.85, 0, 7.1]}>
      <mesh position={[0, 0.2, 0]} castShadow><cylinderGeometry args={[0.24, 0.19, 0.4, 16]} /><meshStandardMaterial color="#2e7fd9" roughness={0.7} /></mesh>
      <mesh position={[0, 0.4, 0]}><cylinderGeometry args={[0.22, 0.22, 0.03, 16]} /><meshStandardMaterial color="#9fd8ff" roughness={0.3} /></mesh>
    </group>
    {hook && <>
      <Sign p={[-0.62, 2.25 + bob, 6.55]} w={0.96} h={0.42} text="AMEL" bg="#1f6a4a" ry={0.785} />
      <Sign p={[0.42, 2.08 - bob, 6.72]} w={1.08} h={0.42} text="BUMARA" bg="#8a4b12" ry={0.785} />
    </>}
    {retak && <Sign p={[0, 2.3, 6.55]} w={1.8} h={0.5} text="DUNIA ISOMETRIK" bg="#1f6a4a" ry={0.785} />}
    {akhir && <Sign p={[0, 2.35, 6.55]} w={1.9} h={0.54} text="SIAP ANIMASI!" bg="#14532d" ry={0.785} />}

    {/* === DIORAMA seperti referensi: sawah, potongan tanah, jalan hidup === */}
    {/* sawah petak air kanan halaman, bibit bergoyang */}
    <group position={[-8.2,0,5.0]}>
      <B p={[0,0.03,0]} s={[5.2,0.08,2.6]} c="#9fd4e8" />
      <B p={[0,0.09,-1.32]} s={[5.3,0.14,0.14]} c="#6cab4e" /><B p={[0,0.09,1.32]} s={[5.3,0.14,0.14]} c="#6cab4e" />
      {Array.from({length:48},(_,i)=>{const gx=-2.3+(i%12)*0.42,gz=-1+Math.floor(i/12)*0.65;
        return <group key={i} position={[gx,0.06,gz]} rotation={[0,0,Math.sin(t*2.4+i)*0.14]}>
          <B p={[0,0.16,0]} s={[0.045,0.34,0.045]} c="#57ab63" r={[0,0,0.25]} />
          <B p={[0,0.16,0]} s={[0.045,0.34,0.045]} c="#3f9e4d" r={[0,0,-0.25]} /></group>;})}
    </group>
    {/* potongan tanah bawah diorama: lapisan, batu, akar, pipa drainase */}
    <group position={[0,0,10.22]}>
      <B p={[0,-0.55,0]} s={[26,1.1,0.16]} c="#9a6a42" />
      <B p={[0,-1.45,0]} s={[26,0.75,0.16]} c="#7c5233" />
      <B p={[0,-2.15,0]} s={[26,0.7,0.16]} c="#5f3d26" />
      {Array.from({length:36},(_,i)=>{const gx=-12+((i*173)%240)/10,gy=-0.35-((i*97)%180)/100;
        return <Ball key={i} p={[gx,gy,0.1]} s={[0.13,0.1,0.06]} c={i%3?'#8a7a68':'#b09a80'} />;})}
      {[-6,-3.2,3.4,6.2].map((gx,i)=>(<group key={i} position={[gx,0,0.1]}>
        <B p={[0,-0.45,0]} s={[0.06,0.9,0.05]} c="#c8a878" r={[0,0,0.18]} />
        <B p={[0.12,-0.7,0]} s={[0.05,0.6,0.05]} c="#c8a878" r={[0,0,-0.35]} /></group>))}
      {/* pipa dari pot ban ke samping, air mengalir saat lubang disebut */}
      <mesh position={[1.9,-0.85,0.12]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[0.14,0.14,3.8,14]} /><meshStandardMaterial color="#e8e2d4" roughness={0.6} /></mesh>
      <mesh position={[0.05,-0.45,0.12]}><cylinderGeometry args={[0.14,0.14,0.85,14]} /><meshStandardMaterial color="#e8e2d4" roughness={0.6} /></mesh>
      {t>6.5 && [0,1,2,3,4].map(i=>{const k=((t*0.55+i*0.2)%1);
        return <Ball key={i} p={[0.3+k*3.4,-0.85,0.28]} s={[0.09,0.09,0.05]} c="#4db2ff" />;})}
      {t>6.5 && t<9.5 && <Sign p={[2.1,-1.65,0.25]} w={2.0} h={0.42} text="AIR MENGALIR" bg="#14507a" />}
    </group>
    {/* motor lewat jalan depan, bolak-balik */}
    {(()=>{const dir=Math.floor(t/9)%2? -1:1; const k=(t%9)/9; const mx=dir>0? -16+k*32 : 16-k*32;
      return <group position={[mx,0,13.9]} rotation={[0,dir>0?0:Math.PI,0]}>
        {[-0.55,0.55].map((dx,i)=>(<mesh key={i} position={[dx,0.32,0]} rotation={[0,0,t*9]} castShadow>
          <torusGeometry args={[0.3,0.09,10,22]} /><meshStandardMaterial color="#24242a" /></mesh>))}
        <B p={[0,0.62,0]} s={[1.2,0.24,0.34]} c="#e2483d" r={[0,0,0.08]} />
        <B p={[0.52,0.95,0]} s={[0.16,0.6,0.2]} c="#e2483d" r={[0,0,-0.3]} />
        <Ball p={[-0.05,1.25,0]} s={[0.34,0.42,0.3]} c="#2f6ad9" />
        <Ball p={[0.05,1.78,0]} s={[0.3,0.3,0.28]} c="#f2c49b" />
        <Ball p={[0.03,1.92,0]} s={[0.32,0.2,0.3]} c="#ffd23e" />
      </group>;})()}
    {/* ayam mematuk + kucing di pagar */}
    <group position={[-3.4+Math.sin(t*0.7)*0.5,0,7.6]} rotation={[0,Math.sin(t*0.7)>0?0.5:-0.5,0]}>
      <Ball p={[0,0.32,0]} s={[0.3,0.26,0.24]} c="#ffffff" />
      <group position={[0.28,0.48,0]} rotation={[0,0,Math.max(0,Math.sin(t*5))*0.7]}>
        <Ball p={[0.08,0.1,0]} s={[0.16,0.16,0.14]} c="#ffffff" />
        <B p={[0.26,0.06,0]} s={[0.16,0.06,0.06]} c="#f2a234" />
        <Ball p={[0.08,0.26,0]} s={[0.09,0.09,0.07]} c="#e2483d" /></group>
      <B p={[-0.3,0.5,0]} s={[0.28,0.1,0.06]} c="#d9d9d9" r={[0,0,0.7]} />
    </group>
    <group position={[3.9,1.18,6.62]}>
      <Ball p={[0,0.14,0]} s={[0.34,0.2,0.2]} c="#f29a3d" />
      <Ball p={[0.34,0.3,0]} s={[0.17,0.17,0.15]} c="#f29a3d" />
      <B p={[0.28,0.46,0.08]} s={[0.08,0.14,0.04]} c="#f29a3d" /><B p={[0.28,0.46,-0.08]} s={[0.08,0.14,0.04]} c="#f29a3d" />
      <group position={[-0.34,0.18,0]} rotation={[0,0,Math.sin(t*2.6)*0.45]}><B p={[-0.2,0.12,0]} s={[0.42,0.07,0.07]} c="#e07f2a" r={[0,0,0.5]} /></group>
    </group>
    {/* burung lewat */}
    {[0,1,2].map(i=>{const bx=-14+((t*1.6+i*3)%30);
      return <group key={i} position={[bx,6.4+i*0.5,-8-i]} rotation={[0,0,Math.sin(t*9+i)*0.35]}>
        <B p={[-0.22,0,0]} s={[0.45,0.06,0.12]} c="#3a4a66" r={[0,0,0.4]} />
        <B p={[0.22,0,0]} s={[0.45,0.06,0.12]} c="#3a4a66" r={[0,0,-0.4]} /></group>;})}
    {/* kelopak beterbangan saat bunga tumbuh */}
    {grow>0.4 && Array.from({length:16},(_,i)=>{const k=((t*0.35+i*0.17)%1);
      return <Ball key={i} p={[-1.6+k*3.4,0.7+Math.sin(k*9+i)*0.35+k*0.8,6.9]} s={[0.07,0.05,0.03]} c={['#ff7ab8','#ffd23d','#ffffff'][i%3]} />;})}
    {sunK > 0 && (<group position={[4.6, 4.4 + sunK * 1.1, -6]} scale={0.4 + sunK * 0.6}>
      <Ball p={[0, 0, 0]} s={[0.85, 0.85, 0.4]} c="#ffd23e" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const ang = i * Math.PI / 4 + t * 0.25;
        return <B key={i} p={[Math.cos(ang) * 1.25, Math.sin(ang) * 1.25, 0]} s={[0.5, 0.13, 0.1]} c="#ffb52e" r={[0, 0, ang]} />; })}
    </group>)}
  </>);
};
