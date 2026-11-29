/**
 * Site-wide motion without WebGL: cards tilt in 3D towards the pointer, and
 * blocks below the fold rise into place as they are scrolled to.
 */
import { useEffect } from "react";

const REVEAL = "main .card, main .panel, main h2, main .band, main .tilt-in";
const TILT = "main .card, main .event-feature";
const MAX_TILT = 9; // degrees

export function useSiteMotion(pathname: string) {
  useEffect(() => {
    // The studio cabinet and the booking form stay still.
    if (pathname.startsWith("/admin") || pathname.startsWith("/book")) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observer = new IntersectionObserver(
      (entries) => {
        let order = 0;
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          el.style.transitionDelay = `${Math.min(order++, 5) * 80}ms`;
          el.classList.add("is-in");
          observer.unobserve(el);
          // Hand the element back to its own styles once it has arrived.
          window.setTimeout(() => {
            el.classList.remove("reveal", "is-in");
            el.style.transitionDelay = "";
          }, 1400);
        }
      },
      { rootMargin: "0px 0px -6% 0px" },
    );
    // Only what is still off screen is hidden, so nothing already visible blinks.
    for (const el of document.querySelectorAll<HTMLElement>(REVEAL)) {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.92) continue;
      el.classList.add("reveal");
      observer.observe(el);
    }

    let active: HTMLElement | null = null;
    const release = () => {
      active?.classList.remove("is-tilted");
      active = null;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const el = (e.target as Element).closest?.<HTMLElement>(TILT) ?? null;
      // Tall forms and settings panels would be awkward to use while moving.
      if (el !== active) release();
      if (!el || el.querySelector("input, textarea, select")) return;
      active = el;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      el.style.setProperty("--tilt-x", `${(0.5 - y) * MAX_TILT}deg`);
      el.style.setProperty("--tilt-y", `${(x - 0.5) * MAX_TILT}deg`);
      el.style.setProperty("--glare-x", `${x * 100}%`);
      el.style.setProperty("--glare-y", `${y * 100}%`);
      el.classList.add("is-tilted");
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", release);

    return () => {
      observer.disconnect();
      release();
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", release);
      for (const el of document.querySelectorAll(".reveal")) el.classList.remove("reveal", "is-in");
    };
  }, [pathname]);
}
