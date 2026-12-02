import { useCallback, useEffect, useState } from "react";
import {
  SESSION_STATUSES,
  deleteSession,
  listSessions,
  saveSession,
  type Session,
  type SessionStatus,
} from "@/lib/studio";
import { useAction } from "./use-action";

const STATUS: Record<SessionStatus, string> = {
  new: "Новая заявка",
  confirmed: "Подтверждён",
  done: "Проведён",
  cancelled: "Отменён",
};

const EMPTY: Session = {
  id: 0,
  created: "",
  name: "",
  contact: "",
  instagram: "",
  idea: "",
  placement: "",
  size: "",
  wished: "",
  status: "confirmed",
  date: "",
  time: "",
  price: "",
  note: "",
  photos: [],
};

function SessionForm({ session, onDone }: { session: Session; onDone: () => Promise<void> }) {
  const [form, setForm] = useState(session);
  const { busy, run } = useAction();
  const field = (key: "name" | "contact" | "date" | "time" | "price", label: string, type = "text") => (
    <label className="block">
      <span className="field-label">{label}</span>
      <input
        type={type}
        value={form[key]}
        required={key === "name"}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
        className="field-input mt-1"
      />
    </label>
  );

  return (
    <form
      className="mt-3 grid gap-2 sm:grid-cols-2"
      onSubmit={async (e) => {
        e.preventDefault();
        const { id, name, contact, idea, status, date, time, price, note } = form;
        const ok = await run(() =>
          saveSession({ data: { id, name, contact, idea, status, date, time, price, note } }),
        );
        if (ok) await onDone();
      }}
    >
      {field("name", "Клиент")}
      {field("contact", "Контакт")}
      <label className="block">
        <span className="field-label">Статус</span>
        <select
          value={form.status}
          onChange={(e) => setForm({ ...form, status: e.target.value as SessionStatus })}
          className="field-input mt-1"
        >
          {SESSION_STATUSES.map((id) => (
            <option key={id} value={id}>
              {STATUS[id]}
            </option>
          ))}
        </select>
      </label>
      {field("price", "Цена")}
      {field("date", "Дата сеанса", "date")}
      {field("time", "Время", "time")}
      {(["idea", "note"] as const).map((key) => (
        <label key={key} className="block sm:col-span-2">
          <span className="field-label">{key === "idea" ? "Идея" : "Заметка для себя"}</span>
          <textarea
            rows={2}
            value={form[key]}
            onChange={(e) => setForm({ ...form, [key]: e.target.value })}
            className="field-input mt-1 h-auto py-2"
          />
        </label>
      ))}
      <div className="flex gap-2">
        <button type="submit" disabled={busy} className="btn btn-primary btn-sm">
          Сохранить
        </button>
        {session.id ? (
          <button
            type="button"
            disabled={busy}
            className="btn btn-ghost btn-sm"
            onClick={() => {
              if (window.confirm("Удалить запись вместе с данными клиента?")) {
                void run(() => deleteSession({ data: { id: session.id } }), "Удалено").then(onDone);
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

export function Sessions() {
  const [sessions, setSessions] = useState<Session[] | null>(null);
  const [error, setError] = useState(false);
  const [filter, setFilter] = useState<SessionStatus | "all">("all");
  const [added, setAdded] = useState(0);

  const load = useCallback(async () => {
    try {
      setSessions(await listSessions());
      setError(false);
    } catch {
      setError(true);
    }
  }, []);
  useEffect(() => void load(), [load]);

  const shown = (sessions ?? []).filter((s) => filter === "all" || s.status === filter);

  return (
    <div className="mt-6 space-y-4">
      <details className="card p-4">
        <summary className="cursor-pointer font-display text-xl uppercase text-yellow">
          Добавить сеанс вручную
        </summary>
        <SessionForm
          key={added}
          session={EMPTY}
          onDone={async () => {
            setAdded((n) => n + 1);
            await load();
          }}
        />
      </details>
      <div className="flex flex-wrap gap-2">
        {(["all", ...SESSION_STATUSES] as const).map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={filter === id}
            onClick={() => setFilter(id)}
            className={`btn btn-sm ${filter === id ? "btn-primary" : "btn-outline"}`}
          >
            {id === "all" ? "Все" : STATUS[id]}
          </button>
        ))}
      </div>
      {error ? <p role="alert">Не удалось загрузить записи.</p> : null}
      {sessions === null && !error ? <p className="text-muted">Загрузка…</p> : null}
      {sessions && !shown.length ? <p className="text-muted">Записей нет.</p> : null}
      {shown.map((s) => (
        <details key={s.id} className="card p-4">
          <summary className="cursor-pointer font-display uppercase">
            {s.date ? `${s.date} ${s.time}` : `заявка от ${s.created}`} · {s.name} — {STATUS[s.status]}
          </summary>
          {s.instagram || s.placement || s.size || s.wished ? (
            <p className="mt-2 text-xs text-muted">
              {[
                s.instagram && `Instagram: ${s.instagram}`,
                s.placement && `Место: ${s.placement}`,
                s.size && `Размер: ${s.size}`,
                s.wished && `Желаемое время: ${s.wished}`,
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
          ) : null}
          {s.photos?.length ? (
            <div className="mt-3 flex flex-wrap gap-2">
              {s.photos.map((id) => (
                <a key={id} href={`/api/booking-photo/${id}`} target="_blank" rel="noopener noreferrer">
                  <img
                    src={`/api/booking-photo/${id}`}
                    alt="Фото клиента"
                    loading="lazy"
                    className="size-24 border border-yellow/40 object-cover"
                  />
                </a>
              ))}
            </div>
          ) : null}
          <SessionForm session={s} onDone={load} />
        </details>
      ))}
    </div>
  );
}
