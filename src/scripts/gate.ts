/*
 * The front door. A visitor lands on a closed door while the studio finishes
 * loading behind it; clicking the door swings it open and walks them in.
 * Only runs on a full load of the home page (see the inline script in Base.astro).
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const root = document.documentElement;
const gate = document.getElementById('gate');

function leave() {
  root.classList.remove('has-gate', 'gate-open');
  gate?.remove();
  window.scrollTo(0, 0);
}

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const ease = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);

function run() {
  if (!gate || !root.classList.contains('has-gate')) return gate?.remove();

  // whatever restored the old scroll position, the page starts at the top
  const top = () => window.scrollTo(0, 0);
  top();
  window.addEventListener('load', top, { once: true });
  document.addEventListener('astro:page-load', top, { once: true });
  requestAnimationFrame(top);

  const enter = gate.querySelector<HTMLButtonElement>('.gate-enter')!;
  const label = gate.querySelector<HTMLElement>('.gate-enter-label')!;
  const holder = gate.querySelector<HTMLElement>('.gate-gl')!;

  let ready = !!(window as unknown as { __studioReady?: boolean }).__studioReady || root.classList.contains('studio-ready');
  let wanted = false; // they clicked before the studio was ready
  let opening = false;
  let swing = 0; // 0 closed .. 1 open
  let ajar = 0; // a crack of light once the studio is ready
  let walk = 0; // 0 outside .. 1 in the doorway
  let start = 0;

  // the page can't start without WebGL, so neither does the door
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  } catch {
    return leave();
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.className = 'gate-canvas';
  renderer.domElement.setAttribute('aria-hidden', 'true');
  holder.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog('#121a3d', 24, 48);
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);

  // the wall around the door, the ground and the porch light
  const wallMat = new THREE.MeshStandardMaterial({ color: '#5566b4', roughness: 0.95 });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ color: '#171f4a', roughness: 1 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, -1.96, 0);
  scene.add(ground);
  const wallPieces: [number, number, number, number, number, number][] = [
    // w, h, x, y, then depth and z
    [6, 9, -4.16, 0.9, 0.3, -0.18],
    [6, 9, 4.01, 0.9, 0.3, -0.18],
    [2.17, 4, -0.075, 4.65, 0.3, -0.18],
  ];
  for (const [w, h, x, y, d, z] of wallPieces) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
    m.position.set(x, y, z);
    scene.add(m);
  }
  scene.add(new THREE.HemisphereLight('#aab6ff', '#1a1530', 0.9));
  const porch = new THREE.PointLight('#ffc27a', 26, 14, 1.6);
  porch.position.set(0.6, 3.6, 2.4);
  scene.add(porch);
  const rim = new THREE.DirectionalLight('#7f93ff', 0.9);
  rim.position.set(-5, 3, 4);
  scene.add(rim);

  // what is on the other side: warm light, brightest once the door is open
  const glowMat = new THREE.MeshBasicMaterial({ color: '#ffe6bd', toneMapped: false });
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 4.5), glowMat);
  glow.visible = false; // only once the door is there to cover it
  /** Tell the studio the door is on screen, so it can start its own downloads. */
  const doorShown = () => {
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        (window as unknown as { __doorShown?: boolean }).__doorShown = true;
        document.dispatchEvent(new Event('door-shown'));
      }),
    );
  };
  glow.position.set(-0.07, 0.3, -0.45);
  scene.add(glow);
  const inside = new THREE.PointLight('#ffcf8a', 0, 9, 1.4);
  inside.position.set(-0.07, 0.3, -0.2);
  scene.add(inside);

  const hinge = new THREE.Group();
  scene.add(hinge);
  const doorParts: THREE.Object3D[] = [];

  const urls: Record<string, string> = (() => {
    try {
      return JSON.parse(document.getElementById('model-urls')?.textContent || '{}');
    } catch {
      return {};
    }
  })();

  new GLTFLoader().load(
    urls.door ?? '/models/door.glb',
    (gltf) => {
      scene.add(gltf.scene);
      gltf.scene.updateMatrixWorld(true);
      const leaf = gltf.scene.getObjectByName('door_door_0');
      const puller = gltf.scene.getObjectByName('door_puller_0');
      gltf.scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.isMesh) doorParts.push(m);
      });
      if (leaf) {
        // turn the leaf around its left edge
        const box = new THREE.Box3().setFromObject(leaf);
        hinge.position.set(box.min.x, 0, (box.min.z + box.max.z) / 2);
        hinge.updateMatrixWorld(true);
        hinge.attach(leaf);
        if (puller) hinge.attach(puller);
      }
      glow.visible = true;
      gate!.classList.add('gate-loaded');
      fit();
      doorShown();
    },
    undefined,
    () => {
      // no door model: the button on its own still works
      holder.classList.add('no-door');
      gate!.classList.add('gate-loaded');
      doorShown();
    },
  );

  /** Keep the whole door in view on any screen shape. */
  function fit() {
    const w = holder.clientWidth || window.innerWidth;
    const h = holder.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const doorH = 7.2; // the door takes the middle of the screen; the words sit above and below it
    const doorW = 3.8;
    const vFov = THREE.MathUtils.degToRad(camera.fov);
    const distH = doorH / 2 / Math.tan(vFov / 2);
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect);
    const distW = doorW / 2 / Math.tan(hFov / 2);
    base = Math.max(distH, distW) * 1.02;
    camera.updateProjectionMatrix();
  }
  let base = 12;
  window.addEventListener('resize', fit);
  fit();

  // ----- state of the prompt
  const words = {
    wait: 'Setting up the studio',
    go: 'Click the door to come in',
    soon: 'Nearly there',
  };
  function prompt() {
    gate!.classList.toggle('gate-ready', ready);
    label.textContent = wanted && !ready ? words.soon : ready ? words.go : words.wait;
  }
  prompt();
  document.addEventListener('studio-ready', () => {
    ready = true;
    prompt();
    if (wanted) open();
  });
  // WebGL can fail inside the studio; its own timeout reveals the page anyway
  if (ready) prompt();

  // ----- opening
  function open() {
    if (opening) return;
    if (!ready) {
      wanted = true;
      prompt();
      return;
    }
    opening = true;
    start = performance.now();
    gate!.classList.add('gate-going');
    root.classList.add('gate-open');
    enter.disabled = true;
  }
  enter.addEventListener('click', open);

  const ray = new THREE.Raycaster();
  const pt = new THREE.Vector2();
  let hover = false;
  const hit = (e: PointerEvent) => {
    const r = renderer.domElement.getBoundingClientRect();
    pt.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(pt, camera);
    return ray.intersectObjects(doorParts, false).length > 0;
  };
  renderer.domElement.addEventListener('pointermove', (e) => {
    hover = !opening && hit(e);
    renderer.domElement.style.cursor = hover ? 'pointer' : '';
  });
  renderer.domElement.addEventListener('pointerleave', () => (hover = false));
  renderer.domElement.addEventListener('click', (e) => {
    if (hit(e as unknown as PointerEvent)) open();
  });

  // ----- the loop
  let last = performance.now();
  let raf = 0;
  const tick = () => {
    const now = performance.now();
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    const t = now / 1000;

    if (opening) {
      const el = (now - start) / (reduce ? 1 : 1000);
      swing = reduce ? 1 : ease(Math.min(el / 0.9, 1));
      walk = reduce ? 1 : ease(Math.min(Math.max((el - 0.5) / 1.35, 0), 1));
      if (el > (reduce ? 0.01 : 1.55)) gate!.classList.add('gate-flash');
      if (el > (reduce ? 0.3 : 2.05)) return finish();
    } else {
      // the door leans open a crack once there is something to walk into
      const target = ready ? (hover ? 0.2 : 0.1 + Math.sin(t * 1.6) * 0.012) : 0;
      ajar += (target - ajar) * Math.min(1, dt * 5);
    }

    hinge.rotation.y = Math.max(swing * 1.75, ajar);
    const lit = Math.max(swing, ajar * 4);
    glow.scale.setScalar(1);
    inside.intensity = 40 * lit;
    glowMat.color.setHSL(0.1, 0.9, 0.55 + 0.4 * Math.min(1, lit));

    // a small drift while waiting, then straight through the door
    const drift = opening ? 0 : Math.sin(t * 0.5) * 0.25;
    const dist = base + (1.2 - base) * walk;
    camera.position.set(drift, 0.95 - walk * 0.6, dist);
    camera.lookAt(drift * 0.4, 0.95 - walk * 0.9, 0);
    renderer.render(scene, camera);
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);

  function finish() {
    cancelAnimationFrame(raf);
    window.removeEventListener('resize', fit);
    window.scrollTo(0, 0);
    root.classList.remove('has-gate');
    root.classList.add('gate-entering');
    gate!.classList.add('gate-gone');
    window.setTimeout(() => {
      renderer.dispose();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.isMesh) {
          m.geometry.dispose();
          (Array.isArray(m.material) ? m.material : [m.material]).forEach((x) => x.dispose());
        }
      });
      gate!.remove();
      root.classList.remove('gate-open');
    }, 900);
    window.setTimeout(() => root.classList.remove('gate-entering'), 1600);
  }
}

if (gate) {
  if (!root.classList.contains('has-gate')) gate.remove();
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
}
