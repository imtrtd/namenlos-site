import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { LANGS, useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/", key: "nav.site", match: "/" },
  { to: "/designs", key: "nav.designs", match: "/designs" },
  { to: "/lettering", key: "lettering.h", match: "/lettering" },
  { to: "/event", key: "nav.events", match: "/event" },
] as const;

export function SiteHeader() {
  const { t, lang, setLang } = useI18n();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(false);

  // While the menu is open the page behind it stays still; Escape closes it.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = before;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <header className="site-header sticky top-0 z-50 border-b border-yellow/25">
      <div className="tape-stripes h-1.5 w-full" aria-hidden />
      <div className="mx-auto flex max-w-6xl items-center gap-2 px-3 py-2 sm:px-5 lg:grid lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
        <nav className="header-fade hidden min-w-0 items-center justify-start gap-1 lg:flex">
          {NAV.map((item) => {
            const on =
              item.match === "/"
                ? pathname === "/"
                : pathname.startsWith(item.match);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "px-2 py-2 text-[0.68rem] font-bold uppercase tracking-[0.12em] no-underline transition-colors",
                  on ? "text-yellow" : "text-fg/75 hover:text-yellow",
                )}
                aria-current={on ? "page" : undefined}
              >
                {t(item.key)}
              </Link>
            );
          })}
        </nav>

        <Link
          to="/"
          className="group mark-lock flex min-w-0 flex-col items-start no-underline lg:items-center"
          title="NAMENLOS TATTOO VIKTORIIA"
        >
          <span className="mark-title font-display font-semibold leading-none text-fg group-hover:text-yellow">
            NAMENLOS TATTOO
          </span>
          <span className="mark-rule mt-1.5 mb-1 block h-px w-full bg-yellow/70" aria-hidden />
          <span className="mark-name font-display leading-none text-yellow">
            VIKTORIIA
          </span>
        </Link>

        <div className="header-fade-late ml-auto flex shrink-0 items-center justify-end gap-1 lg:ml-0">
          <div
            className="hidden items-center md:flex"
            role="group"
            aria-label="Language"
          >
            {LANGS.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => setLang(l.id)}
                className={cn(
                  "px-1.5 py-2 text-[0.65rem] font-bold tracking-[0.08em]",
                  lang === l.id ? "text-yellow" : "text-muted hover:text-fg",
                )}
              >
                {l.label}
              </button>
            ))}
          </div>
          <Link
            to="/book"
            onClick={() => setOpen(false)}
            className="header-book inline-flex h-9 items-center bg-yellow px-3 text-[0.68rem] font-bold uppercase tracking-[0.14em] text-ink no-underline hover:bg-yellow-hot"
          >
            {t("nav.book")}
          </Link>
          <button
            type="button"
            className="grid size-9 place-items-center border border-yellow/50 text-yellow lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label="Menu"
          >
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>

      {open ? (
        <div className="mobile-menu absolute inset-x-0 top-full h-[100dvh] overflow-y-auto bg-ink pb-40 lg:hidden">
          <nav className="mx-auto flex max-w-md flex-col px-6 pt-4" aria-label="Menu">
            {[...NAV, { to: "/labs", key: "nav.labs", match: "/labs" }].map((item, i) => {
              const on =
                item.match === "/" ? pathname === "/" : pathname.startsWith(item.match);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setOpen(false)}
                  aria-current={on ? "page" : undefined}
                  className={cn(
                    "mobile-menu-link flex items-baseline gap-4 border-b border-dashed border-yellow/20 py-4 no-underline",
                    on ? "text-yellow" : "text-fg",
                  )}
                >
                  <span className="w-6 shrink-0 font-mono text-[0.65rem] text-muted">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="font-display text-3xl uppercase leading-none tracking-wide">
                    {t(item.key)}
                  </span>
                  {on ? <span className="ml-auto text-sm" aria-hidden>←</span> : null}
                </Link>
              );
            })}
            <Link
              to="/book"
              onClick={() => setOpen(false)}
              className="btn btn-primary mt-8 w-full justify-center py-4 text-sm"
            >
              {t("nav.book")}
            </Link>
            <div className="mt-8 flex items-center gap-1" role="group" aria-label="Language">
              {LANGS.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => setLang(l.id)}
                  aria-pressed={lang === l.id}
                  className={cn(
                    "min-w-11 border px-3 py-2 text-xs font-bold tracking-[0.1em]",
                    lang === l.id
                      ? "border-yellow bg-yellow text-ink"
                      : "border-yellow/25 text-muted",
                  )}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </nav>
          <div className="tape-stripes mt-10 h-2 w-full" aria-hidden />
        </div>
      ) : null}
    </header>
  );
}
