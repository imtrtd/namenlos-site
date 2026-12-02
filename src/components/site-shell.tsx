import { useEffect, type ReactNode } from "react";
import { useRouterState } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { useSiteMotion } from "@/lib/motion";
import { useTelegramWebApp } from "@/lib/telegram-webapp";

export function SiteShell({ children }: { children: ReactNode }) {
  const { isMini } = useTelegramWebApp();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  useSiteMotion(pathname);
  // The booking form and the studio cabinet stay plain and easy to read.
  const punk = !/^\/(admin|book)/.test(pathname);

  useEffect(() => {
    const root = document.querySelector(".site-shell");
    if (!root) return;
    const paint = () => root.classList.add("is-walled");
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(paint, { timeout: 450 });
      return () => window.cancelIdleCallback(id);
    }
    const t = window.setTimeout(paint, 120);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <div className={`site-shell flex min-h-dvh flex-col ${punk ? "punk" : ""}`}>
      <div className="site-backdrop" aria-hidden>
        <span className="site-backdrop-wall" />
        {punk ? <span className="site-backdrop-ghost" /> : null}
      </div>
      {isMini ? null : <SiteHeader />}
      <div className="flex flex-1 flex-col">{children}</div>
      {isMini ? null : <SiteFooter />}
    </div>
  );
}
