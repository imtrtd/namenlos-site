import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Glyph, HeroScene, Layout, Line } from "@/lib/hero-scene";

/**
 * Hero heading painted by a 3D spray can (WebGL, loaded on demand). The real
 * text stays in the DOM for search engines and screen readers. Visitors without
 * WebGL, on data saver, on weak devices or preferring reduced motion see it as is.
 */

/** Room around the heading for the can, overspray and drips, in CSS pixels. */
const PAD = 90;
/** If the 3D scene is not running by then, show the text and skip the painting. */
const PATIENCE_MS = 2200;

function measure(root: HTMLElement): Layout {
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

function canRender3d() {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  if (nav.connection?.saveData || (nav.deviceMemory && nav.deviceMemory < 4)) return false;
  return Boolean(document.createElement("canvas").getContext("webgl2"));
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
  const holderRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const painted = useRef("");

  // Rebuild after a real width change (rotation, window resize).
  useEffect(() => {
    let timer = 0;
    const read = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setWidth(titleRef.current?.clientWidth ?? 0), 160);
    };
    setWidth(titleRef.current?.clientWidth ?? 0);
    window.addEventListener("resize", read);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("resize", read);
    };
  }, []);

  useEffect(() => {
    const title = titleRef.current;
    const holder = holderRef.current;
    if (!title || !holder || !width) return;
    const show = () => {
      title.dataset.spray = "done";
    };
    if (!canRender3d()) {
      show();
      return;
    }
    // Paint once per text; a resize only rebuilds the finished picture.
    let repaint = painted.current !== text;
    if (repaint) title.dataset.spray = "painting";
    const patience = window.setTimeout(() => {
      repaint = false;
      show();
    }, PATIENCE_MS);
    let scene: HeroScene | null = null;
    let cancelled = false;
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.className = "pointer-events-none absolute z-20";
    canvas.style.left = canvas.style.top = `${-PAD}px`;

    void import("@/lib/hero-scene")
      .then(async (module) => {
        // The can's label is drawn with these fonts.
        await Promise.all(module.CAN_FONTS.map((f) => document.fonts.load(f).catch(() => [])));
        await document.fonts.ready;
        return module;
      })
      .then(({ createHeroScene }) => {
        if (cancelled) return;
        const layout = measure(title);
        if (!layout.glyphs.length) return show();
        holder.appendChild(canvas);
        scene = createHeroScene(canvas, layout, {
          repaint,
          onLost: () => {
            canvas.remove();
            show();
          },
        });
        window.clearTimeout(patience);
        painted.current = text;
        // The WebGL letters replace the flat ones for as long as the scene lives.
        title.dataset.spray = "gl";
      })
      .catch((err) => {
        console.warn("[hero] 3D scene unavailable", err);
        canvas.remove();
        show();
      });

    return () => {
      cancelled = true;
      window.clearTimeout(patience);
      scene?.dispose();
      canvas.remove();
      show();
    };
  }, [text, width]);

  return (
    <div ref={holderRef} className="relative">
      <h1 ref={titleRef} className={`spray-title ${className ?? ""}`}>
        {children}
      </h1>
    </div>
  );
}
