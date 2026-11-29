-- Editable site content managed from /admin.
create table if not exists site_texts (
  lang       text not null,
  key        text not null,
  value      text not null,
  updated_at timestamptz not null default now(),
  primary key (lang, key)
);

-- event_date is yyyy-mm-dd text so it compares as a string on both Postgres and PGLite.
create table if not exists events (
  id         text primary key,
  event_date text not null,
  city       text not null,
  venue      text not null default '',
  address    text not null default '',
  tickets    text not null default ''
);

insert into events (id, event_date, city, venue, address, tickets) values
  ('berlin-2410', '2026-10-24', 'Berlin', 'Alte Münze', 'Molkenmarkt 2, 10179 Berlin-Mitte',
   'https://www.eventim-light.com/de/a/66cee86e5f95d22f84e3da80/e/69a9873290e1773b39932a11'),
  ('leipzig-0711', '2026-11-07', 'Leipzig', 'Westhafen', 'Ernst-Keil-Str. 16, 04179 Leipzig',
   'https://www.eventim-light.com/de/a/66cee86e5f95d22f84e3da80/e/6936f25445b22c71e0e921f1'),
  ('nuernberg-2011', '2026-11-20', 'Nürnberg', 'Die Rakete', 'Vogelweiherstr. 64, 90441 Nürnberg',
   'https://www.eventim-light.com/de/a/66cee86e5f95d22f84e3da80/e/695bc5c398cc126ea2638447')
on conflict (id) do nothing;

create table if not exists event_photos (
  id         serial primary key,
  event_id   text not null references events (id) on delete cascade,
  data       bytea not null,
  width      integer not null,
  height     integer not null,
  created_at timestamptz not null default now()
);
create index if not exists event_photos_event_idx on event_photos (event_id);

create table if not exists admin_login_attempts (
  id serial primary key,
  ip text not null,
  at timestamptz not null default now()
);
