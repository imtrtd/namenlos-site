/**
 * WebGL hero: the heading appears as if sprayed onto the wall, stroke by stroke,
 * with overspray and drips. No can, no visible stream: only the paint.
 * Loaded on demand (see components/spray-title.tsx).
 *
 * World units are CSS pixels on the z = 0 plane, with the origin at the centre
 * of the canvas, so the painted letters line up with the real DOM text.
 */
import * as THREE from "three";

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
/** After the last stroke, the coat evens out over this time. */
const SETTLE_SECONDS = 0.7;
/** Fresh paint dries from glossy to satin over about this time. */
const DRY_SECONDS = 1.6;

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

// Spray paint on a wall: the letters build up from speckled mist to solid
// paint, with a rough edge and a ring of overspray specks around them. Fresh
// paint has a wet sheen that dries to satin.
const PAINT_FRAGMENT = /* glsl */ `
  uniform sampler2D uText;
  uniform sampler2D uMask;
  uniform vec2 uTexel;
  uniform vec2 uLight;
  uniform float uRatio;
  uniform float uDone;
  uniform float uWet;
  varying vec2 vUv;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
               mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
  // Letters averaged over a ring of radius r CSS pixels: premultiplied colour and alpha.
  vec4 ring(vec2 uv, float r, float turn) {
    vec4 sum = vec4(0.0);
    for (int i = 0; i < 8; i++) {
      float a = float(i) * 0.7853982 + turn;
      vec4 t = texture2D(uText, uv + vec2(cos(a), sin(a)) * uTexel * r * uRatio);
      sum += vec4(t.rgb * t.a, t.a);
    }
    return sum / 8.0;
  }
  void main() {
    vec4 tex = texture2D(uText, vUv);
    vec2 px = gl_FragCoord.xy / uRatio;
    float fine = hash(floor(px));
    float fine2 = hash(floor(px * 1.7) + 17.0);
    float grain = noise(px * 0.08) * 0.6 + noise(px * 0.5) * 0.4;
    float density = max(texture2D(uMask, vUv).a + (grain - 0.5) * 0.25, uDone);

    // Body: soft, slightly ragged edge; thin coats look speckled.
    float turn = fine * 6.2831853;
    vec4 near = ring(vUv, 1.6, turn);
    float soft = mix(tex.a, near.a, 0.5);
    float edge = smoothstep(0.25, 0.75, soft + (fine - 0.5) * 0.35 + (grain - 0.5) * 0.2);
    float body = edge * clamp(density * 1.7 - fine2 * 0.7, 0.0, 1.0);

    // Overspray: faint mist and fine specks fading away from the letters.
    // Several rings, weaker further out, so the mist fades instead of ending in a line.
    vec4 halo = vec4(0.0);
    for (int k = 0; k < 4; k++) {
      float f = float(k);
      halo += ring(vUv, 3.5 + f * 3.5, turn + f) * (1.0 - f * 0.22);
    }
    halo /= 2.68;
    float around = halo.a * (1.0 - edge) * min(density * 1.4, 1.0);
    float spray = clamp(around * 0.14 + step(1.0 - around * 0.6, fine2) * 0.6, 0.0, 1.0);

    vec3 base = tex.a > 0.01 ? tex.rgb
      : near.a > 0.001 ? near.rgb / near.a
      : halo.rgb / max(halo.a, 0.0001);

    // Thin paint: a gentle relief, darker where the coat is heavier.
    float d = 1.5 * uRatio;
    vec2 grad = vec2(
      texture2D(uText, vUv + vec2(uTexel.x * d, 0)).a - texture2D(uText, vUv - vec2(uTexel.x * d, 0)).a,
      texture2D(uText, vUv + vec2(0, uTexel.y * d)).a - texture2D(uText, vUv - vec2(0, uTexel.y * d)).a
    );
    vec3 normal = normalize(vec3(-grad * 0.6 + (grain - 0.5) * 0.15, 1.0));
    vec3 light = normalize(vec3((uLight - vUv) * vec2(1.6, 1.0), 0.7));
    float diffuse = max(dot(normal, light), 0.0);
    float spec = pow(max(dot(normal, normalize(light + vec3(0, 0, 1))), 0.0), 24.0);
    vec3 paint = base * (0.84 + 0.2 * diffuse) * (0.93 + 0.07 * grain)
      + vec3(spec * (0.05 + 0.35 * uWet) * body);

    gl_FragColor = vec4(paint, max(body, spray * (1.0 - body)));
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
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true });
  renderer.setPixelRatio(ratio);
  renderer.setSize(width, height);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-width / 2, width / 2, height / 2, -height / 2, -1, 1);

  // Letters and drips are drawn on one 2D canvas; where paint has landed, on another.
  const ink = layer(width, height, ratio);
  const drawLetters = () => {
    ink.ctx.font = font;
    ink.ctx.textBaseline = "alphabetic";
    for (const g of glyphs) {
      ink.ctx.fillStyle = g.color;
      ink.ctx.fillText(g.char, g.x, g.y);
    }
  };
  drawLetters();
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
      uDone: { value: repaint ? 0 : 1 },
      uWet: { value: repaint ? 1 : 0 },
    },
    vertexShader: PAINT_VERTEX,
    fragmentShader: PAINT_FRAGMENT,
    transparent: true,
    depthWrite: false,
  });
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(width, height), paintMaterial);
  scene.add(wall);

  // The invisible nozzle zigzags along each line, left to right, top to bottom.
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

  // A light dab: the coat builds up over several passes.
  const dab = softDisc(64, [[0, 0.32], [0.55, 0.14], [1, 0]]);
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
  // A drip thins as it runs, with a bead of paint at its end.
  const drip = (d: (typeof drips)[number], from: number, to: number) => {
    for (const g of [ink.ctx, mask.ctx]) {
      g.fillStyle = d.color;
      for (let y = from; y < to; y += 1) {
        const w = d.width * (1 - (y / d.length) * 0.45);
        g.fillRect(d.x - w / 2, d.y + y, w, 1.5);
      }
      g.beginPath();
      g.arc(d.x, d.y + to, d.width * 0.62, 0, Math.PI * 2);
      g.fill();
    }
  };

  let progress = repaint ? 0 : 1;
  let settle = repaint ? 0 : 1;
  let dry = repaint ? 0 : DRY_SECONDS;
  if (!repaint) {
    mask.ctx.fillStyle = "#000";
    mask.ctx.fillRect(0, 0, width, height);
    for (const d of drips) drip(d, 0, (d.grown = d.length));
  }
  maskMap.needsUpdate = true;
  inkMap.needsUpdate = true;

  // The sheen follows the pointer a little.
  const pointer = new THREE.Vector2(0.22, 1.05);
  const light = pointer.clone();
  const onPointer = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    pointer.set((e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height);
  };
  window.addEventListener("pointermove", onPointer, { passive: true });

  let previous = 0;
  let fresh = true;

  function frame(now: number) {
    const dt = previous ? Math.min(0.05, (now - previous) / 1000) : 0.016;
    previous = now;
    const painting = progress < 1;
    let dirty = false;

    if (painting) {
      const from = progress;
      progress = Math.min(1, progress + dt / PAINT_SECONDS);
      const stamps = Math.max(1, Math.ceil(((progress - from) * total) / 3));
      for (let i = 1; i <= stamps; i++) {
        const n = nozzleAt(from + ((progress - from) * i) / stamps);
        // A hand is never perfectly steady.
        const radius = n.h * rand(0.32, 0.4);
        const x = n.x + rand(-1, 1) * n.h * 0.03;
        const y = n.y + rand(-1, 1) * n.h * 0.03;
        mask.ctx.save();
        mask.ctx.beginPath();
        mask.ctx.rect(0, n.line.top - n.h * 0.12, width, n.h * 1.24);
        mask.ctx.clip();
        mask.ctx.drawImage(dab, x - radius, y - radius, radius * 2, radius * 2);
        mask.ctx.restore();
      }
      dirty = true;
    } else if (settle < 1) {
      dirty = true;
      settle = Math.min(1, settle + dt / SETTLE_SECONDS);
    }

    const head = nozzleAt(progress);
    for (const d of drips) {
      const passed =
        progress === 1 || d.line.bottom < head.line.bottom || (d.line === head.line && head.x > d.x);
      if (!passed || d.grown >= d.length) continue;
      const to = Math.min(d.length, d.grown + (6 + (d.length - d.grown) * 1.2) * dt);
      drip(d, d.grown, to);
      d.grown = to;
      dirty = true;
      inkMap.needsUpdate = true;
    }
    if (dirty) maskMap.needsUpdate = true;

    const drying = !painting && dry < DRY_SECONDS;
    if (!painting) dry = Math.min(DRY_SECONDS, dry + dt);
    const still = light.distanceToSquared(pointer) < 1e-6;
    // Nothing changes: keep the last picture and save the battery.
    if (!fresh && !painting && !dirty && !drying && still) return;
    fresh = false;
    light.lerp(pointer, 1 - Math.exp(-dt * 5));
    const u = paintMaterial.uniforms;
    u.uLight.value.copy(light);
    u.uDone.value = ease(settle);
    u.uWet.value = 1 - ease(dry / DRY_SECONDS);

    renderer.render(scene, camera);
  }

  // Render only while the hero is on screen and the tab is visible.
  let onScreen = true;
  const run = () => {
    previous = 0;
    fresh = true;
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
      canvas.removeEventListener("webglcontextlost", lost);
      wall.geometry.dispose();
      paintMaterial.dispose();
      inkMap.dispose();
      maskMap.dispose();
      renderer.dispose();
      // Free the GPU context now: browsers allow only a handful at a time.
      renderer.forceContextLoss();
    },
  };
}
