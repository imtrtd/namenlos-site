# Переезд на Hosting.UA + смена серверов имён

Сайт остаётся тем же приложением (TanStack Start + Postgres), но живёт на хостинге
`vh3.hosting.ua` вместо Cloudflare Pages. Домен переезжает в другой аккаунт Cloudflare,
поэтому Cloudflare просит поменять серверы имён у регистратора PDR.

## 1. Сначала записи в новой зоне, потом серверы имён

Порядок важен: если поменять серверы имён раньше, чем в новой зоне появятся записи
почты, отвалится почта iCloud на домене. Cloudflare при добавлении домена сам
сканирует и переносит записи — проверь, что все на месте:

| Тип | Имя | Значение |
| --- | --- | --- |
| A | `@` | `178.63.64.121`, проксируется (сейчас записи нет — её надо добавить) |
| A | `www` | `178.63.64.121`, проксируется (уже переведена под прокси Cloudflare) |
| A | `app` | `178.63.64.121`, проксируется (уже переведена под прокси Cloudflare) |
| MX | `@` | `10 mx01.mail.icloud.com`, `10 mx02.mail.icloud.com` |
| TXT | `@` | `apple-domain=AIVEdKjmKS19r1fj` |
| TXT | `@` | `v=spf1 include:icloud.com ~all` |
| CNAME | `sig1._domainkey` | `sig1.dkim.namenlos.tattoo.at.icloudmailadmin.com` |
| TXT | `@` | `replit-verify=d943709c-c291-4acc-9b25-18c0ba35f488` (только если Replit ещё нужен) |

CAA и `_dmarc` у домена нет — добавлять не нужно.

Последнее изменение зоны — 14.12, 21:48 UTC (SOA 2422761384): `www` и `app`
перевели с серого 178.63.64.121 на прокси Cloudflare. Apex-записи всё ещё нет,
поэтому `namenlos.tattoo` не открывается; HTTPS на `www` заработает, когда
Cloudflare выпустит сертификат — обычно до 15 минут после добавления записи.

SSL при прокси (оранжевое облако): Cloudflare SSL/TLS → **Full (strict)** и
Cloudflare Origin-сертификат на хостинге. При сером облаке — бесплатный AutoSSL
Hosting.UA, прокси включать не нужно.

## 2. Серверы имён у регистратора

Регистратор — PDR Ltd. (PublicDomainRegistry.com). Сейчас у домена `kip.ns.cloudflare.com`
и `coco.ns.cloudflare.com`; в панели PDR их надо заменить на пару, которую показывает
новый аккаунт Cloudflare (DNS → Records → Nameservers). После смены домен отвечает из
новой зоны; старую зону не удаляй несколько дней — это откат.

## 3. Приложение на хостинге

1. cPanel → **Setup Node.js App** → Create application: Node.js 22, mode Production,
   application root `namenlos.tattoo`, application URL `https://namenlos.tattoo`,
   startup file `app.mjs`.
2. Переменные окружения там же: `DATABASE_URL` (Neon — тот же, что у Pages),
   `ADMIN_PASSWORD` (от 12 символов, иначе кабинет закрыт), `TELEGRAM_BOT_TOKEN`,
   `TELEGRAM_CHAT_ID`, `RESEND_API_KEY`, `BOOKING_NOTIFY_EMAIL`, `BOOKING_NOTIFY_FROM`,
   `BOOKING_WEBHOOK_URL`.
3. cPanel → **SSH Access** → Manage keys: вставить публичную половину ключа, приватную
   положить в секреты GitHub (см. ниже).
4. Actions → **Deploy to Hosting.UA** → Run workflow. Он собирает Node-сервер
   (`npm run build:node`), применяет миграции и раскладывает `.output` в каталог
   приложения, затем перезапускает приложение через `tmp/restart.txt`.

Секреты для этого workflow: `HOSTING_UA_HOST` (`vh3.hosting.ua`), `HOSTING_UA_USER`,
`HOSTING_UA_DIR` (`/home/USER/namenlos.tattoo`), `HOSTING_UA_SSH_KEY`, `DATABASE_URL`.

## 4. Проверка и откат

- `https://namenlos.tattoo/` — главная, `https://namenlos.tattoo/admin` — кабинет:
  если видно только «не задан пароль», значит база и таблицы на месте.
- Пока домен не переключён, сайт живёт на `https://namenlos-tattoo.pages.dev`;
  деплой Pages продолжает работать на каждый push и остаётся откатом.
- После переезда: убрать домен из Pages → Custom domains и отключить
  `.github/workflows/cloudflare-pages.yml`, чтобы не было двух копий сайта.
