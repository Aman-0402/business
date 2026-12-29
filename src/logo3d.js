// The Business Leads mark in 3D: a blue sphere with a pin, a silver ring and a bead orbiting it.
// Loaded only for the phone opening screen, so the dashboard itself stays small.
import {
  Group, Mesh, MeshPhysicalMaterial, NoToneMapping, PerspectiveCamera, PMREMGenerator, Path, Scene,
  Shape, SphereGeometry, TorusGeometry, ExtrudeGeometry, DirectionalLight, WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/** A map pin with a round hole, extruded. Faces +z. */
function pinGeometry(depth) {
  const s = new Shape();
  s.moveTo(0, -1.3);
  s.bezierCurveTo(-0.25, -0.85, -0.85, -0.35, -0.85, 0.25);
  s.absarc(0, 0.25, 0.85, Math.PI, 0, true);
  s.bezierCurveTo(0.85, -0.35, 0.25, -0.85, 0, -1.3);
  const hole = new Path();
  hole.absarc(0, 0.25, 0.36, 0, Math.PI * 2, true);
  s.holes.push(hole);
  const g = new ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 4, curveSegments: 40 });
  g.translate(0, 0.1, 0);
  return g;
}

const gloss = (color, extra = {}) =>
  new MeshPhysicalMaterial({ color, roughness: 0.25, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.1, ...extra });

function buildLogo() {
  const group = new Group();
  group.add(new Mesh(new SphereGeometry(1.3, 64, 48), gloss(0x2f6bff, { roughness: 0.16 })));
  const pin = new Mesh(pinGeometry(0.22), gloss(0xffffff, { roughness: 0.35 }));
  pin.scale.setScalar(0.62);
  pin.position.set(0, -0.02, 1.2);
  group.add(pin);
  const tilt = new Group();
  tilt.rotation.set(1.25, 0, -0.35);
  const ring = new MeshPhysicalMaterial({ color: 0xdbe7ff, metalness: 0.9, roughness: 0.18, clearcoat: 1 });
  tilt.add(new Mesh(new TorusGeometry(1.95, 0.06, 20, 120), ring));
  const spinner = new Group();
  const bead = new Mesh(new SphereGeometry(0.2, 32, 24), gloss(0x38bdf8, { roughness: 0.15, emissive: 0x0a5a8a }));
  bead.position.x = 1.95;
  spinner.add(bead);
  tilt.add(spinner);
  group.add(tilt);
  return { group, spinner };
}

/**
 * Draws the logo into a canvas.
 * @param canvas a canvas with a size set in CSS.
 * @param opts intro: spin and scale in over about a second. still: draw one frame, no motion (reduced motion).
 * @returns stop() frees the graphics memory.
 */
export function mountLogo(canvas, { intro = false, still = false } = {}) {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(w, h, false);
  renderer.toneMapping = NoToneMapping;
  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = env.texture;
  scene.environmentIntensity = 0.55;
  const key = new DirectionalLight(0xffffff, 1.1);
  key.position.set(3, 4, 5);
  scene.add(key);
  const { group, spinner } = buildLogo();
  const root = new Group();
  root.add(group);
  scene.add(root);
  const camera = new PerspectiveCamera(32, w / h, 0.1, 50);
  camera.position.set(0, 0.8, 7.0);
  camera.lookAt(0, 0.05, 0);

  // A finger or mouse tilts it a little.
  let tx = 0, ty = 0, px = 0, py = 0;
  const move = (e) => {
    const r = canvas.getBoundingClientRect();
    tx = ((e.clientX - r.left) / r.width - 0.5) * 0.8;
    ty = ((e.clientY - r.top) / r.height - 0.5) * 0.5;
  };
  canvas.addEventListener("pointermove", move);

  const start = performance.now();
  let raf = 0, alive = true;
  const draw = (t) => {
    spinner.rotation.z = t * 1.6;
    group.rotation.set(-0.1, Math.sin(t * 0.7) * 0.5, 0);
    px += (tx - px) * 0.08;
    py += (ty - py) * 0.08;
    root.rotation.set(py, px, 0);
    if (intro) {
      const k = Math.min(t / 1.1, 1), e = 1 - Math.pow(1 - k, 3);
      root.scale.setScalar(0.35 + 0.65 * e);
      root.rotation.y += (1 - e) * -Math.PI * 2.2;
    }
    renderer.render(scene, camera);
  };
  const frame = (now) => {
    if (!alive) return;
    draw((now - start) / 1000);
    raf = requestAnimationFrame(frame);
  };
  if (still) draw(0.6);
  else raf = requestAnimationFrame(frame);
  return {
    stop() {
      if (!alive) return;
      alive = false;
      cancelAnimationFrame(raf);
      canvas.removeEventListener("pointermove", move);
      env.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
