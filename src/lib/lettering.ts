/** Lettering Lab: font catalog and canvas renderer. */

export type Category = "gothic" | "script" | "block" | "stencil" | "serif" | "grunge";

export type LetteringFont = {
  family: string;
  category: Category;
  /** Font ships Cyrillic glyphs; without them the browser would silently swap the font. */
  cyr: boolean;
  weight: number;
};

const f = (
  family: string,
  category: Category,
  cyr: boolean,
  weight = 400,
): LetteringFont => ({ family, category, cyr, weight });

// Generated from the files in public/fonts; `cyr` was checked against each font's glyph table.
export const FONTS: LetteringFont[] = [
  f("UnifrakturMaguntia", "gothic", false),
  f("UnifrakturCook", "gothic", false, 700),
  f("Pirata One", "gothic", false),
  f("Grenze Gotisch", "gothic", false, 700),
  f("Germania One", "gothic", false),
  f("New Rocker", "gothic", false),
  f("MedievalSharp", "gothic", false),
  f("Uncial Antiqua", "gothic", false),
  f("Almendra", "gothic", false, 700),
  f("Eagle Lake", "gothic", false),
  f("Jim Nightshade", "gothic", false),
  f("Fondamento", "gothic", false),
  f("IM Fell English SC", "gothic", false),
  f("Ruslan Display", "gothic", true),
  f("Ponomar", "gothic", true),
  f("Triodion", "gothic", false),
  f("Kurale", "gothic", true),
  f("Great Vibes", "script", true),
  f("Marck Script", "script", true),
  f("Bad Script", "script", true),
  f("Caveat", "script", true, 700),
  f("Lobster", "script", true),
  f("Comforter", "script", true),
  f("Comforter Brush", "script", true),
  f("Neucha", "script", true),
  f("Parisienne", "script", false),
  f("Pinyon Script", "script", false),
  f("Monsieur La Doulaise", "script", false),
  f("Italianno", "script", false),
  f("Mr Dafoe", "script", false),
  f("Yellowtail", "script", false),
  f("Sacramento", "script", false),
  f("Allura", "script", false),
  f("Alex Brush", "script", false),
  f("Tangerine", "script", false, 700),
  f("Kaushan Script", "script", false),
  f("Damion", "script", false),
  f("Herr Von Muellerhoff", "script", false),
  f("Mrs Saint Delafield", "script", false),
  f("Dancing Script", "script", false, 700),
  f("Satisfy", "script", false),
  f("Shantell Sans", "script", true, 700),
  f("Pattaya", "script", true),
  f("Lobster Two", "script", false, 700),
  f("Rochester", "script", false),
  f("Meddon", "script", false),
  f("Ruthie", "script", false),
  f("Petit Formal Script", "script", false),
  f("Style Script", "script", false),
  f("Lavishly Yours", "script", false),
  f("Birthstone", "script", false),
  f("Ms Madi", "script", false),
  f("Amatic SC", "script", true, 700),
  f("Oswald", "block", true, 700),
  f("Russo One", "block", true),
  f("Yanone Kaffeesatz", "block", true, 700),
  f("Tektur", "block", true, 700),
  f("Stalinist One", "block", true),
  f("Bebas Neue", "block", false),
  f("Anton", "block", false),
  f("Black Ops One", "stencil", false),
  f("Bungee", "block", false),
  f("Bungee Shade", "block", false),
  f("Teko", "block", false, 700),
  f("Staatliches", "block", false),
  f("Big Shoulders Display", "block", false, 900),
  f("Fjalla One", "block", false),
  f("Alfa Slab One", "block", false),
  f("Ultra", "block", false),
  f("Rubik Mono One", "block", true),
  f("Unbounded", "block", true, 800),
  f("Dela Gothic One", "block", true),
  f("Climate Crisis", "block", true),
  f("Wallpoet", "block", false),
  f("Faster One", "block", false),
  f("Monoton", "block", false),
  f("Audiowide", "block", false),
  f("Orbitron", "block", false, 800),
  f("Zen Dots", "block", false),
  f("Sofia Sans Extra Condensed", "block", true, 900),
  f("Six Caps", "block", false),
  f("Pathway Extreme", "block", false, 900),
  f("Cinzel", "serif", false, 700),
  f("Cinzel Decorative", "serif", false, 700),
  f("Forum", "serif", true),
  f("Cormorant Unicase", "serif", true, 700),
  f("Playfair Display", "serif", true, 700),
  f("Yeseva One", "serif", true),
  f("Special Elite", "serif", false),
  f("Cormorant Garamond", "serif", true, 700),
  f("Old Standard TT", "serif", true, 700),
  f("Prata", "serif", true),
  f("Abril Fatface", "serif", false),
  f("Spectral SC", "serif", true, 700),
  f("Marcellus SC", "serif", false),
  f("IM Fell DW Pica", "serif", false),
  f("EB Garamond", "serif", true, 700),
  f("Alice", "serif", true),
  f("Oranienbaum", "serif", true),
  f("Bellefair", "serif", false),
  f("Poiret One", "serif", true),
  f("Limelight", "serif", false),
  f("Courier Prime", "serif", false, 700),
  f("Rubik Wet Paint", "grunge", true),
  f("Rubik Spray Paint", "grunge", true),
  f("Rubik Burned", "grunge", true),
  f("Rubik Glitch", "grunge", true),
  f("Rubik Dirt", "grunge", true),
  f("Rubik Distressed", "grunge", true),
  f("Rubik Puddles", "grunge", true),
  f("Rubik Iso", "grunge", true),
  f("Rubik Moonrocks", "grunge", true),
  f("Rubik 80s Fade", "grunge", true),
  f("Rubik Gemstones", "grunge", true),
  f("Permanent Marker", "grunge", false),
  f("Metal Mania", "grunge", false),
  f("Nosifer", "grunge", false),
  f("Creepster", "grunge", false),
  f("Eater", "grunge", false),
  f("Butcherman", "grunge", false),
  f("Frijole", "grunge", false),
  f("Sedgwick Ave", "grunge", false),
  f("Sedgwick Ave Display", "grunge", false),
  f("Rock Salt", "grunge", false),
  f("Finger Paint", "grunge", false),
  f("Trade Winds", "grunge", false),
  f("Sancreek", "grunge", false),
  f("Rye", "grunge", false),
  f("Underdog", "grunge", true),
  f("Kelly Slab", "grunge", true),
  f("Road Rage", "grunge", false),
  f("Oi", "grunge", true),
  f("Protest Riot", "grunge", false),
  f("Protest Revolution", "grunge", false),
  f("Protest Strike", "grunge", false),
  f("Protest Guerrilla", "grunge", false),
  f("Jacquard 24", "grunge", false),
  f("Jacquarda Bastarda 9", "grunge", false),
  f("Rampart One", "grunge", false),
  f("Mystery Quest", "grunge", false),
  f("Akronim", "grunge", false),
  // Added Dec 2026.
  f("Fruktur", "gothic", false),
  f("Texturina", "gothic", false, 700),
  f("Jacquard 12", "gothic", false),
  f("Lancelot", "gothic", false),
  f("Kings", "gothic", false),
  f("Metamorphous", "gothic", false),
  f("Macondo", "gothic", false),
  f("Pacifico", "script", true),
  f("Pangolin", "script", true),
  f("Berkshire Swash", "script", false),
  f("Imperial Script", "script", false),
  f("Hurricane", "script", false),
  f("Licorice", "script", false),
  f("Whisper", "script", false),
  f("Water Brush", "script", false),
  f("Moon Dance", "script", false),
  f("Updock", "script", false),
  f("Ephesis", "script", false),
  f("Island Moments", "script", false),
  f("Babylonica", "script", false),
  f("Corinthia", "script", false, 700),
  f("Gochi Hand", "script", false),
  f("Ruge Boogie", "script", false),
  f("Days One", "block", true),
  f("Seymour One", "block", true),
  f("Press Start 2P", "block", true),
  f("Stick", "block", true),
  f("Sixtyfour", "block", false),
  f("Bungee Inline", "block", false),
  f("Big Shoulders Stencil Display", "stencil", false, 900),
  f("Stardos Stencil", "stencil", false, 700),
  f("Allerta Stencil", "stencil", false),
  f("Saira Stencil One", "stencil", false),
  f("Philosopher", "serif", true, 700),
  f("Podkova", "serif", true, 800),
  f("Gabriela", "serif", true),
  f("Rubik Beastly", "grunge", true),
  f("Rubik Broken Fax", "grunge", true),
  f("Rubik Doodle Shadow", "grunge", true),
  f("Rubik Glitch Pop", "grunge", true),
  f("Rubik Marker Hatch", "grunge", true),
  f("Rubik Microbe", "grunge", true),
  f("Rubik Scribble", "grunge", true),
  f("Rubik Storm", "grunge", true),
  f("Rubik Vinyl", "grunge", true),
  f("Knewave", "grunge", false),
  f("Jolly Lodger", "grunge", false),
  f("Smokum", "grunge", false),
  f("Fascinate", "grunge", false),
];

/** Self-hosted: no visitor data goes to a font CDN. */
export const FONTS_HREF = "/fonts/lettering.css";

export const hasCyrillic = (text: string) => /[Ѐ-ӿ]/.test(text);

export const FORMATS = {
  wide: { w: 1200, h: 640 },
  square: { w: 1000, h: 1000 },
  tall: { w: 800, h: 1200 },
} as const;

export type Format = keyof typeof FORMATS;
export type Look = "solid" | "outline" | "shadow";
export type Background = "black" | "white" | "wall" | "none";

export type RenderOptions = {
  text: string;
  font: LetteringFont;
  format: Format;
  /** Share of the canvas the lettering may fill, 0.4–1. */
  scale: number;
  /** Letter spacing as a share of the font size. */
  tracking: number;
  /** Arc, -1 (smile) to 1 (rainbow). */
  curve: number;
  /** Slant in degrees; positive leans right. */
  slant: number;
  look: Look;
  color: string;
  background: Background;
  upper: boolean;
  /** Black-on-white transfer sheet. */
  stencil: boolean;
  mirror: boolean;
  wall: HTMLImageElement | null;
};

export const cssFont = (font: LetteringFont, size: number) =>
  `${font.weight} ${size}px "${font.family}", "Oswald", sans-serif`;

function setSpacing(ctx: CanvasRenderingContext2D, px: number) {
  const c = ctx as CanvasRenderingContext2D & { letterSpacing?: string };
  if (typeof c.letterSpacing === "string") c.letterSpacing = `${px}px`;
}

/** Draws onto `canvas` at `ratio` times the format size (2 for export). */
export function renderLettering(canvas: HTMLCanvasElement, o: RenderOptions, ratio = 1) {
  const W = FORMATS[o.format].w * ratio;
  const H = FORMATS[o.format].h * ratio;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const background: Background = o.stencil ? "white" : o.background;
  if (background === "wall" && o.wall) {
    const k = Math.max(W / o.wall.width, H / o.wall.height);
    const w = o.wall.width * k;
    const h = o.wall.height * k;
    ctx.drawImage(o.wall, (W - w) / 2, (H - h) / 2, w, h);
    ctx.fillStyle = "rgba(5,5,5,0.45)";
    ctx.fillRect(0, 0, W, H);
  } else if (background !== "none") {
    ctx.fillStyle = background === "white" ? "#ffffff" : "#050505";
    ctx.fillRect(0, 0, W, H);
  }

  const raw = o.text.trim() ? o.text : "Namenlos";
  const lines = (o.upper ? raw.toUpperCase() : raw).split("\n").slice(0, 5);

  const layer = document.createElement("canvas");
  layer.width = W;
  layer.height = H;
  const l = layer.getContext("2d");
  if (!l) return;

  // Measure at a reference size, then scale so the longest line and the whole block fit.
  const BASE = 200;
  l.font = cssFont(o.font, BASE);
  setSpacing(l, o.tracking * BASE);
  const metrics = lines.map((line) => l.measureText(line || " "));
  const widest = Math.max(
    1,
    ...metrics.map((m) =>
      Math.max(m.width, m.actualBoundingBoxLeft + m.actualBoundingBoxRight),
    ),
  );
  const LINE = 1.2;
  const blockH = lines.length * BASE * LINE;
  const slantRoom = Math.abs(Math.tan((o.slant * Math.PI) / 180)) * blockH;
  const arc = H * 0.22 * o.curve;
  const fit = Math.min(
    (W * 0.88) / (widest + slantRoom),
    (H * 0.86 - Math.abs(arc)) / blockH,
  );
  const size = Math.max(8, BASE * fit * o.scale);

  const ink = o.stencil ? "#000000" : o.color;
  const look: Look = o.stencil && o.look === "shadow" ? "solid" : o.look;
  l.font = cssFont(o.font, size);
  setSpacing(l, o.tracking * size);
  l.textAlign = "center";
  l.textBaseline = "middle";
  l.lineJoin = "round";
  l.translate(W / 2, H / 2);
  l.transform(1, 0, -Math.tan((o.slant * Math.PI) / 180), 1, 0, 0);

  const top = (-(lines.length - 1) * size * LINE) / 2;
  lines.forEach((line, i) => {
    const y = top + i * size * LINE;
    if (look === "outline") {
      l.strokeStyle = ink;
      l.lineWidth = Math.max(1.5 * ratio, size / 70);
      l.strokeText(line, 0, y);
      return;
    }
    if (look === "shadow") {
      l.fillStyle = background === "white" ? "#9a9a9a" : "#6b6b6b";
      l.fillText(line, size * 0.05, y + size * 0.05);
    }
    l.fillStyle = ink;
    l.fillText(line, 0, y);
  });

  ctx.save();
  if (o.stencil && o.mirror) {
    ctx.translate(W, 0);
    ctx.scale(-1, 1);
  }
  if (!arc) {
    ctx.drawImage(layer, 0, 0);
  } else {
    // Bend the finished layer column by column, so connected scripts stay connected.
    const half = Math.max(1, (widest * (size / BASE)) / 2);
    const step = 2;
    for (let x = 0; x < W; x += step) {
      const u = Math.max(-1, Math.min(1, (x - W / 2) / half));
      ctx.drawImage(layer, x, 0, step, H, x, arc * (u * u - 0.5), step, H);
    }
  }
  ctx.restore();
}
