import { glowTexture } from './core.js';

const GREEN = 0x4ade80;

/* ---------- Our Capital: glowing wireframe cube ---------- */
export function cube({ scene, THREE, camera, isMobile }) {
  camera.position.set(0, 0.4, isMobile ? 12 : 9);
  const group = new THREE.Group();
  group.position.x = isMobile ? 0 : 0.4;
  scene.add(group);

  const glow = glowTexture();
  const lineMat = new THREE.LineBasicMaterial({ color: 0xbbf7d0, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending });
  const outer = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(3.2, 3.2, 3.2)), lineMat);
  const inner = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.5, 1.5, 1.5)), lineMat.clone());
  inner.material.opacity = 0.25;
  group.add(outer, inner);

  // vertex flares
  const vGeo = new THREE.BoxGeometry(3.2, 3.2, 3.2).toNonIndexed();
  const verts = new THREE.Points(
    new THREE.BufferGeometry().setAttribute('position', vGeo.getAttribute('position')),
    new THREE.PointsMaterial({ size: 0.55, map: glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xd9ffe4 })
  );
  group.add(verts);

  // drifting dust
  const N = 260, pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const r = 2 + Math.random() * 3.5, a = Math.random() * Math.PI * 2, b = (Math.random() - 0.5) * Math.PI;
    pos.set([r * Math.cos(a) * Math.cos(b), r * Math.sin(b), r * Math.sin(a) * Math.cos(b)], i * 3);
  }
  const dust = new THREE.Points(
    new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pos, 3)),
    new THREE.PointsMaterial({ size: 0.08, map: glow, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending, color: GREEN })
  );
  scene.add(dust);

  // soft core light
  const core = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: 0x86efac, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false }));
  core.scale.setScalar(6);
  group.add(core);

  let px = 0, py = 0, scroll = 0;
  return {
    update(t) {
      group.rotation.y = t * 0.18 + px * 0.4 + scroll * 1.5;
      group.rotation.x = 0.45 + py * 0.25;
      inner.rotation.y = -t * 0.5;
      inner.rotation.x = t * 0.3;
      dust.rotation.y = -t * 0.03;
      lineMat.opacity = 0.45 + Math.sin(t * 1.4) * 0.1;
    },
    pointer(x, y) { px = x; py = y; },
    progress(p) { scroll = p; },
  };
}

/* ---------- Start earning: glass double helix ---------- */
export function helix({ scene, THREE, camera, isMobile }) {
  camera.position.set(0, 0, 13);
  const group = new THREE.Group();
  group.rotation.z = -0.12;
  scene.add(group);

  class Helix extends THREE.Curve {
    constructor(phase) { super(); this.phase = phase; }
    getPoint(u, target = new THREE.Vector3()) {
      const a = u * Math.PI * 4.2 + this.phase;
      return target.set(Math.cos(a) * 1.7, (u - 0.5) * 11, Math.sin(a) * 1.7);
    }
  }
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0xe8fff0, metalness: 0, roughness: 0.02, transmission: 1, thickness: 0.5, ior: 1.3, opacity: 0.85,
    clearcoat: 1, clearcoatRoughness: 0.05, iridescence: 0.6, transparent: true, envMapIntensity: 1.4,
  });
  const seg = isMobile ? 160 : 260;
  group.add(new THREE.Mesh(new THREE.TubeGeometry(new Helix(0), seg, 0.42, 24), glass));
  group.add(new THREE.Mesh(new THREE.TubeGeometry(new Helix(Math.PI), seg, 0.42, 24), glass));

  // rungs + green orbs
  const orbMat = new THREE.MeshPhysicalMaterial({ color: 0x22c55e, emissive: 0x16a34a, emissiveIntensity: 1.6, roughness: 0.2, clearcoat: 1 });
  const glow = glowTexture();
  for (const u of [0.32, 0.58]) {
    const a = new Helix(0).getPoint(u), b = new Helix(Math.PI).getPoint(u);
    for (const p of [a, b]) {
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.55, 32, 32), orbMat);
      orb.position.copy(p).multiplyScalar(0.55).setY(p.y);
      group.add(orb);
      const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: GREEN, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false }));
      halo.scale.setScalar(3.2);
      halo.position.copy(orb.position);
      group.add(halo);
    }
  }

  scene.add(new THREE.AmbientLight(0xffffff, 0.4));
  const key = new THREE.DirectionalLight(0xd9ffe4, 2.2);
  key.position.set(4, 6, 6);
  scene.add(key);
  const rim = new THREE.PointLight(GREEN, 40, 20);
  rim.position.set(-4, -2, 3);
  scene.add(rim);

  let scroll = 0, px = 0;
  return {
    update(t) {
      group.rotation.y = t * 0.35 + scroll * 4 + px * 0.3;
      group.position.y = Math.sin(t * 0.6) * 0.15;
    },
    pointer(x) { px = x; },
    progress(p) { scroll = p; },
  };
}

/* ---------- Who we are: flowing glossy ribbons ---------- */
export function ribbons({ scene, THREE, camera, isMobile }) {
  camera.position.set(0, 0, 14);
  const group = new THREE.Group();
  scene.add(group);

  const vert = /* glsl */`
    varying vec2 vUv; varying vec3 vN; varying vec3 vV;
    void main(){
      vUv = uv;
      vec4 mv = modelViewMatrix * vec4(position,1.);
      vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz);
      gl_Position = projectionMatrix * mv;
    }`;
  const frag = /* glsl */`
    uniform float uTime; uniform float uSpeed; uniform float uOffset; uniform vec3 uBase; uniform float uGlow;
    varying vec2 vUv; varying vec3 vN; varying vec3 vV;
    void main(){
      float fres = pow(1. - abs(dot(vN, vV)), 2.);
      float spec = pow(max(dot(reflect(-normalize(vec3(.3,.8,.6)), vN), vV), 0.), 24.);
      float pulse = smoothstep(.12, 0., abs(fract(vUv.x * 2. - uTime * uSpeed + uOffset) - .5) - .32);
      float edge = smoothstep(.36, .5, abs(vUv.y - .5));
      vec3 green = vec3(.29,.87,.5);
      vec3 col = uBase * (.08 + .55 * fres) + spec * .55;
      col += green * (edge * .55 + pulse * 1.1) * uGlow;
      float a = clamp(.15 + fres * .8 + pulse * uGlow * .8 + spec, 0., 1.) * .85;
      gl_FragColor = vec4(col, a);
    }`;

  const mk = (pts, radius, base, glow, speed, offset) => {
    const curve = new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
    const mat = new THREE.ShaderMaterial({
      vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uSpeed: { value: speed }, uOffset: { value: offset }, uBase: { value: new THREE.Color(base) }, uGlow: { value: glow } },
    });
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, isMobile ? 120 : 220, radius, 16), mat);
    group.add(mesh);
    return mat;
  };

  const mats = [
    mk([[-12, -8, -2], [-5, -3, 0], [-1, -2, 1], [2, 2, 0], [5, 4, -1], [9, 9, -2]], 0.55, 0xe5e7eb, 1, 0.12, 0),
    mk([[-12, -7, -2.5], [-5, -2.2, -.6], [-1, -1.2, .4], [2.4, 2.8, -.6], [5.4, 4.8, -1.6], [9.4, 9.6, -2.6]], 0.18, 0x86efac, 1.2, 0.18, 0.3),
    mk([[-14, -5, -6], [-6, -4, -4], [0, -6, -3], [6, -4, -4], [14, -7, -6]], 0.12, 0x4ade80, 1.4, 0.25, 0.5),
    mk([[-14, -8, -5], [-4, -6, -3], [3, -8.5, -2], [14, -6, -4]], 0.08, 0x4ade80, 1.4, 0.3, 0.1),
    mk([[-14, 6, -8], [-6, 3, -6], [0, 5, -5], [8, 2, -7], [14, 4, -8]], 0.09, 0x4ade80, 1, 0.2, 0.7),
  ];

  let scroll = 0, px = 0, py = 0;
  return {
    update(t) {
      for (const m of mats) m.uniforms.uTime.value = t;
      group.rotation.z = -0.1 + scroll * 0.25;
      group.rotation.y = px * 0.15 + (scroll - 0.5) * 0.4;
      group.rotation.x = py * 0.1;
      camera.position.z = 14 - scroll * 3;
    },
    pointer(x, y) { px = x; py = y; },
    progress(p) { scroll = p; },
  };
}

/* ---------- Story: perspective grid with rising pins ---------- */
export function timeline({ scene, THREE, camera }) {
  camera.position.set(0, 3.2, 11);
  camera.lookAt(0, 1.2, 0);

  const grid = new THREE.Group();
  scene.add(grid);
  const lineMat = new THREE.LineBasicMaterial({ color: 0x86efac, transparent: true, opacity: 0.18 });
  const W = 12, D = 8, step = 1;
  const pts = [];
  for (let x = -W / 2; x <= W / 2; x += step) pts.push(x, 0, -D / 2, x, 0, D / 2);
  for (let z = -D / 2; z <= D / 2; z += step) pts.push(-W / 2, 0, z, W / 2, 0, z);
  // back wall
  for (let x = -2; x <= 3; x += step) pts.push(x, 0, -D / 2, x, 5, -D / 2);
  for (let y = 0; y <= 5; y += step) pts.push(-2, y, -D / 2, 3, y, -D / 2);
  grid.add(new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)), lineMat));

  const glow = glowTexture();
  const xs = [-4.5, -1.5, 1.5, 4.5];
  const heights = [0.4, 1.8, 3.2, 4.6];
  const pins = xs.map((x, i) => {
    const g = new THREE.Group();
    g.position.set(x, 0, 1 - i * 0.6);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1, 6), new THREE.MeshBasicMaterial({ color: 0xbbf7d0, transparent: true, opacity: 0.7 }));
    stem.position.y = 0.5;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 20, 20), new THREE.MeshBasicMaterial({ color: 0xd9ffe4 }));
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: GREEN, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    halo.scale.setScalar(1.6);
    head.add(halo);
    const pool = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: GREEN, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false }));
    pool.scale.set(3, 1.2, 1);
    g.add(stem, head, pool);
    scene.add(g);
    return { g, stem, head, target: heights[i] };
  });

  // green L-brackets
  const lMat = new THREE.LineBasicMaterial({ color: GREEN });
  const L = (x, y, z) => {
    const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x, y + 0.6, z), new THREE.Vector3(x, y, z), new THREE.Vector3(x + 0.5, y, z)]), lMat);
    scene.add(l);
    return l;
  };
  const ls = [L(-2.4, 1, 0), L(2.2, 4.2, -1.5)];

  let prog = 0, px = 0;
  return {
    update(t) {
      pins.forEach((p, i) => {
        const local = Math.min(Math.max(prog * 4 - i * 0.7, 0), 1);
        const h = 0.05 + local * p.target;
        p.stem.scale.y = h;
        p.stem.position.y = h / 2;
        p.head.position.y = h + Math.sin(t * 2 + i) * 0.04;
        p.g.visible = local > 0.01 || i === 0;
      });
      ls.forEach((l, i) => { l.material.opacity = 0.6 + Math.sin(t * 2 + i) * 0.4; });
      scene.rotation.y = -0.18 + px * 0.1;
    },
    pointer(x) { px = x; },
    progress(p) { prog = p; },
  };
}

/* ---------- Let's Talk: iridescent glass discs ---------- */
export function discs({ scene, THREE, camera, isMobile }) {
  camera.position.set(0, 0, 12);
  const group = new THREE.Group();
  scene.add(group);

  const mat = new THREE.MeshPhysicalMaterial({
    color: 0x22c55e, metalness: 0.15, roughness: 0.22, transmission: 0.25, thickness: 1, ior: 1.5,
    clearcoat: 1, clearcoatRoughness: 0.05, iridescence: 1, iridescenceIOR: 1.8, iridescenceThicknessRange: [250, 1000],
    envMapIntensity: 0.75,
  });
  const geo = new THREE.CylinderGeometry(1.9, 1.9, 0.26, isMobile ? 48 : 96, 1);
  geo.rotateX(Math.PI / 2);

  const count = 6;
  const discsArr = [];
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(geo, mat);
    m.userData = { i, k: i / (count - 1) };
    group.add(m);
    discsArr.push(m);
  }
  group.position.y = 0.9;

  scene.add(new THREE.AmbientLight(0xffffff, 0.5));
  const key = new THREE.DirectionalLight(0xffffff, 1.6);
  key.position.set(3, 5, 6);
  scene.add(key);
  const blue = new THREE.PointLight(0x3b82f6, 30, 20);
  blue.position.set(5, -3, 2);
  scene.add(blue);
  const warm = new THREE.PointLight(0xf59e0b, 18, 16);
  warm.position.set(-6, -1, 3);
  scene.add(warm);

  let scroll = 0, px = 0, py = 0;
  return {
    update(t) {
      discsArr.forEach((m) => {
        const { i, k } = m.userData;
        const u = k - 0.5 + (scroll - 0.5) * 0.35;           // fan from left to right
        m.position.set(u * 9, Math.cos(u * 2.4) * 1.6 - 0.6 + Math.sin(t * 0.8 + i) * 0.08, -Math.abs(u) * 2.5);
        m.rotation.y = 0.95 - u * 0.5 + Math.sin(t * 0.5 + i) * 0.06 + px * 0.25;
        m.rotation.x = -0.15 + py * 0.15;
        m.rotation.z = -u * 0.5;
      });
    },
    pointer(x, y) { px = x; py = y; },
    progress(p) { scroll = p; },
  };
}
