import { useState, type FormEvent } from "react";
import { createFileRoute, useLoaderData, useRouter } from "@tanstack/react-router";
import { Designs } from "@/components/admin/designs";
import { Works } from "@/components/admin/works";
import { prepareImage } from "@/lib/image";
import { Sessions } from "@/components/admin/sessions";
import { useAction } from "@/components/admin/use-action";
import { SiteShell } from "@/components/site-shell";
import {
  MAX_PHOTOS_PER_EVENT,
  addPhoto,
  adminLogin,
  adminLogout,
  deleteEvent,
  deletePhoto,
  getAdminStatus,
  saveEvent,
  saveText,
} from "@/lib/content";
import { eventLine, todayKey, type TourEvent } from "@/lib/events";
import { DICT, LANGS, type Lang } from "@/lib/i18n";
import { pageHead } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin")({
  head: () => pageHead("/admin", "Кабинет · NAMENLOS", "Studio cabinet.", { noindex: true }),
  loader: () => getAdminStatus(),
  staleTime: 0,
  component: Admin,
});

const LOGIN_ERRORS: Record<string, string> = {
  wrong: "Неверный пароль.",
  locked: "Слишком много попыток. Подожди 15 минут.",
  "not-configured": "Пароль администратора не задан на хостинге (ADMIN_PASSWORD).",
  "no-database": "База данных недоступна.",
};

const DATABASE_PROBLEMS = {
  missing: "не задана база данных (DATABASE_URL на хостинге);",
  "no-tables": "в базе нет таблиц: не применены миграции;",
  unreachable: "база данных не отвечает: проверь строку подключения;",
} as const;

const TABS = {
  sessions: "Сеансы",
  designs: "Эскизы и цены",
  works: "Работы",
  events: "События и фото",
  texts: "Тексты",
};

function Admin() {
  const status = Route.useLoaderData();
  const [tab, setTab] = useState<keyof typeof TABS>("sessions");
  const { busy, run } = useAction();

  return (
    <SiteShell>
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8">
        <h1 className="font-display text-4xl uppercase">Кабинет</h1>
        {!status.configured || status.database !== "ok" ? (
          <div className="panel mt-4 space-y-2 p-4 text-sm text-muted">
            <p className="text-yellow">Кабинет ещё не настроен на хостинге:</p>
            {status.database !== "ok" ? <p>• {DATABASE_PROBLEMS[status.database]}</p> : null}
            {!status.configured ? (
              <p>• не задан пароль администратора (ADMIN_PASSWORD, от 12 символов).</p>
            ) : null}
          </div>
        ) : !status.loggedIn ? (
          <Login />
        ) : (
          <>
            <div className="mt-4 flex flex-wrap gap-2">
              {(Object.keys(TABS) as (keyof typeof TABS)[]).map((id) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={tab === id}
                  onClick={() => setTab(id)}
                  className={cn("btn btn-sm", tab === id ? "btn-primary" : "btn-outline")}
                >
                  {TABS[id]}
                </button>
              ))}
              <button
                type="button"
                disabled={busy}
                onClick={() => void run(() => adminLogout(), "Выход выполнен")}
                className="btn btn-ghost btn-sm ml-auto"
              >
                Выйти
              </button>
            </div>
            {tab === "sessions" ? <Sessions /> : null}
            {tab === "designs" ? <Designs /> : null}
            {tab === "works" ? <Works /> : null}
            {tab === "events" ? <Events /> : null}
            {tab === "texts" ? <Texts /> : null}
          </>
        )}
      </main>
    </SiteShell>
  );
}

function Login() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await adminLogin({ data: { password } });
      if (result === "ok") {
        setPassword("");
        await router.invalidate({ sync: true });
      } else setError(LOGIN_ERRORS[result]);
    } catch {
      setError("Не получилось войти.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="card mt-6 max-w-sm p-4">
      <label className="block">
        <span className="field-label">Пароль администратора</span>
        <input
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="field-input mt-1"
          required
        />
      </label>
      {error ? (
        <p role="alert" className="mt-2 text-sm text-yellow">
          {error}
        </p>
      ) : null}
      <button type="submit" disabled={busy} className="btn btn-primary btn-sm btn-block mt-4">
        Войти
      </button>
    </form>
  );
}

const NEW_EVENT: TourEvent = { id: "", date: "", city: "", venue: "", address: "", tickets: "" };
const FIELDS = [
  ["date", "Дата", "date"],
  ["city", "Город", "text"],
  ["venue", "Площадка", "text"],
  ["address", "Адрес", "text"],
  ["tickets", "Билеты (https://…)", "url"],
] as const;

function EventForm({ event, onSaved }: { event: TourEvent; onSaved?: () => void }) {
  const [form, setForm] = useState(event);
  const { busy, run } = useAction();
  return (
    <form
      className="mt-3 grid gap-2 sm:grid-cols-2"
      onSubmit={async (e) => {
        e.preventDefault();
        if (await run(() => saveEvent({ data: form }))) onSaved?.();
      }}
    >
      {FIELDS.map(([key, label, type]) => (
        <label key={key} className="block">
          <span className="field-label">{label}</span>
          <input
            type={type}
            value={form[key]}
            required={key === "date" || key === "city"}
            onChange={(e) => setForm({ ...form, [key]: e.target.value })}
            className="field-input mt-1"
          />
        </label>
      ))}
      <div className="flex items-end gap-2">
        <button type="submit" disabled={busy} className="btn btn-primary btn-sm">
          Сохранить
        </button>
        {event.id ? (
          <button
            type="button"
            disabled={busy}
            className="btn btn-ghost btn-sm"
            onClick={() => {
              if (window.confirm("Удалить событие вместе с его фото?")) {
                void run(() => deleteEvent({ data: { id: event.id } }), "Удалено");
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

function Photos({ eventId, ids }: { eventId: string; ids: number[] }) {
  const { busy, run } = useAction();
  return (
    <div className="mt-3">
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
        {ids.map((id) => (
          <div key={id} className="relative">
            <img src={`/api/photo/${id}`} alt="" className="aspect-square w-full object-cover" />
            <button
              type="button"
              disabled={busy}
              aria-label="Удалить фото"
              className="absolute right-0 top-0 size-9 bg-ink/80 text-yellow"
              onClick={() => {
                if (window.confirm("Удалить фото?")) {
                  void run(() => deletePhoto({ data: { id } }), "Фото удалено");
                }
              }}
            >
              ✕
            </button>
          </div>
        ))}
      </div>
      <label className="btn btn-outline btn-sm mt-2 cursor-pointer">
        {busy ? "Загрузка…" : `Добавить фото (${ids.length}/${MAX_PHOTOS_PER_EVENT})`}
        <input
          type="file"
          accept="image/*"
          multiple
          disabled={busy}
          className="sr-only"
          onChange={(e) => {
            const files = Array.from(e.target.files ?? []);
            e.target.value = "";
            if (!files.length) return;
            void run(async () => {
              for (const file of files) {
                await addPhoto({ data: { eventId, ...(await prepareImage(file)) } });
              }
            }, "Фото добавлены");
          }}
        />
      </label>
    </div>
  );
}

function Events() {
  const { events, photos } = useLoaderData({ from: "__root__" });
  const [added, setAdded] = useState(0);
  const today = todayKey();
  const sorted = [...events].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="mt-6 space-y-4">
      <section className="card p-4">
        <h2 className="font-display text-xl uppercase text-yellow">Новое событие</h2>
        <EventForm key={added} event={NEW_EVENT} onSaved={() => setAdded((n) => n + 1)} />
      </section>
      {sorted.map((event) => (
        <details key={event.id} className="card p-4">
          <summary className="cursor-pointer font-display uppercase">
            {eventLine(event)} — {event.date < today ? "в архиве" : "предстоит"} · фото:{" "}
            {photos[event.id]?.length ?? 0}
          </summary>
          <EventForm event={event} />
          {event.date < today ? (
            <>
              <p className="mt-4 text-xs text-muted">
                Публикуй только фото, на которые люди в кадре дали согласие.
              </p>
              <Photos eventId={event.id} ids={photos[event.id] ?? []} />
            </>
          ) : (
            <p className="mt-3 text-xs text-muted">Фото можно добавить после даты события.</p>
          )}
        </details>
      ))}
    </div>
  );
}

function TextRow({ lang, k, saved }: { lang: Lang; k: string; saved: string | undefined }) {
  const builtIn = DICT[lang][k] ?? DICT.en[k] ?? "";
  const [value, setValue] = useState(saved ?? builtIn);
  const { busy, run } = useAction();
  const dirty = value !== (saved ?? builtIn);
  return (
    <li className="border-t border-yellow/20 py-3">
      <label className="block">
        <span className="field-label">
          {k}
          {saved !== undefined ? " · изменено" : ""}
        </span>
        <textarea
          value={value}
          rows={Math.min(6, Math.ceil(value.length / 70) || 1)}
          onChange={(e) => setValue(e.target.value)}
          className="field-input mt-1 h-auto py-2"
        />
      </label>
      <div className="mt-2 flex gap-2">
        <button
          type="button"
          disabled={busy || !dirty}
          className="btn btn-primary btn-sm"
          onClick={() =>
            void run(() =>
              saveText({ data: { lang, key: k, value: value === builtIn ? "" : value } }),
            ).then((ok) => ok && !value.trim() && setValue(builtIn))
          }
        >
          Сохранить
        </button>
        {saved !== undefined ? (
          <button
            type="button"
            disabled={busy}
            className="btn btn-ghost btn-sm"
            onClick={() =>
              void run(
                () => saveText({ data: { lang, key: k, value: "" } }),
                "Возвращён исходный текст",
              ).then((ok) => ok && setValue(builtIn))
            }
          >
            Вернуть исходный
          </button>
        ) : null}
      </div>
    </li>
  );
}

function Texts() {
  const { texts } = useLoaderData({ from: "__root__" });
  const [lang, setLang] = useState<Lang>("ru");
  const [search, setSearch] = useState("");
  const needle = search.trim().toLowerCase();
  const keys = Object.keys(DICT.en).filter(
    (k) =>
      !needle ||
      k.toLowerCase().includes(needle) ||
      (texts[lang]?.[k] ?? DICT[lang][k] ?? "").toLowerCase().includes(needle),
  );

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-center gap-2">
        {LANGS.map((l) => (
          <button
            key={l.id}
            type="button"
            aria-pressed={lang === l.id}
            onClick={() => setLang(l.id)}
            className={cn("btn btn-sm", lang === l.id ? "btn-primary" : "btn-outline")}
          >
            {l.label}
          </button>
        ))}
        <input
          type="search"
          aria-label="Поиск по текстам"
          placeholder="Поиск по тексту или ключу"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="field-input min-w-48 flex-1"
        />
      </div>
      <p className="mt-2 text-xs text-muted">
        Изменения видны на сайте в течение минуты. Юридические страницы здесь не редактируются.
      </p>
      <ul className="card mt-3 px-4">
        {keys.map((k) => (
          <TextRow key={`${lang}:${k}`} lang={lang} k={k} saved={texts[lang]?.[k]} />
        ))}
      </ul>
    </div>
  );
}
