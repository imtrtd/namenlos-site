-- Portfolio of finished works (editable in /admin) and their photos.
create table if not exists works (
  id       text primary key,
  title    text not null,
  style    text not null default '',
  year     text not null default '',
  size     text not null default '',
  img      text not null default '',
  place_en text not null default '',
  place_de text not null default '',
  place_ru text not null default '',
  place_uk text not null default '',
  desc_en  text not null default '',
  desc_de  text not null default '',
  desc_ru  text not null default '',
  desc_uk  text not null default '',
  position integer not null default 0
);

create table if not exists work_images (
  id   serial primary key,
  data bytea not null
);

insert into works (id, title, style, year, size, img, place_en, place_de, place_ru, place_uk, desc_en, desc_de, desc_ru, desc_uk, position) values
  ('p01', 'SACRIFICE', 'Trash Polka', '2025', '~16 cm', '/images/works/text.jpg', 'Forearm', 'Unterarm', 'Предплечье', 'Передпліччя', 'Trash Polka. Raw energy, contrast.', 'Trash Polka. Rohe Energie.', 'Trash Polka. Сырая энергия, контраст.', 'Trash Polka. Сира енергія.', 1),
  ('p02', 'RAVEN', 'Aquarelle', '2024', '~11 cm', '/images/works/bird.jpg', 'Arm', 'Arm', 'Рука', 'Рука', 'Aquarelle. Soft washes.', 'Aquarelle. Weiche Verläufe.', 'Aquarelle. Мягкие переходы.', 'Aquarelle. М’які переходи.', 2),
  ('p03', 'GEOMETRIC', 'Graphic', '2025', '~14 cm', '/images/works/triangle.jpg', 'Chest', 'Brust', 'Грудь', 'Груди', 'Graphic. Hard geometry.', 'Graphic. Harte Geometrie.', 'Graphic. Жёсткая геометрия.', 'Graphic. Жорстка геометрія.', 3),
  ('p04', 'ARM SCRIPT', 'Realism', '2024', '~18 cm', '/images/works/arm.jpg', 'Forearm', 'Unterarm', 'Предплечье', 'Передпліччя', 'Realism. Depth and volume.', 'Realism. Tiefe und Volumen.', 'Realism. Глубина и объём.', 'Realism. Глибина й об’єм.', 4),
  ('p05', 'HAND', 'Graphic', '2025', '~7 cm', '/images/works/hand.jpg', 'Hand', 'Hand', 'Кисть', 'Кисть', 'Graphic on the hand.', 'Graphic an der Hand.', 'Graphic на кисти.', 'Graphic на кисті.', 5),
  ('p06', 'NECK', 'Neo Tribal', '2024', '~9 cm', '/images/works/neck.jpg', 'Neck', 'Hals', 'Шея', 'Шия', 'Neo Tribal on the neck.', 'Neo Tribal am Hals.', 'Neo Tribal на шее.', 'Neo Tribal на шиї.', 6),
  ('p07', 'CHEST', 'Neo Tribal', '2025', '~22 cm', '/images/works/chest.jpg', 'Chest', 'Brust', 'Грудь', 'Груди', 'Large piece on the chest.', 'Großes Stück auf der Brust.', 'Крупная работа на груди.', 'Велика робота на грудях.', 7),
  ('p08', 'BACK WORK', 'Lettering/Graphic', '2024', '~28 cm', '/images/works/back.jpg', 'Back', 'Rücken', 'Спина', 'Спина', 'Type and graphic on the back.', 'Schrift und Grafik auf dem Rücken.', 'Буквы и графика на спине.', 'Літери й графіка на спині.', 8),
  ('p09', 'LEG', 'Gothic/Dark Graphic', '2025', '~19 cm', '/images/works/leg.jpg', 'Leg', 'Bein', 'Нога', 'Нога', 'Dark graphic on the leg.', 'Dunkle Grafik am Bein.', 'Тёмная графика на ноге.', 'Темна графіка на нозі.', 9),
  ('p10', 'FINE LINE', 'Neo Tribal', '2025', '—', '/images/works/fine-line.jpg', '—', '—', '—', '—', 'Fine line, ornament.', 'Feine Linie, Ornament.', 'Тонкая линия, орнамент.', 'Тонка лінія, орнамент.', 10)
on conflict (id) do nothing;
