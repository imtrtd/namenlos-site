import { useEffect, useRef, type ReactNode } from "react";

/**
 * Reveals its heading as if painted with a spray can. The real text stays in the
 * DOM (search engines, screen readers); a canvas on top paints it in, then keeps
 * only the overspray and drips. Visitors who prefer reduced motion, or have no
 * JavaScript, simply see the text.
 */

/** Room around the text for overspray and drips, in CSS pixels. */
const PAD = 48;
const DURATION = 2600;

type Glyph = { char: string; x: number; y: number; color: string };
type Line = { left: number; right: number; top: number; bottom: number; color: string };

function measure(root: HTMLElement) {
  const origin = root.getBoundingClientRect();
  const glyphs: Glyph[] = [];
  const lines: Line[] = [];
  const probe = document.createElement("canvas").getContext("2d")!;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  let font = "";

  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const style = getComputedStyle(node.parentElement!);
    const upper = style.textTransform === "uppercase";
    font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    probe.font = font;
    const m = probe.measureText("H");
    const content = m.fontBoundingBoxAscent + m.fontBoundingBoxDescent;
    const value = node.textContent ?? "";

    for (let i = 0; i < value.length; i++) {
      if (!value[i].trim()) continue;
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const r = range.getBoundingClientRect();
      if (!r.width) continue;
      const x = r.left - origin.left + PAD;
      const top = r.top - origin.top + PAD;
      const baseline = top + r.height * (m.fontBoundingBoxAscent / content);
      const char = upper ? value[i].toUpperCase() : value[i];
      glyphs.push({ char, x, y: baseline, color: style.color });

      // Group letters into visual lines; the spray sweeps them one by one.
      const capTop = baseline - m.actualBoundingBoxAscent;
      const line = lines.find((l) => Math.abs(l.bottom - baseline) < 4);
      if (line) {
        line.left = Math.min(line.left, x);
        line.right = Math.max(line.right, x + r.width);
      } else {
        lines.push({ left: x, right: x + r.width, top: capTop, bottom: baseline, color: style.color });
      }
    }
  }
  return { glyphs, lines, font, width: origin.width + PAD * 2, height: origin.height + PAD * 2 };
}

function makeLayer(width: number, height: number, dpr: number) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(width * dpr);
  canvas.height = Math.ceil(height * dpr);
  const ctx = canvas.getContext("2d")!;
  ctx.scale(dpr, dpr);
  return { canvas, ctx };
}

/** Soft round dab used for the paint coverage mask. */
function makeDab() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(0,0,0,0.55)");
  g.addColorStop(0.6, "rgba(0,0,0,0.25)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return c;
}

function paint(root: HTMLElement, canvas: HTMLCanvasElement, done: () => void) {
  const { glyphs, lines, font, width, height } = measure(root);
  if (!glyphs.length) {
    done();
    return () => {};
  }
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.ceil(width * dpr);
  canvas.height = Math.ceil(height * dpr);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  const out = canvas.getContext("2d")!;

  const text = makeLayer(width, height, dpr);
  text.ctx.font = font;
  text.ctx.textBaseline = "alphabetic";
  for (const g of glyphs) {
    text.ctx.fillStyle = g.color;
    text.ctx.fillText(g.char, g.x, g.y);
  }
  const mask = makeLayer(width, height, dpr);
  const mist = makeLayer(width, height, dpr); // overspray and drips stay afterwards
  const dab = makeDab();

  const widths = lines.map((l) => l.right - l.left);
  const total = widths.reduce((a, b) => a + b, 0);

  /** Nozzle position at progress 0..1 across all lines. */
  const nozzle = (p: number) => {
    let at = p * total;
    let i = 0;
    while (i < lines.length - 1 && at > widths[i]) at -= widths[i++];
    const line = lines[i];
    const h = line.bottom - line.top;
    const wave = Math.sin((at / (h * 0.42)) * Math.PI);
    return { x: line.left + at, y: line.top + h * (0.5 + 0.42 * wave), h, line };
  };

  // Drips start under some letters once the nozzle has passed them.
  const drips = lines.flatMap((line) => {
    const h = line.bottom - line.top;
    const count = Math.max(1, Math.round((line.right - line.left) / (h * 2.2)));
    const own = glyphs.filter((g) => Math.abs(g.y - line.bottom) < 4);
    return Array.from({ length: count }, () => {
      const g = own[Math.floor(Math.random() * own.length)];
      return {
        x: g.x + h * (0.08 + Math.random() * 0.12),
        y: g.y - 2,
        length: h * (0.18 + Math.random() * 0.4),
        width: Math.max(1.5, h * (0.018 + Math.random() * 0.018)),
        color: g.color,
        line,
        grown: 0,
        started: false,
      };
    });
  });

  let frame = 0;
  let start = 0;
  let last = 0;
  const step = (now: number) => {
    start ||= now;
    const p = Math.min(1, (now - start) / DURATION);

    // Move the nozzle in small steps so the stroke has no gaps.
    const stamps = Math.max(1, Math.ceil(((p - last) * total) / 2));
    for (let i = 1; i <= stamps; i++) {
      const n = nozzle(last + ((p - last) * i) / stamps);
      const radius = n.h * 0.34;
      // Tight line spacing: keep this stroke from revealing the neighbouring line.
      mask.ctx.save();
      mask.ctx.beginPath();
      mask.ctx.rect(0, n.line.top - n.h * 0.07, width, n.h * 1.12);
      mask.ctx.clip();
      mask.ctx.drawImage(dab, n.x - radius, n.y - radius, radius * 2, radius * 2);
      mask.ctx.restore();
      mist.ctx.fillStyle = n.line.color;
      for (let s = 0; s < 2; s++) {
        const angle = Math.random() * Math.PI * 2;
        const dist = radius * (0.5 + Math.random() * Math.random() * 1.4);
        mist.ctx.globalAlpha = 0.12 + Math.random() * 0.35;
        mist.ctx.beginPath();
        mist.ctx.arc(
          n.x + Math.cos(angle) * dist,
          n.y + Math.sin(angle) * dist,
          0.4 + Math.random() * 1.1,
          0,
          Math.PI * 2,
        );
        mist.ctx.fill();
      }
    }
    mist.ctx.globalAlpha = 1;
    const head = nozzle(p);

    let dripping = false;
    for (const d of drips) {
      d.started ||= p === 1 || d.line.bottom < head.line.bottom || (d.line === head.line && head.x > d.x);
      if (!d.started || d.grown >= d.length) continue;
      dripping = true;
      const next = Math.min(d.length, d.grown + 0.25 + (d.length - d.grown) * 0.025);
      mist.ctx.fillStyle = d.color;
      mist.ctx.fillRect(d.x - d.width / 2, d.y + d.grown, d.width, next - d.grown + 0.5);
      if (next >= d.length) {
        mist.ctx.beginPath();
        mist.ctx.arc(d.x, d.y + next, d.width * 0.85, 0, Math.PI * 2);
        mist.ctx.fill();
      }
      d.grown = next;
    }

    out.setTransform(1, 0, 0, 1, 0, 0);
    out.clearRect(0, 0, canvas.width, canvas.height);
    if (p < 1) {
      out.drawImage(text.canvas, 0, 0);
      out.globalCompositeOperation = "destination-in";
      out.drawImage(mask.canvas, 0, 0);
      out.globalCompositeOperation = "source-over";
    } else {
      done(); // the real text takes over; the canvas keeps overspray and drips
    }
    out.drawImage(mist.canvas, 0, 0);

    // The spray cloud at the nozzle.
    if (p < 1) {
      out.scale(dpr, dpr);
      out.fillStyle = head.line.color;
      for (let i = 0; i < 70; i++) {
        const angle = Math.random() * Math.PI * 2;
        const dist = head.h * 0.4 * Math.sqrt(Math.random());
        out.globalAlpha = 0.25 + Math.random() * 0.5;
        out.fillRect(head.x + Math.cos(angle) * dist, head.y + Math.sin(angle) * dist, 1.4, 1.4);
      }
      out.globalAlpha = 1;
    }

    last = p;
    if (p < 1 || dripping) frame = requestAnimationFrame(step);
  };
  frame = requestAnimationFrame(step);
  return () => cancelAnimationFrame(frame);
}

export function SprayTitle({
  text,
  className,
  children,
}: {
  /** The words shown; repainting happens when they change (language, edit). */
  text: string;
  className?: string;
  children: ReactNode;
}) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const title = titleRef.current;
    const canvas = canvasRef.current;
    if (!title || !canvas) return;
    const reveal = () => {
      title.dataset.spray = "done";
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      reveal();
      return;
    }
    title.dataset.spray = "painting";
    let stop = () => {};
    let cancelled = false;
    const clear = () => canvas.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);

    void document.fonts.ready.then(() => {
      if (!cancelled) stop = paint(title, canvas, reveal);
    });

    // The paint was placed for this layout: after a width change just show the text.
    let width = title.clientWidth;
    const onResize = () => {
      if (title.clientWidth === width) return;
      width = title.clientWidth;
      stop();
      clear();
      reveal();
    };
    window.addEventListener("resize", onResize);
    return () => {
      cancelled = true;
      stop();
      clear();
      window.removeEventListener("resize", onResize);
    };
  }, [text]);

  return (
    <div className="relative">
      <h1 ref={titleRef} className={`spray-title ${className ?? ""}`}>
        {children}
      </h1>
      <canvas
        ref={canvasRef}
        aria-hidden
        className="pointer-events-none absolute"
        style={{ left: -PAD, top: -PAD }}
        width={0}
        height={0}
      />
    </div>
  );
}
