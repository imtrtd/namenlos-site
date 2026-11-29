/**
 * A battered graffiti spray can, built and textured in code (no downloaded assets).
 * 1 unit tall, centred on its middle, nozzle pointing along -x.
 */
import * as THREE from "three";

const W = 2048;
const H = 1024;
const YELLOW = "#f5c518";
const PINK = "#ff2d6f";
const PAPER = "#e9e2d0";

/** Fonts used on the label; await these before building the can. */
export const CAN_FONTS = ['400 120px "Rubik Spray Paint"', '400 80px "Permanent Marker"', "700 80px Oswald"];

/** Repeatable pseudo-random numbers, so the can looks the same on every visit. */
function seeded(seed: number) {
  return (a = 0, b = 1) => {
    seed = (seed * 16807) % 2147483647;
    return a + ((seed - 1) / 2147483646) * (b - a);
  };
}

function canvas2d(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!] as const;
}

/** Paint running down from `y`, as wet streaks with a drop at the end. */
function drips(g: CanvasRenderingContext2D, rnd: ReturnType<typeof seeded>, color: string, y: number, count: number) {
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(0, 0);
  for (let x = 0; x <= W; x += 32) g.lineTo(x, y + rnd(-18, 18));
  g.lineTo(W, 0);
  g.fill();
  for (let i = 0; i < count; i++) {
    const x = rnd(0, W);
    const width = rnd(10, 30);
    const length = rnd(40, 330);
    g.beginPath();
    g.roundRect(x - width / 2, y - 24, width, length, width / 2);
    g.arc(x, y - 24 + length, width * 0.68, 0, Math.PI * 2);
    g.fill();
  }
}

function star(g: CanvasRenderingContext2D, x: number, y: number, outer: number, inner: number, points: number) {
  g.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 ? inner : outer;
    const a = (i / (points * 2)) * Math.PI * 2;
    g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  g.closePath();
  g.fill();
}

function anarchy(g: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  g.save();
  g.translate(x, y);
  g.rotate(-0.12);
  g.strokeStyle = color;
  g.lineCap = "round";
  g.lineWidth = r * 0.15;
  g.beginPath();
  g.arc(0, 0, r, 0.15, Math.PI * 2.05);
  g.moveTo(-r * 0.72, r * 0.95);
  g.lineTo(r * 0.04, -r * 1.18);
  g.lineTo(r * 0.7, r * 0.92);
  g.moveTo(-r * 0.92, r * 0.22);
  g.lineTo(r * 0.98, r * 0.1);
  g.stroke();
  g.restore();
}

/** The front of the can is at x = W / 4, the back at 3W / 4. */
function labelTexture() {
  const rnd = seeded(1977);
  const [c, g] = canvas2d(W, H);
  g.fillStyle = "#0d0d0d";
  g.fillRect(0, 0, W, H);

  // Xerox noise on the black wrapper.
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = `rgba(255,255,255,${rnd(0.02, 0.12)})`;
    g.fillRect(rnd(0, W), rnd(0, H), rnd(1, 4), rnd(1, 4));
  }

  // Hazard tape at the bottom.
  g.save();
  g.beginPath();
  g.rect(0, H - 110, W, 110);
  g.clip();
  g.fillStyle = YELLOW;
  g.fillRect(0, H - 110, W, 110);
  g.fillStyle = "#0d0d0d";
  for (let x = -120; x < W + 120; x += 128) {
    g.beginPath();
    g.moveTo(x, H);
    g.lineTo(x + 64, H);
    g.lineTo(x + 174, H - 110);
    g.lineTo(x + 110, H - 110);
    g.fill();
  }
  g.restore();

  for (const front of [W * 0.25, W * 0.75]) {
    // Torn paper patch carrying the name.
    g.save();
    g.translate(front, 520);
    g.rotate(-0.07);
    g.fillStyle = PAPER;
    g.beginPath();
    for (let x = -390; x <= 390; x += 30) g.lineTo(x, -150 + rnd(-16, 16));
    for (let x = 390; x >= -390; x -= 30) g.lineTo(x, 150 + rnd(-16, 16));
    g.fill();
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillStyle = "#0d0d0d";
    g.font = '400 132px "Rubik Spray Paint", Oswald, sans-serif';
    g.fillText("NAMENLOS", 0, -38);
    g.font = '400 66px "Permanent Marker", cursive';
    g.fillStyle = PINK;
    g.fillText("use the pain", 0, 78);
    g.restore();

    // Masking tape over the corners of the patch.
    g.fillStyle = "rgba(214,196,140,0.85)";
    for (const [dx, dy, a] of [[-350, 375, -0.6], [355, 650, -0.5]]) {
      g.save();
      g.translate(front + dx, dy);
      g.rotate(a);
      g.fillRect(-80, -28, 160, 56);
      g.restore();
    }
  }

  anarchy(g, W * 0.25 + 250, 775, 92, PINK);
  anarchy(g, W * 0.75 - 260, 265, 80, YELLOW);

  // Price-gun star sticker.
  g.fillStyle = YELLOW;
  star(g, W * 0.25 - 270, 765, 112, 84, 16);
  g.fillStyle = "#0d0d0d";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = "700 62px Oswald, sans-serif";
  g.fillText("NO", W * 0.25 - 270, 736);
  g.fillText("RULES", W * 0.25 - 270, 798);

  g.font = "700 58px Oswald, sans-serif";
  g.fillStyle = PAPER;
  for (const x of [W * 0.5, 0, W]) {
    g.save();
    g.translate(x, 520);
    g.rotate(-Math.PI / 2);
    g.fillText("CUSTOM ONLY · NÜRNBERG · 400 ML", 0, 0);
    g.restore();
  }

  // Paint that ran over the top while it was being used.
  drips(g, rnd, YELLOW, 70, 16);
  drips(g, rnd, PINK, 26, 7);

  // Scratches down to the metal.
  for (let i = 0; i < 150; i++) {
    g.strokeStyle = `rgba(225,228,235,${rnd(0.12, 0.6)})`;
    g.lineWidth = rnd(0.6, 3);
    const x = rnd(0, W);
    const y = rnd(0, H);
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + rnd(-70, 70), y + rnd(-22, 22));
    g.stroke();
  }

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** Brushed, smudged steel: varies how sharply the metal reflects. */
function roughnessTexture() {
  const rnd = seeded(42);
  const [c, g] = canvas2d(512, 512);
  g.fillStyle = "#5c5c5c";
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1400; i++) {
    const v = Math.floor(rnd(50, 190));
    g.fillStyle = `rgba(${v},${v},${v},0.35)`;
    g.fillRect(rnd(0, 512), rnd(0, 512), rnd(20, 160), 1);
  }
  for (let i = 0; i < 60; i++) {
    g.fillStyle = `rgba(200,200,200,${rnd(0.1, 0.4)})`;
    g.beginPath();
    g.arc(rnd(0, 512), rnd(0, 512), rnd(3, 30), 0, Math.PI * 2);
    g.fill();
  }
  return new THREE.CanvasTexture(c);
}

const lathe = (points: number[][], material: THREE.Material) =>
  new THREE.Mesh(new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), 72), material);

export function buildCan() {
  const can = new THREE.Group();
  const rough = roughnessTexture();
  const steel = new THREE.MeshStandardMaterial({ color: 0xc4c8cc, metalness: 1, roughness: 0.7, roughnessMap: rough });
  const darkSteel = new THREE.MeshStandardMaterial({ color: 0x777b80, metalness: 1, roughness: 0.45 });
  const R = 0.2;

  // Body with rolled seams at the bottom and shoulder, and a domed top.
  const body = lathe(
    [
      [0, 0.03], [0.1, 0.024], [0.172, 0], [0.194, 0], [0.208, 0.012], [0.208, 0.028], [R, 0.042],
      [R, 0.708], [0.209, 0.72], [0.209, 0.738], [0.196, 0.748], [0.192, 0.756], [0.18, 0.79],
      [0.15, 0.825], [0.112, 0.848], [0.094, 0.854],
    ],
    steel,
  );
  // Crimped valve cup sitting in the dome.
  const cup = lathe(
    [[0.094, 0.854], [0.096, 0.866], [0.088, 0.874], [0.076, 0.87], [0.068, 0.856], [0.03, 0.858], [0.024, 0.878], [0, 0.88]],
    darkSteel,
  );
  const label = new THREE.Mesh(
    new THREE.CylinderGeometry(R + 0.0025, R + 0.0025, 0.646, 72, 1, true),
    new THREE.MeshPhysicalMaterial({
      map: labelTexture(),
      metalness: 0.15,
      roughness: 0.46,
      clearcoat: 0.6,
      clearcoatRoughness: 0.3,
      envMapIntensity: 0.65,
    }),
  );
  label.position.y = 0.375;
  // Texture column W/4 (the front) sits at +x of the cylinder; turn it to face the camera.
  label.rotation.y = -Math.PI / 2;

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.035, 20), darkSteel);
  stem.position.y = 0.895;
  // Fat cap: the wide pink actuator graffiti writers use.
  const capMaterial = new THREE.MeshPhysicalMaterial({ color: 0xff2d6f, roughness: 0.34, clearcoat: 0.7 });
  const cap = lathe(
    [[0, 0.91], [0.046, 0.91], [0.05, 0.917], [0.044, 0.926], [0.042, 0.968], [0.052, 0.976], [0.052, 0.992], [0.04, 1.002], [0, 1.004]],
    capMaterial,
  );
  const spout = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.019, 0.03, 20),
    new THREE.MeshStandardMaterial({ color: 0xf2f2f2, roughness: 0.5 }),
  );
  spout.rotation.z = Math.PI / 2;
  spout.position.set(-0.052, 0.957, 0);
  const hole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.006, 0.006, 0.004, 12),
    new THREE.MeshBasicMaterial({ color: 0x050505 }),
  );
  hole.rotation.z = Math.PI / 2;
  hole.position.set(-0.068, 0.957, 0);

  can.add(body, cup, label, stem, cap, spout, hole);
  for (const part of can.children) part.position.y -= 0.5;
  return { can, nozzle: new THREE.Vector3(-0.07, 0.457, 0) };
}
