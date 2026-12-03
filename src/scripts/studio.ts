/*
 * The Studio: one persistent Three.js scene shared by every page.
 * The canvas lives in a `transition:persist` element, so moving between
 * pages only moves the camera; the scene is built once.
 *
 * Furniture comes from GLB files in /public/models (see MODELS below).
 * Each one has a simple built-in stand-in that shows while it loads, or
 * stays if the file is missing.
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { navigate } from 'astro:transitions/client';
import shelfPoints from '../data/shelf-points.json';

type RoomId = 'software' | 'design' | 'pharmacy' | 'writing' | 'ventures' | 'hobbies';
type V3 = [number, number, number];
// `off` shifts the projected image (fractions of the viewport) so the room
// sits beside the headline on home, and above the content sheet on section pages.
type Pose = { pos: THREE.Vector3; target: THREE.Vector3; off: THREE.Vector2 };
type Poke = 'hop' | 'spin' | 'bounce' | 'wobble' | 'screen' | 'roll';

// Left to right as you look into the room, so the dock matches what you see.
const ROOM_IDS: RoomId[] = ['writing', 'pharmacy', 'ventures', 'software', 'design', 'hobbies'];
const COLORS: Record<RoomId, string> = {
  software: '#7b96ff',
  design: '#ff6f91',
  pharmacy: '#34c88a',
  writing: '#c7a6ff',
  ventures: '#a5d86a',
  hobbies: '#ffa552',
};
// Where each room sits, and the direction the camera looks at it from.
const ANCHORS: Record<RoomId, { at: V3; from: V3; dist: number; pin: V3 }> = {
  software: { at: [1.5, 1.2, -4.0], from: [0.3, 0.38, 1], dist: 4.3, pin: [1.5, 2.6, -4.5] },
  design: { at: [3.4, 1.25, 1.2], from: [0.12, 0.28, 1], dist: 4.4, pin: [3.2, 2.75, 1.5] },
  pharmacy: { at: [-4.4, 1.5, -1.35], from: [1, 0.3, 0.3], dist: 4.6, pin: [-4.5, 3.6, -1.35] },
  writing: { at: [-4.3, 1.55, 1.5], from: [1, 0.24, 0.45], dist: 4.4, pin: [-4.6, 3.35, 2.0] },
  ventures: { at: [-3.1, 1.15, -4.0], from: [0.5, 0.33, 1], dist: 4.6, pin: [-4.2, 3.2, -4.3] },
  hobbies: { at: [0.1, 0.4, 2.5], from: [0.6, 0.85, 0.8], dist: 4.4, pin: [0.3, 1.2, 2.6] },
};
const HOME = { at: new THREE.Vector3(-0.2, 1.1, -0.3), from: new THREE.Vector3(1, 0.68, 1).normalize(), dist: 17.5 };

/*
 * The furniture. `fit` scales the model so that its size along that axis
 * (after turning it by `rotY`) equals `size`. `at` is where the middle of its
 * base goes; `on` puts it on top of another model instead of the floor.
 */
interface ModelSlot {
  part: string;
  file: string;
  room: RoomId;
  at: V3;
  rotY: number;
  fit: 'x' | 'y' | 'z';
  size: number;
  on?: string;
  poke?: Poke;
  hide?: string[]; // material names to hide (e.g. clothes that came with the rack)
  anim?: boolean; // play the model's own animation on a loop
}
const MODELS: ModelSlot[] = [
  { part: 'desk', file: 'desk', room: 'software', at: [1.5, 0, -4.45], rotY: -Math.PI / 2, fit: 'x', size: 2.3, poke: 'wobble' },
  { part: 'monitor', file: 'monitor', room: 'software', at: [1.5, 0, -4.75], rotY: 0, fit: 'x', size: 1.2, on: 'desk', poke: 'screen' },
  { part: 'chair', file: 'chair', room: 'software', at: [1.45, 0, -3.3], rotY: Math.PI / 2 + 0.25, fit: 'y', size: 1.6, poke: 'spin' },
  // what's on the desk
  { part: 'notepad', file: 'notepad', room: 'software', at: [0.78, 0, -4.2], rotY: 0.18, fit: 'x', size: 0.46, on: 'desk', poke: 'hop' },
  { part: 'pen', file: 'pen', room: 'software', at: [0.9, 0, -4.18], rotY: -0.55, fit: 'x', size: 0.24, on: 'notepad', poke: 'hop' },
  { part: 'keyboard', file: 'keyboard', room: 'software', at: [1.5, 0, -4.1], rotY: 0, fit: 'x', size: 0.62, on: 'desk', poke: 'hop' },
  { part: 'mouse', file: 'mouse', room: 'software', at: [2.03, 0, -4.1], rotY: Math.PI, fit: 'z', size: 0.17, on: 'desk', poke: 'hop' },
  { part: 'mug', file: 'mug', room: 'software', at: [2.5, 0, -4.05], rotY: 0.9, fit: 'y', size: 0.17, on: 'desk', poke: 'hop' },
  { part: 'headphones', file: 'headphones', room: 'software', at: [2.42, 0, -4.8], rotY: -0.5, fit: 'y', size: 0.27, on: 'desk', poke: 'wobble' },
  { part: 'rack', file: 'clothing_rack', room: 'design', at: [3.2, 0, 1.45], rotY: Math.PI / 2, fit: 'x', size: 2.8, hide: ['Shirt'], poke: 'wobble' },
  { part: 'mannequin', file: 'mannequin', room: 'design', at: [4.35, 0, 2.75], rotY: -0.9, fit: 'y', size: 2.0, poke: 'spin' },
  { part: 'pharmacy-shelf', file: 'pharmacy-shelf', room: 'pharmacy', at: [-4.55, 0, -1.35], rotY: 0, fit: 'z', size: 2.4, poke: 'wobble' },
  { part: 'bookshelf', file: 'bookshelf', room: 'writing', at: [-4.85, 0, 2.05], rotY: Math.PI / 2, fit: 'y', size: 3.0, poke: 'wobble' },
  { part: 'typewriter', file: 'typewriter', room: 'writing', at: [-3.95, 0, 0.75], rotY: Math.PI / 2 - 0.35, fit: 'x', size: 0.62, on: 'side-table', poke: 'hop' },
  { part: 'tree', file: 'potted_tree', room: 'ventures', at: [-4.5, 0, -4.5], rotY: 0, fit: 'y', size: 2.7, poke: 'wobble' },
  { part: 'table', file: 'coffee_table', room: 'hobbies', at: [0.3, 0, 2.6], rotY: 0, fit: 'x', size: 1.5, poke: 'wobble' },
  { part: 'chess', file: 'chess_board', room: 'hobbies', at: [0.3, 0, 2.6], rotY: 0.3, fit: 'x', size: 0.72, on: 'table', poke: 'hop' },
  { part: 'ball', file: 'basketball', room: 'hobbies', at: [1.9, 0, 3.65], rotY: 0, fit: 'y', size: 0.38, poke: 'bounce' },
  { part: 'controller', file: 'controller', room: 'hobbies', at: [-0.75, 0, 3.55], rotY: 0.6, fit: 'x', size: 0.38, poke: 'hop' },
  { part: 'beanbag', file: 'beanbag', room: 'hobbies', at: [-1.15, 0, 1.65], rotY: 0.4, fit: 'x', size: 1.4, poke: 'hop' },
  { part: 'cat', file: 'cat', room: 'hobbies', at: [1.95, 0, 2.45], rotY: -0.6, fit: 'y', size: 0.8, poke: 'hop', anim: true },
  { part: 'lamp', file: 'pendant-lamp', room: 'hobbies', at: [0, 2.55, 0], rotY: 0.5, fit: 'y', size: 1.85 },
];

const EASE_IN_OUT = (t: number) => {
  // cubic-bezier(0.77, 0, 0.175, 1) approximated with a strong quint in-out
  return t < 0.5 ? 16 * t ** 5 : 1 - (-2 * t + 2) ** 5 / 2;
};

/* ------------------------------------------------------------------ */
/* Lighting themes                                                      */
/* ------------------------------------------------------------------ */

export type ThemeId = 'day' | 'noir' | 'mono';
interface Theme {
  bg: string;
  hemiSky: string;
  hemiGround: string;
  hemi: number;
  sun: string;
  sunI: number;
  pendant: string;
  pendantI: number;
  exposure: number;
  /** colour multiplied into the walls, floor and trim */
  wall: string;
  floor: string;
  trim: string;
}
const THEMES: Record<ThemeId, Theme> = {
  day: { bg: '#121a3d', hemiSky: '#c9d2ff', hemiGround: '#3a2a20', hemi: 1.2, sun: '#ffe2b8', sunI: 2.4, pendant: '#ffb86b', pendantI: 9, exposure: 1.05, wall: '#ffffff', floor: '#ffffff', trim: '#16205a' },
  // red and black: one hard red light, deep shadows
  noir: { bg: '#0b0305', hemiSky: '#c42a33', hemiGround: '#2a070c', hemi: 1.15, sun: '#ff4d4d', sunI: 3.0, pendant: '#ff3030', pendantI: 15, exposure: 1.2, wall: '#a8222c', floor: '#a23535', trim: '#2a080d' },
  // same room, drained of colour (the colour is removed in CSS, so the lights just need to be even)
  mono: { bg: '#15171d', hemiSky: '#f0f2f8', hemiGround: '#3a3a3a', hemi: 1.2, sun: '#ffffff', sunI: 2.4, pendant: '#ffffff', pendantI: 9, exposure: 1.05, wall: '#ffffff', floor: '#ffffff', trim: '#2a2d36' },
};
export const THEME_IDS = Object.keys(THEMES) as ThemeId[];

function applyTheme(s: Studio, id: ThemeId) {
  const t = THEMES[id] ?? THEMES.day;
  s.theme = id;
  const { hemi, sun, pendant } = s.lights;
  (s.scene.background as THREE.Color).set(t.bg);
  (s.scene.fog as THREE.Fog).color.set(t.bg);
  hemi.color.set(t.hemiSky);
  hemi.groundColor.set(t.hemiGround);
  hemi.intensity = t.hemi;
  sun.color.set(t.sun);
  sun.intensity = t.sunI;
  pendant.color.set(t.pendant);
  pendant.intensity = t.pendantI;
  s.renderer.toneMappingExposure = t.exposure;
  s.shell.wallMat.color.set(t.wall);
  s.shell.floorMat.color.set(t.floor);
  s.shell.trimMat.color.set(t.trim);
  document.documentElement.dataset.theme = id;
  document.dispatchEvent(new Event('studio-theme-applied'));
  try {
    localStorage.setItem('studio-theme', id);
  } catch {}
}

interface Anim {
  type: Poke;
  start: number;
  base: { y: number; ry: number; rz: number; rx: number };
  /** things resting on this part, and where they sit relative to it, so they ride along */
  riders: { o: THREE.Object3D; rel: THREE.Matrix4 }[];
}

interface Studio {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  stage: HTMLElement;
  pins: Map<RoomId, HTMLElement>;
  pickables: THREE.Object3D[];
  halos: Map<RoomId, THREE.Mesh>;
  groups: Map<RoomId, THREE.Group>;
  parts: Map<string, THREE.Object3D>; // whatever currently stands in for each piece of furniture
  room: RoomId | null;
  hovered: RoomId | null;
  focus: RoomId | null; // highlighted from the dock or a pin
  pose: Pose;
  tween: { from: Pose; to: Pose; start: number; dur: number } | null;
  pointer: THREE.Vector2;
  parallax: THREE.Vector2;
  parallaxTarget: THREE.Vector2;
  orbit: THREE.Vector2; // drag to look around: yaw, pitch
  orbitTarget: THREE.Vector2;
  anims: Map<THREE.Object3D, Anim>;
  theme: ThemeId;
  lights: { hemi: THREE.HemisphereLight; sun: THREE.DirectionalLight; pendant: THREE.PointLight };
  shell: { wallMat: THREE.MeshStandardMaterial; floorMat: THREE.MeshStandardMaterial; trimMat: THREE.MeshStandardMaterial };
  visible: boolean;
  running: boolean;
  /** true while the front door covers the page: load and warm up, but draw nothing */
  hold: boolean;
  tick: (now: number) => void;
  screens: THREE.MeshBasicMaterial[];
  screenTextures: THREE.Texture[];
  screenIndex: number;
  tees: THREE.Object3D[];
  cross: THREE.MeshStandardMaterial | null;
  lamp: THREE.Object3D | null;
  mixers: THREE.AnimationMixer[];
}

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/* ------------------------------------------------------------------ */
/* Procedural textures                                                  */
/* ------------------------------------------------------------------ */

function canvasTex(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, repeat?: [number, number]) {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  draw(cv.getContext('2d')!);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  }
  return t;
}

// Adire-inspired indigo wall: tie-dye circles and stitched lines.
function adireTexture() {
  return canvasTex(
    256,
    256,
    (c) => {
      c.fillStyle = '#26357a';
      c.fillRect(0, 0, 256, 256);
      c.strokeStyle = 'rgba(190, 205, 255, 0.10)';
      c.lineWidth = 3;
      for (const [x, y] of [[64, 64], [192, 192]]) {
        for (let r = 10; r < 56; r += 11) {
          c.beginPath();
          c.arc(x, y, r, 0, Math.PI * 2);
          c.stroke();
        }
      }
      c.fillStyle = 'rgba(190, 205, 255, 0.10)';
      for (let i = 0; i < 8; i++) {
        c.fillRect(150 + (i % 4) * 22, 40 + Math.floor(i / 4) * 30, 12, 4);
        c.fillRect(28 + (i % 4) * 22, 170 + Math.floor(i / 4) * 30, 12, 4);
      }
    },
    [3, 1.4],
  );
}

function woodTexture() {
  return canvasTex(
    512,
    512,
    (c) => {
      const tones = ['#7a4b2e', '#83532f', '#6f4329', '#8a5a35'];
      for (let i = 0; i < 8; i++) {
        c.fillStyle = tones[i % tones.length];
        c.fillRect(0, i * 64, 512, 64);
        c.fillStyle = 'rgba(0,0,0,0.18)';
        c.fillRect(0, i * 64, 512, 2);
        c.fillRect(((i * 197) % 512), i * 64, 2, 64);
      }
    },
    [2, 2],
  );
}

function rugTexture() {
  return canvasTex(512, 512, (c) => {
    c.fillStyle = '#e7d7b8';
    c.fillRect(0, 0, 512, 512);
    const rings = ['#1f2b63', '#e7d7b8', '#c45a3a', '#e7d7b8', '#1f2b63', '#e7d7b8', '#f2a541'];
    rings.forEach((col, i) => {
      c.beginPath();
      c.arc(256, 256, 250 - i * 34, 0, Math.PI * 2);
      c.fillStyle = col;
      c.fill();
    });
  });
}

function letterTexture(letter: string, bg: string, fg: string) {
  return canvasTex(128, 128, (c) => {
    c.fillStyle = bg;
    c.fillRect(0, 0, 128, 128);
    c.fillStyle = fg;
    c.font = '800 84px "Bricolage Grotesque Variable", system-ui, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(letter, 64, 70);
  });
}

function ballTexture() {
  return canvasTex(256, 128, (c) => {
    c.fillStyle = '#e46f1e';
    c.fillRect(0, 0, 256, 128);
    c.strokeStyle = '#2a1a10';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(0, 64);
    c.lineTo(256, 64);
    c.moveTo(64, 0);
    c.lineTo(64, 128);
    c.moveTo(192, 0);
    c.lineTo(192, 128);
    c.stroke();
    c.beginPath();
    c.ellipse(128, 64, 40, 64, 0, 0, Math.PI * 2);
    c.stroke();
  });
}

/* ------------------------------------------------------------------ */
/* Scene construction                                                   */
/* ------------------------------------------------------------------ */

const mat = (color: string, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0.02, ...extra });

function box(w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  mesh.position.set(x, y, z);
  return mesh;
}
function cyl(rt: number, rb: number, h: number, m: THREE.Material, x = 0, y = 0, z = 0, seg = 20) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m);
  mesh.position.set(x, y, z);
  return mesh;
}

function buildRoomShell(scene: THREE.Scene) {
  // returned so the lighting themes can retint them
  const wallMat = new THREE.MeshStandardMaterial({ map: adireTexture(), roughness: 0.95 });
  const trimMat = mat('#16205a');
  const floorMat = new THREE.MeshStandardMaterial({ map: woodTexture(), roughness: 0.7 });

  const floor = box(10.4, 0.35, 10.4, floorMat, -0.2, -0.175, -0.2);
  floor.receiveShadow = true;
  scene.add(floor);
  const back = box(10.4, 4.4, 0.25, wallMat, -0.2, 2.2, -5.275);
  const left = box(0.25, 4.4, 10.15, wallMat, -5.275, 2.2, -0.075);
  back.receiveShadow = left.receiveShadow = true;
  scene.add(back, left);
  // skirting
  scene.add(box(10.15, 0.18, 0.06, trimMat, -0.075, 0.09, -5.13), box(0.06, 0.18, 10.0, trimMat, -5.13, 0.09, 0));
  return { wallMat, floorMat, trimMat };
}


/* ------------------------------------------------------------------ */
/* Stand-ins: simple shapes that show until (or unless) a model loads  */
/* ------------------------------------------------------------------ */

function part(name: string, poke?: Poke, ...children: THREE.Object3D[]) {
  const g = new THREE.Group();
  g.name = name;
  g.userData.part = name;
  if (poke) g.userData.poke = poke;
  if (children.length) g.add(...children);
  return g;
}

/** A part whose children are written in room coordinates (no poke: it would turn around the room's origin). */
function worldPart(name: string, ...children: THREE.Object3D[]) {
  return part(name, undefined, ...children);
}

/** Bounding box of the visible meshes only. */
function visibleBox(obj: THREE.Object3D) {
  obj.updateMatrixWorld(true);
  const box = new THREE.Box3();
  const tmp = new THREE.Box3();
  obj.traverseVisible((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const mats = Array.isArray(m.material) ? m.material : [m.material];
    if (mats.every((x) => !x.visible)) return;
    const sk = o as THREE.SkinnedMesh;
    if (sk.isSkinnedMesh) {
      // a skinned mesh's real size comes from its posed bones, not its resting geometry
      sk.skeleton.update();
      sk.computeBoundingBox();
      tmp.copy(sk.boundingBox!).applyMatrix4(m.matrixWorld);
    } else {
      if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
      tmp.copy(m.geometry.boundingBox!).applyMatrix4(m.matrixWorld);
    }
    box.union(tmp);
  });
  return box;
}

const screenMaterial = (tex: THREE.Texture | null) =>
  new THREE.MeshBasicMaterial({ map: tex, color: '#ffffff', toneMapped: false, side: THREE.DoubleSide });

function buildSoftware(s: Studio) {
  const g = new THREE.Group();
  const wood = mat('#c98f5a', { roughness: 0.55 });
  const dark = mat('#1b1f2e', { roughness: 0.5 });
  const desk = part('desk', 'wobble', box(2.3, 0.08, 1.0, wood, 0, 1.06, 0));
  for (const [x, z] of [[-1.08, -0.42], [1.08, -0.42], [-1.08, 0.42], [1.08, 0.42]]) desk.add(box(0.07, 1.02, 0.07, dark, x, 0.51, z));
  desk.position.set(1.5, 0, -4.45);
  g.add(desk);

  const mon = part('monitor', 'screen');
  mon.add(box(1.5, 0.66, 0.05, dark, 0, 0.62, 0));
  const sm = screenMaterial(s.screenTextures[0] ?? null);
  s.screens.push(sm);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 0.6), sm);
  screen.position.set(0, 0.62, 0.03);
  mon.add(screen, box(0.06, 0.3, 0.06, dark, 0, 0.15, -0.04), box(0.45, 0.03, 0.25, dark, 0, 0.015, 0));
  mon.position.set(1.5, 1.1, -4.75);
  g.add(mon);

  const chairMat = mat('#2a3478');
  const chair = part('chair', 'spin');
  chair.add(box(0.7, 0.1, 0.65, chairMat, 0, 0.62, 0), box(0.7, 0.85, 0.1, chairMat, 0, 1.1, 0.3));
  chair.add(cyl(0.05, 0.05, 0.55, dark, 0, 0.3, 0), cyl(0.33, 0.33, 0.05, dark, 0, 0.03, 0));
  chair.position.set(1.45, 0, -3.3);
  g.add(chair);

  // keyboard and mug: always ours, placed on whatever desk is showing
  const items = part('desk-items');
  const kb = part('keyboard', 'hop', box(0.9, 0.035, 0.3, mat('#2c3142'), 0, 0.0175, 0));
  const mug = part('mug', 'hop', cyl(0.07, 0.06, 0.16, mat('#f2a541', { roughness: 0.4 }), 0, 0.08, 0));
  kb.position.set(1.45, 0, -4.15);
  mug.position.set(2.35, 0, -4.2);
  items.add(kb, mug);
  g.add(items);
  return g;
}

function buildDesign(s: Studio, loader: THREE.TextureLoader) {
  const g = new THREE.Group();
  const metal = mat('#d8dbe6', { metalness: 0.6, roughness: 0.3 });
  const rack = part('rack', 'wobble');
  rack.add(cyl(0.035, 0.035, 2.25, metal, -1.35, 1.125, 0), cyl(0.035, 0.035, 2.25, metal, 1.35, 1.125, 0));
  const bar = cyl(0.03, 0.03, 2.75, metal, 0, 2.25, 0);
  bar.rotation.z = Math.PI / 2;
  rack.add(bar, box(0.45, 0.05, 0.45, mat('#1b1f2e'), -1.35, 0.025, 0), box(0.45, 0.05, 0.45, mat('#1b1f2e'), 1.35, 0.025, 0));
  rack.position.set(3.2, 0, 1.45);
  g.add(rack);

  // Michael's own pieces, hung on whichever rack is showing (see layoutDependents)
  const files = ['mgy-mask-tee-front', 'attack-panic-tee-front', 'mgy-vinyl-tee', 'final-act-tee-back', 'mgy-wordmark-tee'];
  files.forEach((f, i) => {
    const tex = loader.load(`/tex/${f}.webp`);
    tex.colorSpace = THREE.SRGBColorSpace;
    const card = part(`tee-${i}`, 'spin');
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.625), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, side: THREE.DoubleSide }));
    plane.position.y = -0.38;
    plane.castShadow = true;
    const hook = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.008, 6, 16, Math.PI * 1.3), metal);
    hook.rotation.z = Math.PI * 0.85;
    hook.position.y = 0.0;
    card.add(plane, hook);
    card.userData.phase = i * 1.3;
    s.tees.push(card);
    g.add(card);
  });
  return g;
}

function bottleMeshes(count: number) {
  const amber = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.055, 0.055, 0.2, 14), new THREE.MeshStandardMaterial({ color: '#b8651b', roughness: 0.25, metalness: 0.1 }), count);
  const caps = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.035, 0.035, 0.045, 12), mat('#ffffff', { roughness: 0.4 }), count);
  const jars = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.07, 0.07, 0.15, 16), mat('#ffffff', { roughness: 0.45 }), count);
  const boxes = new THREE.InstancedMesh(new THREE.BoxGeometry(0.1, 0.17, 0.14), new THREE.MeshStandardMaterial({ roughness: 0.6 }), count);
  for (const m of [amber, caps, jars, boxes]) {
    m.count = 0;
    m.castShadow = true;
  }
  return { amber, caps, jars, boxes };
}

/** Put a row of medicines at each shelf surface point. */
function fillShelves(points: THREE.Vector3[], target: THREE.Object3D) {
  const b = bottleMeshes(points.length);
  const m = new THREE.Matrix4();
  const col = new THREE.Color();
  const boxColors = ['#ffffff', '#34c88a', '#7b96ff', '#f2a541', '#ff6f91', '#ffffff'];
  points.forEach((p, i) => {
    const kind = (Math.sin(i * 91.7) + 1) / 2;
    if (kind > 0.6) {
      m.makeTranslation(p.x, p.y + 0.1, p.z);
      b.amber.setMatrixAt(b.amber.count++, m);
      m.makeTranslation(p.x, p.y + 0.222, p.z);
      b.caps.setMatrixAt(b.caps.count++, m);
    } else if (kind > 0.3) {
      m.makeTranslation(p.x, p.y + 0.075, p.z);
      b.jars.setMatrixAt(b.jars.count++, m);
    } else {
      m.makeTranslation(p.x, p.y + 0.085, p.z);
      const n = b.boxes.count++;
      b.boxes.setMatrixAt(n, m);
      b.boxes.setColorAt(n, col.set(boxColors[i % boxColors.length]));
    }
  });
  const g = new THREE.Group();
  g.name = 'medicines';
  g.add(b.amber, b.caps, b.jars, b.boxes);
  target.add(g);
  return g;
}

function buildPharmacy(): { g: THREE.Group; cross: THREE.MeshStandardMaterial } {
  const g = new THREE.Group();
  const white = mat('#f1f2f6', { roughness: 0.5 });
  const shelfMat = mat('#e8e9f0', { roughness: 0.6 });
  // stand-in shelf with its own medicines
  const shelf = worldPart('pharmacy-shelf');
  shelf.add(box(0.75, 1.0, 2.2, white, -4.75, 0.5, -1.35), box(0.8, 0.05, 2.25, mat('#cfd3df'), -4.73, 1.02, -1.35));
  for (const y of [1.6, 2.15]) shelf.add(box(0.42, 0.05, 2.0, shelfMat, -4.93, y, -1.35));
  shelf.add(box(0.05, 1.0, 2.05, shelfMat, -5.12, 1.9, -1.35));
  const pts: THREE.Vector3[] = [];
  for (const y of [1.625, 2.175]) for (let z = -2.85; z < -0.95; z += 0.2) pts.push(new THREE.Vector3(-4.9, y, z));
  fillShelves(pts, shelf);
  g.add(shelf);

  // a big capsule, always ours
  const capsule = part('capsule', 'spin');
  const half1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.16, 6, 16), mat('#34c88a', { roughness: 0.35 }));
  const half2 = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.16, 6, 16), mat('#ffffff', { roughness: 0.35 }));
  half1.position.x = 0.09;
  half2.position.x = -0.09;
  half1.rotation.z = half2.rotation.z = Math.PI / 2;
  capsule.add(half1, half2);
  capsule.rotation.y = 0.5;
  capsule.position.set(-4.45, 1.05, -2.0);
  g.add(capsule);

  // glowing green pharmacy cross on the wall
  const cross = new THREE.MeshStandardMaterial({ color: '#34c88a', emissive: '#22c77d', emissiveIntensity: 1.4, roughness: 0.4 });
  const sign = part('cross', 'spin', box(0.08, 0.6, 0.2, cross), box(0.08, 0.2, 0.6, cross));
  sign.position.set(-5.08, 3.0, -1.35);
  g.add(sign);
  return { g, cross };
}

function buildWriting() {
  const g = new THREE.Group();
  const frame = mat('#5b3a26', { roughness: 0.6 });
  const shelf = worldPart('bookshelf');
  shelf.add(box(0.5, 2.8, 0.08, frame, -4.85, 1.4, 0.95), box(0.5, 2.8, 0.08, frame, -4.85, 1.4, 3.15));
  for (const y of [0.05, 0.75, 1.45, 2.15, 2.8]) shelf.add(box(0.5, 0.06, 2.3, frame, -4.85, y, 2.05));
  const palette = ['#c7a6ff', '#f2a541', '#e7d7b8', '#ff6f91', '#34c88a', '#7b96ff', '#f1f2f6', '#2a3478'];
  const count = 60;
  const inst = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: 0.8 }), count);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const col = new THREE.Color();
  let n = 0;
  for (const y of [0.08, 0.78, 1.48, 2.18]) {
    let z = 1.0;
    while (z < 3.05 && n < count) {
      const w = 0.07 + ((n * 37) % 5) * 0.012;
      const h = 0.42 + ((n * 53) % 7) * 0.035;
      q.setFromEuler(new THREE.Euler(n % 11 === 4 ? 0.25 : 0, 0, 0));
      m.compose(new THREE.Vector3(-4.84, y + h / 2, z + w / 2), q, new THREE.Vector3(0.34, h, w));
      inst.setMatrixAt(n, m);
      inst.setColorAt(n, col.set(palette[(n * 7) % palette.length]));
      z += w + 0.012 + (n % 9 === 0 ? 0.18 : 0);
      n++;
    }
  }
  inst.count = n;
  shelf.add(inst);
  g.add(shelf);

  // a small side table for the typewriter, always ours
  const wood = mat('#8a5a3b', { roughness: 0.6 });
  const table = part('side-table', 'wobble', box(0.8, 0.06, 0.7, wood, 0, 0.75, 0));
  for (const [x, z] of [[-0.34, -0.29], [0.34, -0.29], [-0.34, 0.29], [0.34, 0.29]]) table.add(box(0.05, 0.72, 0.05, wood, x, 0.36, z));
  table.position.set(-3.95, 0, 0.75);
  g.add(table);

  const tw = part('typewriter', 'hop', box(0.55, 0.2, 0.45, mat('#1b1f2e', { roughness: 0.4 }), 0, 0.1, 0));
  tw.position.set(-3.95, 0.78, 0.75);
  g.add(tw);
  return g;
}

function buildBeyond() {
  const g = new THREE.Group();
  const tree = part('tree', 'wobble');
  tree.add(cyl(0.32, 0.24, 0.55, mat('#c8643b', { roughness: 0.85 }), 0, 0.275, 0), cyl(0.06, 0.09, 1.3, mat('#6b4a32'), 0, 1.15, 0));
  const leaf = new THREE.MeshStandardMaterial({ color: '#7fb04a', roughness: 0.8, flatShading: true });
  const leaf2 = new THREE.MeshStandardMaterial({ color: '#a5d86a', roughness: 0.8, flatShading: true });
  for (const [x, y, z, r, mm] of [
    [0, 2.05, 0, 0.55, leaf],
    [0.38, 1.8, 0.15, 0.38, leaf2],
    [-0.35, 1.75, 0.2, 0.36, leaf2],
    [0.05, 2.5, 0.05, 0.36, leaf2],
  ] as const) {
    const sph = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), mm);
    sph.position.set(x, y, z);
    tree.add(sph);
  }
  tree.position.set(-4.5, 0, -4.5);
  g.add(tree);

  // STACKD blocks: each one hops when tapped
  const letters = ['S', 'T', 'A', 'C', 'K', 'D'];
  const bgs = ['#f2a541', '#f1f2f6', '#a5d86a', '#f1f2f6', '#7b96ff', '#ff6f91'];
  letters.forEach((L, i) => {
    const plain = mat(bgs[i], { roughness: 0.6 });
    const face = new THREE.MeshStandardMaterial({ map: letterTexture(L, bgs[i], '#141a33'), roughness: 0.6 });
    const cube = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.4), [plain, plain, plain, plain, face, plain]);
    cube.position.y = 0.2;
    const p = part(`block-${L}`, 'hop', cube);
    p.position.set(-3.25 + i * 0.44, 0, -3.85 + Math.sin(i * 2.1) * 0.06);
    p.rotation.y = Math.sin(i * 1.7) * 0.12;
    g.add(p);
  });
  return g;
}

function buildHobbies() {
  const g = new THREE.Group();
  const rug = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.05, 0.03, 64), new THREE.MeshStandardMaterial({ map: rugTexture(), roughness: 1 }));
  rug.position.set(0.3, 0.015, 2.6);
  rug.receiveShadow = true;
  g.add(rug);

  const tableMat = mat('#c98f5a', { roughness: 0.5 });
  const table = part('table', 'wobble', box(1.25, 0.08, 1.25, tableMat, 0, 0.4, 0));
  for (const [dx, dz] of [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]]) table.add(box(0.07, 0.38, 0.07, tableMat, dx, 0.19, dz));
  table.position.set(0.3, 0, 2.6);
  g.add(table);

  const sq = 0.09;
  const board = new THREE.InstancedMesh(new THREE.BoxGeometry(sq, 0.02, sq), new THREE.MeshStandardMaterial({ roughness: 0.5 }), 64);
  const m = new THREE.Matrix4();
  const c = new THREE.Color();
  for (let r = 0; r < 8; r++)
    for (let f = 0; f < 8; f++) {
      m.makeTranslation(-3.5 * sq + f * sq, 0.01, -3.5 * sq + r * sq);
      board.setMatrixAt(r * 8 + f, m);
      board.setColorAt(r * 8 + f, c.set((r + f) % 2 ? '#2a3478' : '#efe6d2'));
    }
  const chess = part('chess', 'hop', board);
  chess.position.set(0.3, 0.44, 2.6);
  g.add(chess);

  const ball = part('ball', 'bounce', new THREE.Mesh(new THREE.SphereGeometry(0.19, 32, 16), new THREE.MeshStandardMaterial({ map: ballTexture(), roughness: 0.7 })));
  ball.children[0].position.y = 0.19;
  ball.position.set(1.9, 0, 3.65);
  g.add(ball);

  const padMat = mat('#1b1f2e', { roughness: 0.45 });
  const pad = part('controller', 'hop', box(0.3, 0.06, 0.16, padMat, 0, 0.03, 0), cyl(0.06, 0.06, 0.06, padMat, -0.15, 0.03, 0.04), cyl(0.06, 0.06, 0.06, padMat, 0.15, 0.03, 0.04));
  pad.position.set(-0.75, 0, 3.55);
  pad.rotation.y = 0.6;
  g.add(pad);

  const bag = new THREE.Mesh(new THREE.SphereGeometry(0.6, 24, 16), mat('#2a3478', { roughness: 0.95 }));
  bag.scale.set(1.1, 0.55, 1.1);
  bag.position.y = 0.32;
  const beanbag = part('beanbag', 'hop', bag);
  beanbag.position.set(-1.15, 0, 1.65);
  g.add(beanbag);
  return g;
}

function buildLamp() {
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 12), new THREE.MeshBasicMaterial({ color: '#ffd59a', toneMapped: false }));
  bulb.position.y = 1.2;
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.3, 24, 1, true), mat('#f2a541', { side: THREE.DoubleSide, roughness: 0.5 }));
  shade.position.y = 1.37;
  const lamp = part('lamp', undefined, bulb, shade);
  lamp.position.set(0, 2.55, 0);
  return lamp;
}

/* ------------------------------------------------------------------ */
/* Models                                                               */
/* ------------------------------------------------------------------ */

function prepareModel(slot: ModelSlot, model: THREE.Object3D, lowPower: boolean) {
  model.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    m.castShadow = !lowPower;
    m.receiveShadow = !lowPower;
    const mats = Array.isArray(m.material) ? m.material : [m.material];
    for (const raw of mats) {
      const mm = raw as THREE.MeshPhysicalMaterial;
      if (slot.hide?.includes(mm.name)) mm.visible = false;
      // see-through glass is expensive to draw; fake it with plain transparency
      if (mm.transmission && mm.transmission > 0) {
        mm.transmission = 0;
        mm.transparent = true;
        mm.opacity = 0.28;
        mm.depthWrite = false;
      }
    }
  });
  const wrap = part(slot.part, slot.poke);
  wrap.userData.model = true;
  wrap.add(model);
  model.rotation.y = slot.rotY;
  let b = visibleBox(model);
  const size = b.getSize(new THREE.Vector3());
  model.scale.setScalar(slot.size / (size[slot.fit] || 1));
  b = visibleBox(model);
  const c = b.getCenter(new THREE.Vector3());
  model.position.set(-c.x, -b.min.y, -c.z);
  return wrap;
}

function topOf(s: Studio, name: string) {
  const p = s.parts.get(name);
  return p ? visibleBox(p).max.y : 0;
}

/** Swap a stand-in for the real thing. */
function setPart(s: Studio, room: RoomId, obj: THREE.Object3D) {
  const old = s.parts.get(obj.userData.part);
  old?.parent?.remove(old);
  obj.traverse((o) => (o.userData.room = room));
  s.groups.get(room)!.add(obj);
  s.parts.set(obj.userData.part, obj);
}

/** A curved screen that hugs the model monitor's black panel. */
function fitScreen(s: Studio, monitor: THREE.Object3D) {
  const b = visibleBox(monitor);
  const w = (b.max.x - b.min.x) * 0.92;
  const h = w * 0.4;
  const yMid = b.max.y - (b.max.x - b.min.x) * 0.03 - h / 2;
  const geo = new THREE.PlaneGeometry(w, h, 24, 6);
  const ray = new THREE.Raycaster();
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const cx = (b.min.x + b.max.x) / 2;
  // follow the panel's curve and tilt: one ray per vertex
  for (let i = 0; i < pos.count; i++) {
    ray.set(new THREE.Vector3(cx + pos.getX(i), yMid + pos.getY(i), b.max.z + 1), new THREE.Vector3(0, 0, -1));
    const hit = ray.intersectObject(monitor, true)[0];
    pos.setZ(i, (hit ? hit.point.z + 0.012 : b.max.z) - monitor.position.z);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  const sm = screenMaterial(s.screenTextures[s.screenIndex % s.screenTextures.length] ?? null);
  s.screens.length = 0;
  s.screens.push(sm);
  const screen = new THREE.Mesh(geo, sm);
  screen.position.set(cx - monitor.position.x, yMid - monitor.position.y, 0);
  monitor.add(screen);
}

/**
 * Medicines on every shelf of the model shelf. Where they stand was found once, by
 * dropping rays onto the model, and saved in src/data/shelf-points.json, because
 * doing it on every visit held the page up for a moment. If you ever swap the shelf
 * model, empty that file to `[]` and the page works the positions out again.
 */
function stockShelf(shelf: THREE.Object3D) {
  if (shelfPoints.length) {
    fillShelves(shelfPoints.map(([x, y, z]) => new THREE.Vector3(x, y, z)), shelf);
    return;
  }
  const b = visibleBox(shelf);
  const ray = new THREE.Raycaster();
  const pts: THREE.Vector3[] = [];
  const n = new THREE.Vector3();
  const xs = [b.min.x + (b.max.x - b.min.x) * 0.68, b.min.x + (b.max.x - b.min.x) * 0.86];
  for (const x of xs) {
    for (let z = b.min.z + 0.22; z < b.max.z - 0.2; z += 0.19) {
      ray.set(new THREE.Vector3(x, b.max.y + 1, z), new THREE.Vector3(0, -1, 0));
      let last = Infinity;
      for (const hit of ray.intersectObject(shelf, true)) {
        if (!hit.face) continue;
        n.copy(hit.face.normal).transformDirection(hit.object.matrixWorld);
        if (n.y < 0.7) continue;
        // keep surfaces with room above them for a bottle
        if (last - hit.point.y > 0.3 && hit.point.y < b.max.y - 0.1) pts.push(hit.point.clone());
        last = hit.point.y;
      }
    }
  }
  const local = pts.map((p) => shelf.worldToLocal(p.clone()));
  fillShelves(local, shelf);
}

/** Things that sit on, or hang from, whichever version of a part is showing. */
function layoutDependents(s: Studio) {
  const deskTop = topOf(s, 'desk');
  const items = s.parts.get('desk-items');
  if (items) for (const c of items.children) c.position.y = deskTop;

  const rack = s.parts.get('rack');
  if (rack) {
    const b = visibleBox(rack);
    const x0 = b.min.x + 0.38;
    const x1 = b.max.x - 0.38;
    const zc = (b.min.z + b.max.z) / 2;
    s.tees.forEach((t, i) => {
      t.position.set(x0 + ((x1 - x0) * i) / Math.max(1, s.tees.length - 1), b.max.y - 0.07, zc + (i % 2 ? 0.04 : -0.04));
      t.userData.baseY = t.position.y;
    });
  }
  const shelfTop = topOf(s, 'pharmacy-shelf');
  const capsule = s.parts.get('capsule');
  if (capsule && !s.parts.get('pharmacy-shelf')?.userData.model) capsule.position.y = 1.05;
  else if (capsule) capsule.position.y = shelfTop + 0.1;
}

/** Tell the front door how far along the studio is (0 to 1). */
function tell(f: number) {
  const w = window as unknown as { __studioProgress?: number };
  w.__studioProgress = Math.max(w.__studioProgress ?? 0, f);
  document.dispatchEvent(new CustomEvent('studio-progress', { detail: f }));
}

async function loadModels(s: Studio, lowPower: boolean) {
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  // the preview host keeps models in its own storage and lists their addresses in the page
  let urls: Record<string, string> = {};
  try {
    urls = JSON.parse(document.getElementById('model-urls')?.textContent || '{}');
  } catch {}
  let done = 0;
  const tick = () => tell(0.04 + 0.8 * (++done / MODELS.length));
  const results = await Promise.allSettled(
    MODELS.map((m) =>
      loader.loadAsync(urls[m.file] ?? `/models/${m.file}.glb`).then(
        (r) => (tick(), r),
        (e) => {
          tick();
          throw e;
        },
      ),
    ),
  );
  // parents first, so `on` can read the height of what's underneath
  const order = [...MODELS.keys()].sort((a, b) => (MODELS[a].on ? 1 : 0) - (MODELS[b].on ? 1 : 0));
  for (const i of order) {
    const slot = MODELS[i];
    const r = results[i];
    if (r.status !== 'fulfilled') continue;
    if (slot.anim && r.value.animations.length) {
      // skinned meshes move away from their resting box, so don't cull them
      r.value.scene.traverse((o) => ((o as THREE.Mesh).isMesh ? ((o as THREE.Mesh).frustumCulled = false) : undefined));
      const mixer = new THREE.AnimationMixer(r.value.scene);
      mixer.clipAction(r.value.animations[0]).play();
      mixer.update(0); // pose it first, so it is measured the way it will be seen
      s.mixers.push(mixer);
    }
    const obj = prepareModel(slot, r.value.scene, lowPower);
    obj.position.set(slot.at[0], slot.on ? topOf(s, slot.on) : slot.at[1], slot.at[2]);
    setPart(s, slot.room, obj);
    if (slot.part === 'monitor') fitScreen(s, obj);
    if (slot.part === 'pharmacy-shelf') stockShelf(obj);
    if (slot.part === 'lamp') s.lamp = obj;
  }
  // the lamp isn't in any room; keep it out of the room groups
  const lamp = s.parts.get('lamp');
  if (lamp && lamp.parent !== s.scene) {
    lamp.parent?.remove(lamp);
    lamp.traverse((o) => delete o.userData.room);
    s.scene.add(lamp);
  }
  layoutDependents(s);
  tell(0.92);
}

/** Tap an object in the room you're in and it reacts. */
function poke(s: Studio, obj: THREE.Object3D | null) {
  while (obj && !obj.userData.poke) obj = obj.parent;
  if (!obj) return false;
  const type = obj.userData.poke as Poke;
  if (type === 'screen') {
    s.screenIndex = (s.screenIndex + 1) % s.screenTextures.length;
    s.screens.forEach((m) => {
      m.map = s.screenTextures[s.screenIndex];
      m.needsUpdate = true;
    });
  }
  if (reduceMotion()) return true;
  const prev = s.anims.get(obj);
  const base = prev?.base ?? { y: obj.position.y, ry: obj.rotation.y, rz: obj.rotation.z, rx: obj.rotation.x };
  const riders = prev?.riders ?? ridersOf(s, obj);
  s.anims.set(obj, { type: type === 'screen' ? 'wobble' : type, start: performance.now(), base, riders });
  return true;
}

/** Everything sitting on a part (and on those things in turn), measured against it as it rests. */
function ridersOf(s: Studio, obj: THREE.Object3D) {
  const names: string[] = [];
  const collect = (name: string) => {
    for (const m of MODELS) if (m.on === name) (names.push(m.part), collect(m.part));
  };
  collect(obj.userData.part);
  const found = names.map((n) => s.parts.get(n)).filter((o): o is THREE.Object3D => !!o);
  if (obj.userData.part === 'rack') found.push(...s.tees);
  obj.updateMatrix();
  const inverse = obj.matrix.clone().invert();
  return found
    .filter((o) => o.parent === obj.parent && !s.anims.has(o))
    .map((o) => {
      o.updateMatrix();
      return { o, rel: inverse.clone().multiply(o.matrix) };
    });
}
const rideMatrix = new THREE.Matrix4();

const ANIM_MS: Record<Poke, number> = { hop: 650, spin: 900, bounce: 1300, wobble: 750, screen: 750, roll: 900 };
function runAnims(s: Studio, now: number) {
  for (const [o, a] of s.anims) {
    const k = Math.min((now - a.start) / ANIM_MS[a.type], 1);
    const { y, ry, rz } = a.base;
    if (a.type === 'hop') {
      o.position.y = y + Math.sin(Math.PI * k) * 0.28;
      o.rotation.y = ry + (1 - (1 - k) ** 3) * Math.PI * 2;
    } else if (a.type === 'spin') {
      o.rotation.y = ry + EASE_IN_OUT(k) * Math.PI * 2;
    } else if (a.type === 'bounce') {
      o.position.y = y + Math.abs(Math.sin(k * Math.PI * 3)) * (1 - k) * 0.7;
    } else {
      o.rotation.z = rz + Math.sin(k * Math.PI * 4) * (1 - k) * 0.06;
    }
    if (k >= 1) {
      o.position.y = y;
      o.rotation.y = ry;
      o.rotation.z = rz;
    }
    o.updateMatrix();
    for (const r of a.riders) {
      rideMatrix.multiplyMatrices(o.matrix, r.rel).decompose(r.o.position, r.o.quaternion, r.o.scale);
    }
    if (k >= 1) s.anims.delete(o);
  }
}

function haloMesh(color: string, x: number, z: number, r: number) {
  const tex = canvasTex(128, 128, (c) => {
    const grd = c.createRadialGradient(64, 64, 10, 64, 64, 64);
    grd.addColorStop(0, 'rgba(255,255,255,0.9)');
    grd.addColorStop(0.55, 'rgba(255,255,255,0.35)');
    grd.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = grd;
    c.fillRect(0, 0, 128, 128);
  });
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(r * 2, r * 2),
    new THREE.MeshBasicMaterial({ map: tex, color, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }),
  );
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, 0.04, z);
  m.userData.opacity = 0;
  return m;
}

/* ------------------------------------------------------------------ */
/* Camera                                                               */
/* ------------------------------------------------------------------ */

function poseFor(room: RoomId | null, aspect: number): Pose {
  const portrait = aspect < 1;
  if (!room) {
    // Wide windows: the room sits to the right of a clear column for the name.
    // Narrow or squarish windows: the room goes above the text instead.
    const stacked = aspect < 1.3;
    const k = portrait ? 1.3 + (1 - aspect) * 2.6 : stacked ? 1.55 : 1.18;
    const off = stacked ? new THREE.Vector2(0, portrait ? 0.07 : 0.2) : new THREE.Vector2(aspect > 1.9 ? -0.2 : -0.15, 0.03);
    return { pos: HOME.at.clone().add(HOME.from.clone().multiplyScalar(HOME.dist * k)), target: HOME.at.clone(), off };
  }
  const a = ANCHORS[room];
  const target = new THREE.Vector3(...a.at);
  const dir = new THREE.Vector3(...a.from).normalize();
  const k = portrait ? 1.75 + (1 - aspect) * 2.1 : aspect < 1.3 ? 2.0 : 1.9;
  // the content sheet starts ~78% down, so centre the room in the part above it
  return { pos: target.clone().add(dir.multiplyScalar(a.dist * k)), target, off: new THREE.Vector2(0, portrait ? 0.13 : 0.1) };
}

function setCamera(s: Studio, p: Pose) {
  s.pose = { pos: p.pos.clone(), target: p.target.clone(), off: p.off.clone() };
}

function flyTo(s: Studio, room: RoomId | null) {
  const to = poseFor(room, s.camera.aspect);
  s.orbitTarget.set(0, 0);
  if (reduceMotion() || !s.running) {
    s.tween = null;
    s.orbit.set(0, 0);
    setCamera(s, to);
    return;
  }
  s.tween = { from: { pos: s.pose.pos.clone(), target: s.pose.target.clone(), off: s.pose.off.clone() }, to, start: performance.now(), dur: 1150 };
}

/* ------------------------------------------------------------------ */
/* Boot                                                                 */
/* ------------------------------------------------------------------ */

function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch {
    return false;
  }
}

function currentRoom(): RoomId | null {
  const r = document.documentElement.dataset.room as RoomId | undefined;
  return r && ROOM_IDS.includes(r) ? r : null;
}

function boot(): Studio | null {
  const stage = document.getElementById('stage');
  if (!stage) return null;
  if (!webglAvailable()) {
    document.documentElement.classList.add('no-webgl');
    return null;
  }

  const coarse = !finePointer();
  const lowPower = coarse || (navigator.hardwareConcurrency ?? 8) <= 4;
  const renderer = new THREE.WebGLRenderer({ antialias: !lowPower, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, lowPower ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = !lowPower;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.className = 'stage-canvas';
  renderer.domElement.setAttribute('aria-hidden', 'true');
  stage.querySelector('.stage-gl')!.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#121a3d');
  scene.fog = new THREE.Fog("#121a3d", 70, 130);
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);

  const hemi = new THREE.HemisphereLight('#c9d2ff', '#3a2a20', 1.2);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight('#ffe2b8', 2.4);
  sun.position.set(7, 11, 6);
  sun.castShadow = !lowPower;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 });
  sun.shadow.bias = -0.0008;
  scene.add(sun);
  const pendant = new THREE.PointLight('#ffb86b', 9, 9, 1.6);
  pendant.position.set(0, 3.2, 0);
  scene.add(pendant);

  const shell = buildRoomShell(scene);

  const loader = new THREE.TextureLoader();
  const screenTextures = ['sneaks', 'tia', 'scents', 'mgy', 'raing', 'lowkey', 'bukky'].map((n) => {
    const t = loader.load(`/tex/site-${n}.webp`);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  });

  const s = {
    renderer,
    scene,
    camera,
    stage,
    pins: new Map(),
    pickables: [],
    halos: new Map(),
    groups: new Map(),
    parts: new Map(),
    room: currentRoom(),
    hovered: null,
    focus: null,
    pose: { pos: new THREE.Vector3(), target: new THREE.Vector3(), off: new THREE.Vector2() },
    tween: null,
    pointer: new THREE.Vector2(-9, -9),
    parallax: new THREE.Vector2(),
    parallaxTarget: new THREE.Vector2(),
    orbit: new THREE.Vector2(),
    orbitTarget: new THREE.Vector2(),
    anims: new Map(),
    theme: 'day',
    lights: { hemi, sun, pendant },
    shell,
    visible: true,
    running: false,
    hold: document.documentElement.classList.contains('has-gate'),
    tick: () => {},
    screens: [],
    screenTextures,
    screenIndex: 0,
    tees: [],
    cross: null,
    lamp: null,
    mixers: [],
  } as Studio;

  s.groups.set('software', buildSoftware(s));
  s.groups.set('design', buildDesign(s, loader));
  const ph = buildPharmacy();
  s.cross = ph.cross;
  s.groups.set('pharmacy', ph.g);
  s.groups.set('writing', buildWriting());
  s.groups.set('ventures', buildBeyond());
  s.groups.set('hobbies', buildHobbies());
  const lamp = buildLamp();
  scene.add(lamp);
  s.lamp = lamp;
  s.parts.set('lamp', lamp);

  const haloPos: Record<RoomId, V3> = {
    software: [1.5, -3.9, 2.3],
    design: [3.3, 1.3, 2.0],
    pharmacy: [-4.3, -1.35, 1.7],
    writing: [-4.3, 1.6, 2.0],
    ventures: [-3.4, -4.1, 1.9],
    hobbies: [0.3, 2.6, 2.6],
  };
  for (const id of ROOM_IDS) {
    const g = s.groups.get(id)!;
    g.userData.room = id;
    g.traverse((o) => {
      o.userData.room = id;
      if (o.userData.part) s.parts.set(o.userData.part, o);
      if ((o as THREE.Mesh).isMesh) o.castShadow = !lowPower;
    });
    scene.add(g);
    s.pickables.push(g);
    const [x, z, r] = haloPos[id];
    const h = haloMesh(COLORS[id], x, z, r);
    s.halos.set(id, h);
    scene.add(h);
  }
  layoutDependents(s);

  stage.querySelectorAll<HTMLElement>('[data-pin]').forEach((el) => s.pins.set(el.dataset.pin as RoomId, el));

  const resize = () => {
    const w = stage.clientWidth || window.innerWidth;
    const h = stage.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (!s.tween) setCamera(s, poseFor(s.room, camera.aspect));
  };
  new ResizeObserver(resize).observe(stage);
  resize();

  /* --- picking --- */
  const ray = new THREE.Raycaster();
  const hitAt = (cx: number, cy: number) => {
    const rect = renderer.domElement.getBoundingClientRect();
    s.pointer.set(((cx - rect.left) / rect.width) * 2 - 1, -((cy - rect.top) / rect.height) * 2 + 1);
    ray.setFromCamera(s.pointer, camera);
    const hit = ray.intersectObjects(s.pickables, true)[0] ?? null;
    // pieces added after load (like the monitor's screen) take their room from a parent
    if (hit && !hit.object.userData.room) {
      let o: THREE.Object3D | null = hit.object;
      while (o && !o.userData.room) o = o.parent;
      hit.object.userData.room = o?.userData.room;
    }
    return hit;
  };
  const pickRoom = (cx: number, cy: number) => (hitAt(cx, cy)?.object.userData.room as RoomId) ?? null;

  let pending = false;
  let lastMove: PointerEvent | null = null;
  const el = renderer.domElement;
  el.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    lastMove = e;
    const rect = el.getBoundingClientRect();
    s.parallaxTarget.set(((e.clientX - rect.left) / rect.width) * 2 - 1, ((e.clientY - rect.top) / rect.height) * 2 - 1);
    if (pending || drag) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      if (!lastMove) return;
      const hit = hitAt(lastMove.clientX, lastMove.clientY);
      const id = (hit?.object.userData.room as RoomId) ?? null;
      // in a room, things you can tap get the pointer; elsewhere, whole rooms do
      let tappable = !!id;
      if (s.room && id === s.room) {
        let o: THREE.Object3D | null = hit!.object;
        while (o && !o.userData.poke) o = o.parent;
        tappable = !!o;
      }
      const hov = s.room ? null : id;
      el.style.cursor = tappable ? 'pointer' : s.room ? 'grab' : '';
      if (hov !== s.hovered) {
        s.hovered = hov;
        syncPins(s);
      }
    });
  });
  el.addEventListener('pointerleave', () => {
    s.hovered = null;
    s.parallaxTarget.set(0, 0);
    el.style.cursor = '';
    syncPins(s);
  });

  // Drag to look around; a short tap picks.
  let down: { x: number; y: number; t: number; ox: number; oy: number } | null = null;
  let drag = false;
  el.addEventListener('pointerdown', (e) => {
    down = { x: e.clientX, y: e.clientY, t: performance.now(), ox: s.orbitTarget.x, oy: s.orbitTarget.y };
    drag = false;
  });
  el.addEventListener('pointermove', (e) => {
    if (!down) return;
    const dx = e.clientX - down.x;
    const dy = e.clientY - down.y;
    if (!drag && Math.hypot(dx, dy) > 8) {
      drag = true;
      el.setPointerCapture?.(e.pointerId);
      el.style.cursor = 'grabbing';
    }
    if (!drag) return;
    const w = el.clientWidth || 1;
    const yawMax = s.room ? 0.75 : 0.5;
    s.orbitTarget.x = THREE.MathUtils.clamp(down.ox - (dx / w) * 2.4, -yawMax, yawMax);
    // touch keeps vertical moves for page scrolling (touch-action: pan-y)
    if (e.pointerType === 'mouse') s.orbitTarget.y = THREE.MathUtils.clamp(down.oy + (dy / w) * 1.2, -0.3, 0.35);
  });
  const end = (e: PointerEvent) => {
    if (!down) return;
    const wasDrag = drag;
    const quick = performance.now() - down.t < 500;
    down = null;
    drag = false;
    el.style.cursor = s.room ? 'grab' : '';
    if (wasDrag || !quick || e.type === 'pointercancel') return;
    const hit = hitAt(e.clientX, e.clientY);
    const id = (hit?.object.userData.room as RoomId) ?? null;
    if (!id) return;
    if (id === s.room) poke(s, hit!.object);
    else goToRoom(s, id);
  };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
  void pickRoom;

  /* --- visibility: the stage is fixed behind the page, so stop rendering once
     the content sheet has covered it, or when the tab is hidden --- */
  const onScroll = () => {
    const covered = window.scrollY > (stage.clientHeight || window.innerHeight) * 0.92;
    s.visible = !covered;
    if (s.visible) start(s);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  document.addEventListener('astro:after-swap', onScroll);
  // A phone can quietly throw away the canvas while the tab sits idle. Three
  // rebuilds its GPU state after a restore; make sure a frame is drawn at once.
  const redraw = () => {
    resize();
    renderer.render(scene, camera);
  };
  renderer.domElement.addEventListener('webglcontextlost', (e) => e.preventDefault());
  renderer.domElement.addEventListener('webglcontextrestored', () => {
    redraw();
    start(s);
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return;
    redraw();
    start(s);
  });
  window.addEventListener('pageshow', () => {
    redraw();
    start(s);
  });

  /* --- animation loop --- */
  let lastScreenSwap = 0;
  const timer = new THREE.Timer();
  const tmpPos = new THREE.Vector3();
  const tmpTarget = new THREE.Vector3();
  const offset = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  const zero = new THREE.Vector2();
  const animated = () => !reduceMotion();

  s.tick = (now: number) => {
    if (!s.visible || document.hidden) {
      s.running = false;
      return;
    }
    requestAnimationFrame(s.tick);
    timer.update(now);
    const dt = Math.min(timer.getDelta(), 0.05);
    const t = timer.getElapsed();

    if (s.tween) {
      const k = Math.min((now - s.tween.start) / s.tween.dur, 1);
      const e = EASE_IN_OUT(k);
      s.pose.pos.lerpVectors(s.tween.from.pos, s.tween.to.pos, e);
      s.pose.target.lerpVectors(s.tween.from.target, s.tween.to.target, e);
      s.pose.off.lerpVectors(s.tween.from.off, s.tween.to.off, e);
      // a small lift mid-flight so the move reads as travel through the room
      s.pose.pos.y += Math.sin(e * Math.PI) * 0.6;
      if (k >= 1) s.tween = null;
    }
    // spring-damped pointer parallax and drag-to-look
    const pk = 1 - Math.exp(-dt * 4);
    s.parallax.lerp(finePointer() && animated() && !drag ? s.parallaxTarget : zero, pk);
    s.orbit.lerp(s.orbitTarget, animated() ? 1 - Math.exp(-dt * 8) : 1);
    tmpPos.copy(s.pose.pos);
    tmpTarget.copy(s.pose.target);
    offset.subVectors(tmpPos, tmpTarget);
    const strength = s.room ? 0.06 : 0.09;
    offset.applyAxisAngle(up, -s.parallax.x * strength + s.orbit.x);
    const dist = offset.length();
    tmpPos.copy(tmpTarget).add(offset);
    tmpPos.y += s.parallax.y * (s.room ? 0.25 : 0.6) + s.orbit.y * dist * 0.8;
    camera.position.copy(tmpPos);
    camera.lookAt(tmpTarget);
    const vw = s.stage.clientWidth || 1;
    const vh = s.stage.clientHeight || 1;
    camera.setViewOffset(vw, vh, s.pose.off.x * vw, s.pose.off.y * vh, vw, vh);

    const hk = 1 - Math.exp(-dt * 10);
    for (const [id, h] of s.halos) {
      const want = id === s.hovered || id === s.focus ? 0.95 : id === s.room ? 0.4 : 0;
      const m = h.material as THREE.MeshBasicMaterial;
      m.opacity += (want - m.opacity) * hk;
      h.visible = m.opacity > 0.01;
    }

    runAnims(s, now);
    if (animated()) {
      for (const mx of s.mixers) mx.update(dt);
      for (const tee of s.tees) if (!s.anims.has(tee)) tee.rotation.x = Math.sin(t * 1.1 + tee.userData.phase) * 0.06;
      if (s.cross) s.cross.emissiveIntensity = 1.2 + Math.sin(t * 2) * 0.35;
      if (now - lastScreenSwap > 3600) {
        lastScreenSwap = now;
        s.screenIndex = (s.screenIndex + 1) % s.screenTextures.length;
        s.screens.forEach((m) => {
          m.map = s.screenTextures[s.screenIndex];
          m.needsUpdate = true;
        });
      }
    }

    // the pendant hangs in the middle of the room and blocks close-up views
    if (s.lamp) s.lamp.visible = s.room === null || (!!s.tween && s.tween.to.off.y < 0.05);
    renderer.render(scene, camera);
    placePins(s);
  };

  let saved: string | null = null;
  try {
    saved = localStorage.getItem('studio-theme');
  } catch {}
  applyTheme(s, (THEME_IDS as string[]).includes(saved ?? '') ? (saved as ThemeId) : 'day');
  document.addEventListener('studio-theme', (e) => applyTheme(s, (e as CustomEvent<ThemeId>).detail));

  setCamera(s, poseFor(s.room, camera.aspect));
  syncPins(s);
  start(s);
  // Show the room only once your own models are in. The simple shapes are a
  // last resort for a slow or failed download, never the first thing seen.
  const reveal = () => {
    tell(1);
    window.__studioReady = true;
    document.documentElement.classList.add('studio-ready');
    document.dispatchEvent(new Event('studio-ready'));
  };
  const slow = new Promise<void>((res) => setTimeout(res, 15000));
  // On a first visit the door comes first: let it download and draw before the
  // studio's own models compete with it for the phone's bandwidth and CPU.
  const doorFirst = document.documentElement.classList.contains('has-gate') && !window.__doorShown;
  const doorWait = doorFirst
    ? new Promise<void>((res) => {
        document.addEventListener('door-shown', () => res(), { once: true });
        setTimeout(res, 6000);
      })
    : Promise.resolve();
  // Compile every shader and upload every texture now, while the door is still
  // shut, so the first frames after the door opens are as light as the rest.
  const warm = async () => {
    try {
      await renderer.compileAsync(scene, camera);
      tell(0.97);
      renderer.render(scene, camera);
    } catch {}
  };
  // The door hides the page, so nothing is drawn until the visitor opens it.
  const release = () => {
    s.hold = false;
    start(s);
  };
  if (s.hold) {
    document.addEventListener('gate-opening', release, { once: true });
    setTimeout(release, 45000);
  }
  doorWait.then(() => Promise.race([loadModels(s, lowPower).then(warm).catch(() => {}), slow]).then(reveal));
  return s;
}

function start(s: Studio) {
  if (s.hold || s.running || !s.visible || document.hidden) return;
  s.running = true;
  requestAnimationFrame(s.tick);
}

const pinVec = new THREE.Vector3();
function placePins(s: Studio) {
  const w = s.stage.clientWidth;
  const h = s.stage.clientHeight;
  for (const [id, el] of s.pins) {
    pinVec.set(...ANCHORS[id].pin).project(s.camera);
    const x = (pinVec.x * 0.5 + 0.5) * w;
    const y = (-pinVec.y * 0.5 + 0.5) * h;
    el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
  }
}

function syncPins(s: Studio) {
  for (const [id, el] of s.pins) el.toggleAttribute('data-active', id === s.hovered || id === s.focus);
}

/** In the preview build pages are swapped by #hash instead of by URL. */
const hashMode = () => document.documentElement.hasAttribute('data-hash-nav');

function goToRoom(s: Studio, id: RoomId) {
  if (s.room === id) return;
  s.room = id;
  s.hovered = null;
  syncPins(s);
  flyTo(s, id);
  if (hashMode()) location.hash = '/' + id;
  else navigate(`/${id}`);
}

/* ------------------------------------------------------------------ */
/* Wiring to the page lifecycle                                         */
/* ------------------------------------------------------------------ */

declare global {
  interface Window {
    __studio?: Studio | null;
    __studioReady?: boolean;
    __doorShown?: boolean;
  }
}

function onPage() {
  if (window.__studio === undefined) window.__studio = boot();
  const s = window.__studio;
  if (!s) return;
  const room = currentRoom();
  if (room !== s.room) {
    s.room = room;
    flyTo(s, room);
  }
  s.focus = null;
  syncPins(s);
  start(s);

  // The room dock and pins highlight their object in the scene.
  // Pins live in the persisted stage, so bind each element only once.
  document.querySelectorAll<HTMLElement>('[data-room-link]:not([data-bound])').forEach((el) => {
    el.dataset.bound = '';
    const id = el.dataset.roomLink as RoomId;
    const on = () => {
      s.focus = id;
      syncPins(s);
    };
    const off = () => {
      if (s.focus === id) s.focus = null;
      syncPins(s);
    };
    el.addEventListener('pointerenter', on);
    el.addEventListener('pointerleave', off);
    el.addEventListener('focus', on);
    el.addEventListener('blur', off);
    el.addEventListener('click', (e) => {
      const me = e as MouseEvent;
      if (me.metaKey || me.ctrlKey || me.shiftKey || me.button !== 0) return;
      // fly first; the page swaps underneath while the camera moves
      if (s.room !== id) {
        s.room = id;
        flyTo(s, id);
      }
    });
  });
  document.querySelectorAll<HTMLElement>('[data-home-link]:not([data-bound])').forEach((el) => {
    el.dataset.bound = '';
    el.addEventListener('click', () => {
      if (s.room !== null) {
        s.room = null;
        flyTo(s, null);
      }
    });
  });
}

document.addEventListener('astro:page-load', onPage);
// The router replaces <html> attributes on every page change; put our state
// classes back before the new page paints so the canvas never blinks out.
document.addEventListener('astro:after-swap', () => {
  const root = document.documentElement;
  if (window.__studio) root.dataset.theme = window.__studio.theme;
  if (window.__studio && window.__studioReady) root.classList.add('studio-ready');
  else if (window.__studio === null) root.classList.add('no-webgl');
});
