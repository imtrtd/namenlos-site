import { useState } from "react";
import { pageHead } from "@/lib/seo";
import { createFileRoute, Link, useLoaderData } from "@tanstack/react-router";
import { SiteShell } from "@/components/site-shell";
import { MediaImg } from "@/components/media-img";
import { useI18n, type Lang } from "@/lib/i18n";
import { WORKS } from "@/lib/catalog";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/designs")({
  head: () =>
    pageHead(
      "/designs",
      "Ready tattoo designs · NAMENLOS Nuremberg",
      "Flash and ready-to-tattoo designs by Viktoriia: fine line, graphic and lettering. Pick a design and request a slot in Nuremberg.",
    ),
  component: Designs,
});

function Designs() {
  const { t, lang } = useI18n();
  const { designs } = useLoaderData({ from: "__root__" });
  const [tab, setTab] = useState<"designs" | "portfolio">("designs");
  const [lit, setLit] = useState<string | null>(null);

  return (
    <SiteShell>
      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-10">
        <h1 className="font-display text-5xl uppercase sm:text-7xl">{t("flash.h")}</h1>
        <p className="mt-3 max-w-xl text-muted">{t("flash.lead")}</p>
        <div className="mt-8 flex gap-2" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "designs"}
            onClick={() => setTab("designs")}
            className={cn(
              "h-10 px-4 text-xs font-bold uppercase tracking-[0.14em]",
              tab === "designs" ? "bg-yellow text-ink" : "border border-yellow text-yellow",
            )}
          >
            {t("nav.designs")}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "portfolio"}
            onClick={() => setTab("portfolio")}
            className={cn(
              "h-10 px-4 text-xs font-bold uppercase tracking-[0.14em]",
              tab === "portfolio" ? "bg-yellow text-ink" : "border border-yellow text-yellow",
            )}
          >
            {t("nav.works")}
          </button>
        </div>

        {tab === "designs" ? (
          <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3">
            {designs.map((item) => {
              const free = item.status === "available";
              return (
                <article
                  key={item.id}
                  className={cn("card group", lit === item.id && "is-lit")}
                  tabIndex={0}
                  onClick={() => setLit((cur) => (cur === item.id ? null : item.id))}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setLit((cur) => (cur === item.id ? null : item.id));
                    }
                  }}
                >
                  <div className="relative overflow-hidden">
                    <MediaImg
                      src={item.img}
                      alt={item.title}
                      className="media-image aspect-square w-full object-cover"
                      width={800}
                      height={800}
                      sizes="(min-width: 768px) 30vw, 48vw"
                    />
                    <span className="absolute left-2 top-2 bg-ink/85 px-2 py-1 text-[0.6rem] uppercase tracking-[0.12em] text-yellow">
                      {t(`status.${item.status}`)}
                    </span>
                  </div>
                  <div className="p-3">
                    <p className="text-[0.65rem] uppercase tracking-[0.14em] text-yellow">
                      {item.style}
                    </p>
                    <h2 className="font-display text-xl uppercase leading-none">{item.title}</h2>
                    <p className="mt-1 text-xs leading-snug text-muted">{item.desc[lang as Lang]}</p>
                    <div className="mt-3">
                      {free ? (
                        <Link
                          to="/book"
                          search={{ design: item.id }}
                          className="inline-block bg-yellow px-3 py-2 text-[0.65rem] font-bold uppercase tracking-[0.1em] text-ink no-underline"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {t("flash.book")}
                        </Link>
                      ) : (
                        <span className="text-[0.65rem] uppercase text-muted">
                          {t("flash.unavailable")}
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3">
            {WORKS.map((w) => (
              <article
                key={w.id}
                className={cn("card group", lit === w.id && "is-lit")}
                tabIndex={0}
                onClick={() => setLit((cur) => (cur === w.id ? null : w.id))}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setLit((cur) => (cur === w.id ? null : w.id));
                  }
                }}
              >
                <MediaImg
                  src={w.img}
                  alt={w.title}
                  className="media-image aspect-3/4 w-full object-cover"
                  width={720}
                  height={960}
                  sizes="(min-width: 768px) 30vw, 48vw"
                />
                <div className="flex flex-col gap-1 p-3">
                  <p className="text-[0.62rem] uppercase tracking-[0.14em] text-yellow">
                    {w.style}
                    <span className="text-muted"> · {w.year}</span>
                  </p>
                  <h2 className="font-display text-xl uppercase leading-none">{w.title}</h2>
                  <p className="text-xs leading-snug text-muted">{w.desc[lang]}</p>
                  <p className="text-[0.62rem] uppercase tracking-[0.12em] text-muted">
                    {w.place[lang]} · {w.size}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                    <Link
                      to="/book"
                      search={{ ref: w.title }}
                      className="whitespace-nowrap text-[0.65rem] font-bold uppercase tracking-[0.12em] text-yellow no-underline"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {t("works.similar")}
                    </Link>
                    <a
                      href={SITE.ig}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="whitespace-nowrap text-[0.65rem] uppercase tracking-[0.12em] text-muted no-underline hover:text-yellow"
                      onClick={(e) => e.stopPropagation()}
                    >
                      Instagram
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </SiteShell>
  );
}
