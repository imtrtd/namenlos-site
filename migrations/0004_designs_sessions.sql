-- Ready designs (editable in /admin) and session management for booking requests.
create table if not exists designs (
  id       text primary key,
  title    text not null,
  style    text not null default '',
  price    text not null default '',
  status   text not null default 'available',
  img      text not null default '',
  desc_en  text not null default '',
  desc_de  text not null default '',
  desc_ru  text not null default '',
  desc_uk  text not null default '',
  position integer not null default 0
);

insert into designs (id, title, style, price, status, img, desc_en, desc_de, desc_ru, desc_uk, position) values
  ('d01', 'Fine stem', 'Fine line', '80€', 'available', '/images/ready/fineline-botanical.jpg', 'Delicate botanical stem. Fixed price.', 'Zarter botanischer Stiel. Festpreis.', 'Тонкий ботанический стебель. Фикс.', 'Тонкий ботанічний стебель. Фікс.', 1),
  ('d02', 'Geometry', 'Fine line', '70€', 'available', '/images/ready/fineline-motif.jpg', 'Mini geometry, fine line.', 'Mini-Geometrie, Fine Line.', 'Мини-геометрия, fine line.', 'Міні-геометрія, fine line.', 2),
  ('d03', 'Hard skull', 'Graphic', '100€', 'reserved', '/images/ready/graphic-skull.jpg', 'Hard skull graphic. Reserved.', 'Harter Schädel. Reserviert.', 'Жёсткий череп. Зарезервирован.', 'Жорсткий череп. Зарезервовано.', 3),
  ('d04', 'Dagger rose', 'Graphic', '95€', 'available', '/images/ready/graphic-dagger.jpg', 'Dagger and rose, graphic.', 'Dolch und Rose, Graphic.', 'Кинжал и роза, graphic.', 'Кинджал і троянда, graphic.', 4),
  ('d05', 'Gothic PAIN', 'Lettering', '90€', 'available', '/images/ready/lettering-gothic.jpg', 'Gothic lettering.', 'Gotisches Lettering.', 'Готический леттеринг.', 'Готичний леттерінг.', 5),
  ('d06', 'Script fuel', 'Lettering', '85€', 'ordered', '/images/ready/lettering-script.jpg', 'Script. Ordered / in progress.', 'Script. Bestellt / in Arbeit.', 'Скрипт. Заказан / в работе.', 'Скрипт. Замовлено / в роботі.', 6),
  ('d07', 'Botanical line', 'Fine line', '75€', 'available', '/images/ready/design-botanical.jpg', 'Botanical clean line.', 'Botanik, klare Linie.', 'Ботаника, чистая линия.', 'Ботаніка, чиста лінія.', 7),
  ('d08', 'Hard geometry', 'Graphic', '90€', 'available', '/images/ready/design-geometry.jpg', 'Geometry blackwork.', 'Geometrie Blackwork.', 'Геометрия, blackwork.', 'Геометрія, blackwork.', 8),
  ('d09', 'Punk skull', 'Graphic', '110€', 'available', '/images/ready/design-skull.jpg', 'Punk skull, bold ink.', 'Punk-Schädel, bold ink.', 'Панк-череп, bold ink.', 'Панк-череп, bold ink.', 9),
  ('d10', 'ART mark', 'Lettering', '80€', 'available', '/images/ready/design-lettering-art.jpg', 'Word ART, ornamental.', 'Wort ART, ornamental.', 'Слово ART, ornamental.', 'Слово ART, ornamental.', 10),
  ('d11', 'Classic dagger', 'Traditional', '100€', 'available', '/images/ready/design-dagger-rose.jpg', 'Classic dagger with rose.', 'Klassischer Dolch mit Rose.', 'Классический кинжал с розой.', 'Класичний кинджал з трояндою.', 11),
  ('d12', 'Night moth', 'Fine line', '85€', 'available', '/images/ready/design-moth.jpg', 'Moth, fine line.', 'Motte, Fine Line.', 'Мотылёк, fine line.', 'Метелик, fine line.', 12),
  ('d13', 'Coil snake', 'Blackwork', '120€', 'reserved', '/images/ready/design-snake.jpg', 'Snake blackwork. Reserved.', 'Schlange Blackwork. Reserviert.', 'Змея, blackwork. Reserved.', 'Змія, blackwork. Reserved.', 13),
  ('d14', 'Sigil mark', 'Cybersigilism', '95€', 'available', '/images/ready/design-sigil.jpg', 'Sigil / cybersigilism.', 'Sigil / Cybersigilism.', 'Сигил / cybersigilism.', 'Сигіл / cybersigilism.', 14),
  ('d15', 'Half mandala', 'Ornamental', '105€', 'available', '/images/ready/design-mandala.jpg', 'Half mandala, ornamental.', 'Halb-Mandala, ornamental.', 'Половина мандалы, ornamental.', 'Половина мандали, ornamental.', 15),
  ('d16', 'Broken chain', 'Graphic', '80€', 'available', '/images/ready/design-chain.jpg', 'Chain, graphic punk.', 'Kette, graphic punk.', 'Цепь, graphic punk.', 'Ланцюг, graphic punk.', 16),
  ('d17', 'Moon dagger', 'Gothic', '90€', 'available', '/images/ready/design-moon-dagger.jpg', 'Moon and dagger, gothic line.', 'Mond und Dolch, gothic.', 'Луна и кинжал, gothic line.', 'Місяць і кинджал, gothic.', 17),
  ('d18', 'Corner web', 'Traditional', '70€', 'ordered', '/images/ready/design-web.jpg', 'Web corner piece. Ordered.', 'Spinnennetz Corner. Bestellt.', 'Паутина corner piece. Ordered.', 'Павутина corner. Ordered.', 18)
on conflict (id) do nothing;

create table if not exists design_images (
  id   serial primary key,
  data bytea not null
);

alter table bookings add column if not exists status       text not null default 'new';
alter table bookings add column if not exists session_date text not null default '';
alter table bookings add column if not exists session_time text not null default '';
alter table bookings add column if not exists price        text not null default '';
alter table bookings add column if not exists note         text not null default '';
