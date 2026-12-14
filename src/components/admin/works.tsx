import { useState } from "react";
import { useLoaderData } from "@tanstack/react-router";
import type { WorkItem } from "@/lib/catalog";
import { deleteWork, saveWork } from "@/lib/studio";
import { prepareImage } from "@/lib/image";
import { useAction } from "./use-action";

const NEW_WORK: WorkItem = {
  id: "",
  img: "",
  title: "",
  style: "",
  year: "",
  size: "",
  place: { en: "", de: "", ru: "", uk: "" },
  desc: { en: "", de: "", ru: "", uk: "" },
};

const LANGS = ["ru", "uk", "de", "en"] as const;

function WorkForm({ work, onSaved }: { work: WorkItem; onSaved?: () => void }) {
  const [form, setForm] = useState(work);
  const [file, setFile] = useState<File | null>(null);
  const { busy, run } = useAction();

  return (
    <form
      className="mt-3 grid gap-2 sm:grid-cols-2"
      onSubmit={async (e) => {
        e.preventDefault();
        const ok = await run(async () => {
          const image = file ? (await prepareImage(file)).base64 : undefined;
          const { id, title, style, year, size, place, desc } = form;
          await saveWork({ data: { id, title, style, year, size, place, desc, image } });
        });
        if (ok) {
          setFile(null);
          onSaved?.();
        }
      }}
    >
      {(
        [
          ["title", "Название"],
          ["style", "Стиль"],
          ["year", "Год"],
          ["size", "Размер (например ~16 cm)"],
        ] as const
      ).map(([key, label]) => (
        <label key={key} className="block">
          <span className="field-label">{label}</span>
          <input
            value={form[key]}
            required={key === "title"}
            onChange={(e) => setForm({ ...form, [key]: e.target.value })}
            className="field-input mt-1"
          />
        </label>
      ))}
      {LANGS.map((lang) => (
        <label key={`place-${lang}`} className="block">
          <span className="field-label">Место · {lang.toUpperCase()}</span>
          <input
            value={form.place[lang]}
            onChange={(e) => setForm({ ...form, place: { ...form.place, [lang]: e.target.value } })}
            className="field-input mt-1"
          />
        </label>
      ))}
      {LANGS.map((lang) => (
        <label key={`desc-${lang}`} className="block">
          <span className="field-label">Описание · {lang.toUpperCase()}</span>
          <input
            value={form.desc[lang]}
            onChange={(e) => setForm({ ...form, desc: { ...form.desc, [lang]: e.target.value } })}
            className="field-input mt-1"
          />
        </label>
      ))}
      <label className="block sm:col-span-2">
        <span className="field-label">{work.id ? "Заменить фото" : "Фото работы"}</span>
        <input
          type="file"
          accept="image/*"
          required={!work.id}
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          className="mt-1 block w-full text-sm text-muted"
        />
      </label>
      <div className="flex gap-2">
        <button type="submit" disabled={busy} className="btn btn-primary btn-sm">
          Сохранить
        </button>
        {work.id ? (
          <button
            type="button"
            disabled={busy}
            className="btn btn-ghost btn-sm"
            onClick={() => {
              if (window.confirm("Удалить работу вместе с фото?")) {
                void run(() => deleteWork({ data: { id: work.id } }), "Удалено");
              }
            }}
          >
            Удалить
          </button>
        ) : null}
      </div>
    </form>
  );
}

export function Works() {
  const { works } = useLoaderData({ from: "__root__" });
  const [added, setAdded] = useState(0);

  return (
    <div className="mt-6 space-y-4">
      <p className="text-xs text-muted">
        Готовые работы идут в портфолио на сайте, эскизы — во вкладку «Эскизы и цены».
      </p>
      <section className="card p-4">
        <h2 className="font-display text-xl uppercase text-yellow">Новая работа</h2>
        <WorkForm key={added} work={NEW_WORK} onSaved={() => setAdded((n) => n + 1)} />
      </section>
      {works.map((work) => (
        <details key={work.id} className="card p-4">
          <summary className="flex cursor-pointer items-center gap-3 font-display uppercase">
            {work.img ? (
              <img src={work.img} alt="" loading="lazy" className="size-12 object-cover" />
            ) : null}
            <span>
              {work.title} — {work.style} · {work.year}
            </span>
          </summary>
          <WorkForm work={work} />
        </details>
      ))}
    </div>
  );
}
