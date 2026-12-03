-- Photos a client attaches to a booking request (references, placement). Private:
-- served only to the signed-in studio admin, never cached publicly.
create table if not exists booking_photos (
  id         serial primary key,
  booking_id integer not null references bookings (id) on delete cascade,
  data       bytea not null,
  width      integer not null,
  height     integer not null,
  created_at timestamptz not null default now()
);
create index if not exists booking_photos_booking_idx on booking_photos (booking_id);
