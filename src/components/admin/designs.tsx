import { useState } from "react";
import { useLoaderData } from "@tanstack/react-router";
import type { FlashItem } from "@/lib/catalog";
import { MIN_PRICE } from "@/lib/i18n";
import { deleteDesign, saveDesign, saveMinPrice } from "@/lib/studio";
import { prepareImage } from "@/lib/image";
import { useAction } from "./use-action";

const NEW_DESIGN: FlashItem = {
  id: "",
  img: "",
  title: "",
  style: "",
  price: "",
  status: "available",
  desc: { en: "", de: "", ru: "", uk: "" },
};

const STATUS = { available: "Свободен", reserved: "Зарезервирован", ordered: "Заказан" } as const;

function DesignForm({ design, onSaved }: { design: FlashItem; onSaved?: () => void }) {
  const [form, setForm] = useState(design);
  const [file, setFile] = useState<File | null>(null);
  const { busy, run } = useAction();

  return (
    <form
      className="mt-3 grid gap-2 sm:grid-cols-2"
      onSubmit={async (e) => {
        e.preventDefault();
        const ok = await run(async () => {
          const image = file ? (await prepareImage(file)).base64 : undefined;
          const { id, title, style, price, status, desc } = form;
          await saveDesign({ data: { id, title, style, price, status, desc, image } });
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
          ["price", "Цена (например 90€)"],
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
      <label className="block">
        <span className="field-label">Статус</span>
        <select
          value={form.status}
          onChange={(e) => setForm({ ...form, status: e.target.value as FlashItem["status"] })}
          className="field-input mt-1"
        >
          {Object.entries(STATUS).map(([id, label]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
      </label>
      {(["ru", "uk", "de", "en"] as const).map((lang) => (
        <label key={lang} className="block">
          <span className="field-label">Описание · {lang.toUpperCase()}</span>
          <input
            value={form.desc[lang]}
            onChange={(e) => setForm({ ...form, desc: { ...form.desc, [lang]: e.target.value } })}
            className="field-input mt-1"
          />
        </label>
      ))}
      <label className="block sm:col-span-2">
        <span className="field-label">{design.id ? "Заменить картинку" : "Картинка эскиза"}</span>
        <input
          type="file"
          accept="image/*"
          required={!design.id}
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          className="mt-1 block w-full text-sm text-muted"
        />
      </label>
      <div className="flex gap-2">
        <button type="submit" disabled={busy} className="btn btn-primary btn-sm">
          Сохранить
        </button>
        {design.id ? (
          <button
            type="button"
            disabled={busy}
            className="btn btn-ghost btn-sm"
            onClick={() => {
              if (window.confirm("Удалить эскиз?")) {
                void run(() => deleteDesign({ data: { id: design.id } }), "Удалено");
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

export function Designs() {
  const { designs, texts } = useLoaderData({ from: "__root__" });
  const [min, setMin] = useState(texts.all?.["price.min"] ?? MIN_PRICE);
  const [added, setAdded] = useState(0);
  const { busy, run } = useAction();

  return (
    <div className="mt-6 space-y-4">
      <form
        className="card flex flex-wrap items-end gap-2 p-4"
        onSubmit={(e) => {
          e.preventDefault();
          void run(() => saveMinPrice({ data: { value: min } }));
        }}
      >
        <label className="block">
          <span className="field-label">Минимальная цена сеанса</span>
          <input
            value={min}
            required
            onChange={(e) => setMin(e.target.value)}
            className="field-input mt-1"
          />
        </label>
        <button type="submit" disabled={busy} className="btn btn-primary btn-sm">
          Сохранить
        </button>
        <p className="w-full text-xs text-muted">
          Подставляется вместо {"{min}"} в текстах сайта на всех языках.
        </p>
      </form>
      <section className="card p-4">
        <h2 className="font-display text-xl uppercase text-yellow">Новый эскиз</h2>
        <DesignForm key={added} design={NEW_DESIGN} onSaved={() => setAdded((n) => n + 1)} />
      </section>
      {designs.map((design) => (
        <details key={design.id} className="card p-4">
          <summary className="flex cursor-pointer items-center gap-3 font-display uppercase">
            <img src={design.img} alt="" loading="lazy" className="size-12 object-cover" />
            <span>
              {design.title} — {design.price} · {STATUS[design.status]}
            </span>
          </summary>
          <DesignForm design={design} />
        </details>
      ))}
    </div>
  );
}
