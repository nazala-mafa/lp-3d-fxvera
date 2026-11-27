import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const isMobile = matchMedia('(max-width: 860px)').matches;
export const DPR = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);

/**
 * Mount a scene onto a canvas. Renders only while visible.
 * build({ scene, camera, renderer, THREE }) → { update(t, dt), progress?: (p) => void, pointer?: (x, y) => void }
 */
export function mount(canvas, build, { fov = 35, z = 10, env = false, reduced = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !isMobile, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(DPR);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 200);
  camera.position.set(0, 0, z);

  if (env) {
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
  }

  const api = build({ scene, camera, renderer, THREE, isMobile });

  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    api.resize?.(w, h);
  };
  new ResizeObserver(resize).observe(canvas);
  resize();

  let visible = false, raf = 0, last = performance.now(), t = 0;
  const loop = (now) => {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    t += dt;
    api.update?.(t, dt);
    renderer.render(scene, camera);
    if (visible && !reduced) raf = requestAnimationFrame(loop);
  };
  const start = () => { if (raf) cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(loop); };

  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) start(); else { cancelAnimationFrame(raf); raf = 0; }
  }, { rootMargin: '100px' }).observe(canvas);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else if (visible) start();
  });

  if (reduced) requestAnimationFrame(loop);

  return {
    progress: (p) => { api.progress?.(p); if (reduced) renderer.render(scene, camera); },
    pointer: (x, y) => api.pointer?.(x, y),
  };
}

/** Soft round sprite for glowing points. */
export function glowTexture(inner = 'rgba(220,255,230,1)', outer = 'rgba(74,222,128,0)') {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, inner);
  grd.addColorStop(0.25, 'rgba(134,239,172,.7)');
  grd.addColorStop(1, outer);
  g.fillStyle = grd;
  g.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
