/**
 * WebGL hero: an invisible 3D spray can paints the heading in raised, glossy paint, then
 * floats beside it. Loaded on demand (see components/spray-title.tsx).
 *
 * World units are CSS pixels on the z = 0 plane, with the origin at the centre
 * of the canvas, so the painted letters line up with the real DOM text.
 */
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { buildCan } from "./spray-can";

export { CAN_FONTS } from "./spray-can";

export type Glyph = { char: string; x: number; y: number; color: string };
export type Line = { left: number; right: number; top: number; bottom: number; color: string };
export type Layout = {
  glyphs: Glyph[];
  lines: Line[];
  font: string;
  /** Canvas size in CSS pixels, including the margin around the heading. */
  width: number;
  height: number;
};

const PAINT_SECONDS = 2.8;
const FOV = 30;
const PARTICLES = 900;

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

function layer(width: number, height: number, ratio: number) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(width * ratio);
  canvas.height = Math.ceil(height * ratio);
  const ctx = canvas.getContext("2d")!;
  ctx.scale(ratio, ratio);
  return { canvas, ctx };
}

function softDisc(size: number, stops: [number, number][]) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  for (const [at, alpha] of stops) g.addColorStop(at, `rgba(255,255,255,${alpha})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return c;
}

function texture(canvas: HTMLCanvasElement) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.NoColorSpace;
  t.minFilter = THREE.LinearFilter;
  t.generateMipmaps = false;
  return t;
}

const PAINT_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// Raised paint: a normal is derived from the blurred letter shape and lit from
// the pointer; the coverage mask (where the can has sprayed) is broken up with noise.
const PAINT_FRAGMENT = /* glsl */ `
  uniform sampler2D uText;
  uniform sampler2D uMask;
  uniform vec2 uTexel;
  uniform vec2 uLight;
  uniform float uRatio;
  varying vec2 vUv;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
               mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
  float height(vec2 uv) {
    float sum = texture2D(uText, uv).a * 2.0;
    float r = 2.6 * uRatio;
    for (int i = 0; i < 8; i++) {
      float a = float(i) * 0.7853981;
      sum += texture2D(uText, uv + vec2(cos(a), sin(a)) * uTexel * r).a;
    }
    return sum / 10.0;
  }
  void main() {
    vec4 tex = texture2D(uText, vUv);
    vec2 px = vUv / uTexel / uRatio;
    float grain = noise(px * 0.35) * 0.6 + noise(px * 1.3) * 0.4;
    float cover = smoothstep(0.06, 0.5, texture2D(uMask, vUv).a + (grain - 0.5) * 0.28);

    // Drop shadow away from the light, lifting the letters off the wall.
    vec2 away = (vUv - uLight) * 0.018;
    float shadow = texture2D(uText, vUv + vec2(away.x, away.y) + vec2(-3.0, 6.0) * uTexel * uRatio).a;
    shadow *= texture2D(uMask, vUv).a * 0.7 * (1.0 - tex.a);

    float d = 2.0 * uRatio;
    vec2 grad = vec2(
      height(vUv + vec2(uTexel.x * d, 0)) - height(vUv - vec2(uTexel.x * d, 0)),
      height(vUv + vec2(0, uTexel.y * d)) - height(vUv - vec2(0, uTexel.y * d))
    );
    vec3 normal = normalize(vec3(-grad * 2.4 + (grain - 0.5) * 0.12, 1.0));
    vec3 light = normalize(vec3((uLight - vUv) * vec2(1.6, 1.0), 0.55));
    float diffuse = max(dot(normal, light), 0.0);
    float spec = pow(max(dot(normal, normalize(light + vec3(0, 0, 1))), 0.0), 36.0);
    vec3 paint = tex.rgb * (0.62 + 0.48 * diffuse) + vec3(spec * 0.55);

    float alpha = tex.a * cover;
    float total = alpha + shadow * (1.0 - alpha);
    gl_FragColor = vec4(total > 0.0 ? paint * alpha / total : vec3(0), total);
  }
`;

const DOT_VERTEX = /* glsl */ `
  attribute float size;
  attribute float alpha;
  attribute vec3 tint;
  uniform float uRatio;
  uniform float uFocal;
  varying float vAlpha;
  varying vec3 vTint;
  void main() {
    vAlpha = alpha;
    vTint = tint;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = size * uRatio * uFocal / -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

const DOT_FRAGMENT = /* glsl */ `
  varying float vAlpha;
  varying vec3 vTint;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float a = smoothstep(1.0, 0.25, d) * vAlpha;
    if (a < 0.01) discard;
    gl_FragColor = vec4(vTint, a);
  }
`;

export type HeroScene = { dispose: () => void };

export function createHeroScene(
  canvas: HTMLCanvasElement,
  layout: Layout,
  { repaint, onLost }: { repaint: boolean; onLost: () => void },
): HeroScene {
  const { width, height, lines, glyphs, font } = layout;
  const ratio = Math.min(window.devicePixelRatio || 1, 1.75);
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(ratio);
  renderer.setSize(width, height);

  const scene = new THREE.Scene();
  const focal = height / 2 / Math.tan((FOV * Math.PI) / 360);
  const camera = new THREE.PerspectiveCamera(FOV, width / height, 10, focal * 3);
  camera.position.z = focal;
  /** Canvas pixel coordinates (y down) to world coordinates. */
  const world = (x: number, y: number, z = 0) => new THREE.Vector3(x - width / 2, height / 2 - y, z);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = environment.texture;
  const key = new THREE.DirectionalLight(0xffffff, 1.5);
  key.position.set(-1, 1, 1.4);
  const rim = new THREE.DirectionalLight(0xff2d6f, 3.4);
  rim.position.set(1.4, -0.3, -0.6);
  const fill = new THREE.DirectionalLight(0xf5c518, 1.8);
  fill.position.set(-1.6, -0.6, 0.2);
  scene.add(key, rim, fill);

  // Letters, drips and the sprayed coverage are drawn on 2D canvases.
  const ink = layer(width, height, ratio);
  ink.ctx.font = font;
  ink.ctx.textBaseline = "alphabetic";
  for (const g of glyphs) {
    ink.ctx.fillStyle = g.color;
    ink.ctx.fillText(g.char, g.x, g.y);
  }
  const mask = layer(width, height, 1);
  const inkMap = texture(ink.canvas);
  const maskMap = texture(mask.canvas);

  const paintMaterial = new THREE.ShaderMaterial({
    uniforms: {
      uText: { value: inkMap },
      uMask: { value: maskMap },
      uTexel: { value: new THREE.Vector2(1 / ink.canvas.width, 1 / ink.canvas.height) },
      uLight: { value: new THREE.Vector2(0.2, 1.1) },
      uRatio: { value: ratio },
    },
    vertexShader: PAINT_VERTEX,
    fragmentShader: PAINT_FRAGMENT,
    transparent: true,
    depthWrite: false,
  });
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(width, height), paintMaterial);
  scene.add(wall);

  // Spray particles.
  const position = new Float32Array(PARTICLES * 3);
  const velocity = new Float32Array(PARTICLES * 3);
  const tint = new Float32Array(PARTICLES * 3);
  const size = new Float32Array(PARTICLES);
  const alpha = new Float32Array(PARTICLES);
  const life = new Float32Array(PARTICLES);
  const dots = new THREE.BufferGeometry();
  dots.setAttribute("position", new THREE.BufferAttribute(position, 3));
  dots.setAttribute("tint", new THREE.BufferAttribute(tint, 3));
  dots.setAttribute("size", new THREE.BufferAttribute(size, 1));
  dots.setAttribute("alpha", new THREE.BufferAttribute(alpha, 1));
  const dotMaterial = new THREE.ShaderMaterial({
    uniforms: { uRatio: { value: ratio }, uFocal: { value: focal } },
    vertexShader: DOT_VERTEX,
    fragmentShader: DOT_FRAGMENT,
    transparent: true,
    depthWrite: false,
  });
  const cloud = new THREE.Points(dots, dotMaterial);
  cloud.frustumCulled = false;
  scene.add(cloud);
  let next = 0;
  const colors = new Map<string, THREE.Color>();
  const colorOf = (css: string) => {
    let c = colors.get(css);
    if (!c) {
      c = new THREE.Color().setStyle(css, THREE.LinearSRGBColorSpace);
      colors.set(css, c);
    }
    return c;
  };

  const lineHeight = lines[0].bottom - lines[0].top;
  const { can, nozzle: nozzleLocal } = buildCan();
  const canSize = lineHeight * 2.3;
  // Rest: leaning out past the widest line where there is room, else beside the last line.
  const last = lines[lines.length - 1];
  const widest = Math.max(...lines.map((l) => l.right));
  const roomy = window.innerWidth >= 1024 && widest + canSize * 0.6 < width;
  const restScale = roomy ? canSize * 0.95 : lineHeight * 2.05;
  const rest = roomy
    ? world(widest + restScale * 0.25, last.top + lineHeight * 0.15, lineHeight * 0.4)
    : world(
        Math.min(width - restScale * 0.35, last.right + restScale * 0.5),
        last.top + lineHeight * 0.66,
        lineHeight * 0.3,
      );
  can.scale.setScalar(repaint ? canSize : restScale);
  // The can itself is hidden: only its paint stays on screen.
  can.visible = false;
  scene.add(can);

  const widths = lines.map((l) => l.right - l.left);
  const total = widths.reduce((a, b) => a + b, 0);
  const nozzleAt = (p: number) => {
    let at = p * total;
    let i = 0;
    while (i < lines.length - 1 && at > widths[i]) at -= widths[i++];
    const line = lines[i];
    const h = line.bottom - line.top;
    const wave = Math.sin((at / (h * 0.42)) * Math.PI);
    return { x: line.left + at, y: line.top + h * (0.5 + 0.42 * wave), h, line };
  };

  const dab = softDisc(64, [[0, 0.6], [0.6, 0.28], [1, 0]]);
  const drips = lines.flatMap((line) => {
    const h = line.bottom - line.top;
    const own = glyphs.filter((g) => Math.abs(g.y - line.bottom) < 4);
    const count = Math.max(1, Math.round((line.right - line.left) / (h * 2.4)));
    return Array.from({ length: count }, () => {
      const g = own[Math.floor(Math.random() * own.length)];
      return {
        x: g.x + h * rand(0.08, 0.2),
        y: g.y - 3,
        length: h * rand(0.2, 0.6),
        width: Math.max(2, h * rand(0.025, 0.045)),
        color: g.color,
        line,
        grown: 0,
      };
    });
  });
  const drip = (d: (typeof drips)[number], from: number, to: number) => {
    for (const g of [ink.ctx, mask.ctx]) {
      g.fillStyle = d.color;
      g.beginPath();
      g.roundRect(d.x - d.width / 2, d.y + from - 1, d.width, to - from + 1.5, d.width / 2);
      g.arc(d.x, d.y + to, d.width * 0.72, 0, Math.PI * 2);
      g.fill();
    }
  };

  let progress = repaint ? 0 : 1;
  if (!repaint) {
    mask.ctx.fillStyle = "#000";
    mask.ctx.fillRect(0, 0, width, height);
    for (const d of drips) drip(d, 0, (d.grown = d.length));
  }
  maskMap.needsUpdate = true;
  inkMap.needsUpdate = true;

  const pointer = new THREE.Vector2(0.22, 1.05);
  const light = pointer.clone();
  let spin = repaint ? 0 : 1;
  const onPointer = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    pointer.set((e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height);
  };
  // The can is hidden, so there is nothing to click to repaint.
  const onClick = (e: MouseEvent) => {
    const r = canvas.getBoundingClientRect();
    const dx = e.clientX - r.left - (can.position.x + width / 2);
    const dy = e.clientY - r.top - (height / 2 - can.position.y);
    if (!can.visible || progress < 1 || Math.abs(dx) > canSize * 0.3 || Math.abs(dy) > canSize * 0.55) return;
    progress = 0;
    spin = 0;
    mask.ctx.clearRect(0, 0, width, height);
    ink.ctx.clearRect(0, 0, width, height);
    ink.ctx.font = font;
    for (const g of glyphs) {
      ink.ctx.fillStyle = g.color;
      ink.ctx.fillText(g.char, g.x, g.y);
    }
    for (const d of drips) d.grown = 0;
    inkMap.needsUpdate = true;
  };
  window.addEventListener("pointermove", onPointer, { passive: true });
  window.addEventListener("click", onClick);

  const holder = new THREE.Quaternion();
  const tip = new THREE.Vector3();
  let time = 0;
  let previous = 0;

  function frame(now: number) {
    const dt = previous ? Math.min(0.05, (now - previous) / 1000) : 0.016;
    previous = now;
    time += dt;
    const painting = progress < 1;
    let dirty = false;

    if (painting) {
      const from = progress;
      progress = Math.min(1, progress + dt / PAINT_SECONDS);
      const stamps = Math.max(1, Math.ceil(((progress - from) * total) / 3));
      for (let i = 1; i <= stamps; i++) {
        const n = nozzleAt(from + ((progress - from) * i) / stamps);
        const radius = n.h * 0.36;
        mask.ctx.save();
        mask.ctx.beginPath();
        mask.ctx.rect(0, n.line.top - n.h * 0.07, width, n.h * 1.14);
        mask.ctx.clip();
        mask.ctx.drawImage(dab, n.x - radius, n.y - radius, radius * 2, radius * 2);
        mask.ctx.restore();
      }
      dirty = true;
    }

    const head = nozzleAt(progress);
    for (const d of drips) {
      const passed =
        progress === 1 || d.line.bottom < head.line.bottom || (d.line === head.line && head.x > d.x);
      if (!passed || d.grown >= d.length) continue;
      const to = Math.min(d.length, d.grown + (8 + (d.length - d.grown) * 1.6) * dt);
      drip(d, d.grown, to);
      d.grown = to;
      dirty = true;
      inkMap.needsUpdate = true;
    }
    if (dirty) maskMap.needsUpdate = true;

    // The can follows the stroke while painting, then glides to its resting place.
    light.lerp(pointer, 1 - Math.exp(-dt * 5));
    paintMaterial.uniforms.uLight.value.copy(light);
    const tilt = (light.x - 0.5) * 0.5;
    if (painting) {
      const shake = Math.sin(time * 34) * lineHeight * 0.025;
      const target = world(head.x + canSize * 0.42, head.y + canSize * 0.12 + shake, lineHeight * 1.15);
      can.position.lerp(target, progress < 0.04 ? 0.25 : 1 - Math.exp(-dt * 16));
      can.scale.setScalar(canSize);
      can.rotation.set(-0.12, -0.35, 0.34 + Math.sin(time * 9) * 0.06);
    } else {
      spin = Math.min(1, spin + dt / 1.4);
      const bob = Math.sin(time * 1.4) * lineHeight * 0.07;
      can.position.lerp(rest.clone().setY(rest.y + bob), 1 - Math.exp(-dt * 3.2));
      can.scale.setScalar(THREE.MathUtils.lerp(can.scale.x, restScale, 1 - Math.exp(-dt * 4)));
      holder.setFromEuler(
        new THREE.Euler(
          -0.08 + (light.y - 0.5) * 0.25,
          tilt * 1.6 + (1 - ease(spin)) * Math.PI * 2 + Math.sin(time * 0.6) * 0.18,
          -0.22 + Math.sin(time * 0.9) * 0.05,
        ),
      );
      can.quaternion.slerp(holder, 1 - Math.exp(-dt * 9));
    }
    can.updateMatrixWorld();

    // Particles: from the nozzle towards the point being painted.
    if (painting) {
      tip.copy(nozzleLocal).applyMatrix4(can.matrixWorld);
      const aim = world(head.x, head.y, 0);
      const color = colorOf(head.line.color);
      const flight = 0.16;
      for (let k = 0; k < 22; k++) {
        const i = next++ % PARTICLES;
        const spread = head.h * 0.42;
        const r = spread * Math.sqrt(Math.random()) * (Math.random() < 0.08 ? 2.4 : 1);
        const a = Math.random() * Math.PI * 2;
        position.set([tip.x, tip.y, tip.z], i * 3);
        velocity.set(
          [
            (aim.x + Math.cos(a) * r - tip.x) / flight,
            (aim.y + Math.sin(a) * r - tip.y) / flight,
            (aim.z - tip.z) / flight,
          ],
          i * 3,
        );
        tint.set([color.r, color.g, color.b], i * 3);
        size[i] = rand(1.2, 4.2);
        life[i] = flight * rand(0.85, 1.15);
        alpha[i] = rand(0.35, 0.95);
      }
    }
    for (let i = 0; i < PARTICLES; i++) {
      if (life[i] > 0) {
        life[i] -= dt;
        position[i * 3] += velocity[i * 3] * dt;
        position[i * 3 + 1] += velocity[i * 3 + 1] * dt;
        position[i * 3 + 2] = Math.max(1, position[i * 3 + 2] + velocity[i * 3 + 2] * dt);
        if (life[i] <= 0) {
          // Some droplets stay on the wall as overspray; the rest vanish.
          velocity.fill(0, i * 3, i * 3 + 3);
          if (Math.random() < 0.8) alpha[i] = 0;
          else {
            size[i] = rand(0.8, 2.4);
            alpha[i] *= 0.6;
          }
        }
      }
    }
    for (const name of ["position", "tint", "size", "alpha"]) dots.attributes[name].needsUpdate = true;

    renderer.render(scene, camera);
  }

  // Render only while the hero is on screen and the tab is visible.
  let onScreen = true;
  const run = () => {
    previous = 0;
    renderer.setAnimationLoop(onScreen && !document.hidden ? frame : null);
  };
  const observer = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    run();
  });
  observer.observe(canvas);
  document.addEventListener("visibilitychange", run);
  const lost = (e: Event) => {
    e.preventDefault();
    renderer.setAnimationLoop(null);
    onLost();
  };
  canvas.addEventListener("webglcontextlost", lost);
  run();

  return {
    dispose() {
      renderer.setAnimationLoop(null);
      observer.disconnect();
      document.removeEventListener("visibilitychange", run);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("click", onClick);
      canvas.removeEventListener("webglcontextlost", lost);
      scene.traverse((object) => {
        const mesh = object as THREE.Mesh;
        mesh.geometry?.dispose();
        const material = mesh.material as (THREE.Material & { map?: THREE.Texture }) | undefined;
        material?.map?.dispose();
        (material as THREE.MeshStandardMaterial | undefined)?.roughnessMap?.dispose();
        material?.dispose();
      });
      inkMap.dispose();
      maskMap.dispose();
      environment.dispose();
      pmrem.dispose();
      renderer.dispose();
      // Free the GPU context now: browsers allow only a handful at a time.
      renderer.forceContextLoss();
    },
  };
}
