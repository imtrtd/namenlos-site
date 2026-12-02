import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteShell } from "@/components/site-shell";
import { useI18n } from "@/lib/i18n";
import {
  FONTS,
  FONTS_HREF,
  FORMATS,
  cssFont,
  hasCyrillic,
  renderLettering,
  type Background,
  type Format,
  type Look,
  type RenderOptions,
} from "@/lib/lettering";
import { pageHead } from "@/lib/seo";
import { cn } from "@/lib/utils";

const SEO = pageHead(
  "/lettering",
  "Lettering Lab — tattoo font generator · NAMENLOS",
  "Free tattoo lettering generator: preview your words in 190 gothic, script, stencil, block, serif and grunge fonts, bend them, and download a mirrored stencil.",
);

export const Route = createFileRoute("/lettering")({
  component: Lettering,
  head: () => ({
    meta: SEO.meta,
    links: [...SEO.links, { rel: "stylesheet", href: FONTS_HREF }],
  }),
});

const CATEGORIES = ["all", "fav", "gothic", "script", "stencil", "block", "serif", "grunge"] as const;
const FAV_KEY = "namenlos.lettering.favs";

/** Favourite fonts live in this browser only; storage can be missing or blocked. */
function loadFavs(): string[] {
  try {
    const raw = window.localStorage.getItem(FAV_KEY);
    const list = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(list) ? list.filter((x): x is string => typeof x === "string").slice(0, 30) : [];
  } catch {
    return [];
  }
}
function saveFavs(list: string[]) {
  try {
    window.localStorage.setItem(FAV_KEY, JSON.stringify(list));
  } catch {
    // Private mode: favourites last for this visit only.
  }
}
const SWATCHES = ["#f5c518", "#f5f5f5", "#d11f2f", "#111111"];

function Chips<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { id: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <fieldset className="mt-4">
      <legend className="field-label">{label}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            aria-pressed={value === o.id}
            onClick={() => onChange(o.id)}
            className={cn(
              "min-h-11 flex-1 px-2 text-[0.65rem] font-bold uppercase tracking-[0.1em]",
              value === o.id ? "bg-yellow text-ink" : "border border-yellow/40 text-fg",
            )}
          >
            {o.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function Slider({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
}) {
  return (
    <label className="mt-3 block">
      <span className="field-label">
        {label} {value}
      </span>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-1 w-full accent-yellow"
      />
    </label>
  );
}

function Check({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="mt-2 flex min-h-11 items-center gap-2 text-sm text-muted">
      <input
        type="checkbox"
        className="size-4 accent-yellow"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      {label}
    </label>
  );
}

function Lettering() {
  const { t } = useI18n();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [text, setText] = useState("Namenlos");
  const [family, setFamily] = useState("UnifrakturMaguntia");
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("all");
  const [format, setFormat] = useState<Format>("wide");
  const [scale, setScale] = useState(100);
  const [tracking, setTracking] = useState(0);
  const [curve, setCurve] = useState(0);
  const [slant, setSlant] = useState(0);
  const [look, setLook] = useState<Look>("solid");
  const [color, setColor] = useState("#f5c518");
  const [background, setBackground] = useState<Background>("black");
  const [upper, setUpper] = useState(false);
  const [stencil, setStencil] = useState(false);
  const [mirror, setMirror] = useState(true);
  const [wall, setWall] = useState<HTMLImageElement | null>(null);
  const [query, setQuery] = useState("");
  const [favs, setFavs] = useState<string[]>([]);
  useEffect(() => setFavs(loadFavs()), []);

  function toggleFav(name: string) {
    setFavs((list) => {
      const next = list.includes(name) ? list.filter((x) => x !== name) : [...list, name].slice(-30);
      saveFavs(next);
      return next;
    });
  }

  const cyrillic = hasCyrillic(text);
  const usable = FONTS.filter((x) => !cyrillic || x.cyr);
  const needle = query.trim().toLowerCase();
  const shown = usable.filter(
    (x) =>
      (category === "all" ||
        (category === "fav" ? favs.includes(x.family) : x.category === category)) &&
      (!needle || x.family.toLowerCase().includes(needle)),
  );

  function randomFont() {
    const pool = shown.length > 1 ? shown.filter((x) => x.family !== family) : usable;
    const next = pool[Math.floor(Math.random() * pool.length)];
    if (next) setFamily(next.family);
  }
  // A Latin-only pick cannot draw Cyrillic: use the closest usable font of the same kind.
  const picked = FONTS.find((x) => x.family === family) ?? FONTS[0];
  const font = usable.includes(picked)
    ? picked
    : (usable.find((x) => x.category === picked.category) ?? usable[0]);

  const options: RenderOptions = useMemo(
    () => ({
      text,
      font,
      format,
      scale: scale / 100,
      tracking: tracking / 100,
      curve: curve / 100,
      slant,
      look,
      color,
      background,
      upper,
      stencil,
      mirror,
      wall,
    }),
    [text, font, format, scale, tracking, curve, slant, look, color, background, upper, stencil, mirror, wall],
  );

  useEffect(() => {
    const img = new Image();
    img.onload = () => setWall(img);
    img.src = "/images/wall_punk.jpg";
  }, []);

  useEffect(() => {
    let cancelled = false;
    const draw = () => {
      if (!cancelled && canvasRef.current) renderLettering(canvasRef.current, options);
    };
    draw();
    // Passing the text makes the browser fetch the matching unicode subset (Cyrillic, umlauts).
    const value = options.text || "Namenlos";
    document.fonts
      .load(cssFont(options.font, 64), options.upper ? value.toUpperCase() : value)
      .then(() => document.fonts.ready)
      .then(draw)
      .catch(draw);
    return () => {
      cancelled = true;
    };
  }, [options]);

  async function download(asStencil: boolean) {
    await document.fonts.ready;
    const sheet = asStencil || stencil;
    const out = document.createElement("canvas");
    renderLettering(out, { ...options, stencil: sheet }, 2);
    out.toBlob((blob) => {
      if (!blob) return;
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = sheet ? "namenlos-stencil.png" : "namenlos-lettering.png";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    }, "image/png");
  }

  const sample = (text.split("\n")[0].trim() || "Namenlos").slice(0, 18);
  const size = FORMATS[format];

  return (
    <SiteShell>
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 md:flex-row md:items-start">
        <section className="min-w-0 flex-1">
          <h1 className="font-display text-3xl uppercase sm:text-4xl">{t("lettering.h")}</h1>
          <p className="mt-1 text-sm text-muted">{t("lettering.lead")}</p>

          <label className="mt-4 block">
            <span className="field-label">{t("lettering.text")}</span>
            <textarea
              rows={2}
              maxLength={120}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={t("lettering.ph")}
              className="field-input mt-1 h-auto py-2 text-lg"
            />
          </label>

          <div className="panel mt-4">
            <div className="tape-stripes h-1.5 w-full" aria-hidden />
            <canvas
              ref={canvasRef}
              width={size.w}
              height={size.h}
              role="img"
              aria-label={`${t("lettering.preview")}: ${text}`}
              className="mx-auto block h-auto max-h-[70vh] w-auto max-w-full"
              style={
                background === "none" && !stencil
                  ? {
                      background:
                        "repeating-conic-gradient(#2a2a2a 0 25%, #1a1a1a 0 50%) 0 0 / 24px 24px",
                    }
                  : undefined
              }
            />
          </div>
          {stencil ? <p className="mt-2 text-xs text-muted">{t("lettering.hint")}</p> : null}

          <Chips
            label={`${t("lettering.font")}: ${font.family}`}
            value={category}
            onChange={setCategory}
            options={CATEGORIES.map((c) => ({ id: c, label: t(`lettering.cat.${c}`) }))}
          />
          {cyrillic ? <p className="mt-2 text-xs text-muted">{t("lettering.cyr")}</p> : null}
          <div className="mt-3 flex items-center gap-2">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("lettering.search")}
              aria-label={t("lettering.search")}
              className="field-input h-11 min-w-0 flex-1"
            />
            <button type="button" onClick={randomFont} className="btn btn-outline btn-sm shrink-0" title={t("lettering.random")}>
              <span aria-hidden>🎲</span>
              <span className="sr-only">{t("lettering.random")}</span>
            </button>
            <span className="shrink-0 text-xs text-muted">
              {shown.length} {t("lettering.count")}
            </span>
          </div>
          {category === "fav" && favs.length === 0 ? (
            <p className="mt-3 text-sm text-muted">{t("lettering.favEmpty")}</p>
          ) : null}
          <div className="mt-3 grid max-h-[46vh] grid-cols-2 gap-2 overflow-y-auto pr-1 lg:grid-cols-3">
            {shown.map((x) => (
              <div key={x.family} className="relative min-w-0">
              <button
                type="button"
                aria-pressed={font.family === x.family}
                onClick={() => setFamily(x.family)}
                style={{ contentVisibility: "auto", containIntrinsicSize: "auto 76px" }}
                className={cn(
                  "w-full min-w-0 border py-3 pl-3 pr-9 text-left",
                  font.family === x.family ? "border-yellow bg-yellow/15" : "border-yellow/25 bg-ink",
                )}
              >
                <span
                  className="block truncate text-2xl leading-snug text-fg"
                  style={{
                    fontFamily: `"${x.family}", sans-serif`,
                    fontWeight: x.weight,
                    textTransform: upper ? "uppercase" : "none",
                  }}
                >
                  {sample}
                </span>
                <span className="block truncate text-[0.6rem] uppercase tracking-[0.12em] text-muted">
                  {x.family}
                </span>
              </button>
              <button
                type="button"
                aria-pressed={favs.includes(x.family)}
                aria-label={`${t("lettering.fav")}: ${x.family}`}
                onClick={() => toggleFav(x.family)}
                className={cn(
                  "absolute right-1 top-1 grid size-8 place-items-center text-lg leading-none",
                  favs.includes(x.family) ? "text-pink-500" : "text-muted hover:text-fg",
                )}
              >
                {favs.includes(x.family) ? "♥" : "♡"}
              </button>
              </div>
            ))}
          </div>
        </section>

        <aside className="w-full shrink-0 md:w-80">
          <div className="card p-4">
            <Chips<Format>
              label={t("lettering.format")}
              value={format}
              onChange={setFormat}
              options={(["wide", "square", "tall"] as const).map((x) => ({
                id: x,
                label: t(`lettering.format.${x}`),
              }))}
            />
            <Chips<Look>
              label={t("lettering.look")}
              value={look}
              onChange={setLook}
              options={(["solid", "outline", "shadow"] as const).map((x) => ({
                id: x,
                label: t(`lettering.look.${x}`),
              }))}
            />
            <Slider label={t("lettering.size")} value={scale} min={40} max={100} onChange={setScale} />
            <Slider label={t("lettering.track")} value={tracking} min={-5} max={30} onChange={setTracking} />
            <Slider label={t("lettering.curve")} value={curve} min={-100} max={100} onChange={setCurve} />
            <Slider label={t("lettering.slant")} value={slant} min={-20} max={20} onChange={setSlant} />
            <Check label={t("lettering.upper")} checked={upper} onChange={setUpper} />

            <div className="mt-2">
              <span className="field-label">{t("lettering.color")}</span>
              <div className="mt-2 flex items-center gap-2">
                {SWATCHES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-label={c}
                    aria-pressed={color === c}
                    onClick={() => setColor(c)}
                    className={cn(
                      "size-9 border",
                      color === c ? "border-yellow ring-2 ring-yellow" : "border-fg/40",
                    )}
                    style={{ background: c }}
                  />
                ))}
                <input
                  type="color"
                  aria-label={t("lettering.color")}
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="h-9 w-12 cursor-pointer border border-yellow bg-transparent"
                />
              </div>
            </div>

            <Chips<Background>
              label={t("lettering.bg")}
              value={background}
              onChange={setBackground}
              options={(["black", "white", "wall", "none"] as const).map((x) => ({
                id: x,
                label: t(`lettering.bg.${x}`),
              }))}
            />

            <Check label={t("lettering.stencilView")} checked={stencil} onChange={setStencil} />
            {stencil ? (
              <Check label={t("lettering.mirror")} checked={mirror} onChange={setMirror} />
            ) : null}

            <div className="mt-4 grid grid-cols-2 gap-2">
              <button type="button" onClick={() => void download(false)} className="btn btn-outline btn-sm">
                {t("lettering.png")}
              </button>
              <button type="button" onClick={() => void download(true)} className="btn btn-outline btn-sm">
                {t("lettering.stencil")}
              </button>
            </div>

            <p className="mt-5 text-sm text-muted">{t("lettering.bridge")}</p>
            <Link
              to="/book"
              search={{
                idea: `Lettering: “${text.trim().replace(/\s+/g, " ")}” · ${font.family}${
                  favs.filter((x) => x !== font.family).length
                    ? ` · also liked: ${favs.filter((x) => x !== font.family).slice(0, 6).join(", ")}`
                    : ""
                }`,
              }}
              className="btn btn-primary btn-sm btn-block mt-2"
            >
              {t("nav.book")}
            </Link>
          </div>
        </aside>
      </main>
    </SiteShell>
  );
}
