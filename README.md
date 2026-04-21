# Artbook — Artist Portfolio CMS

A self-hosted portfolio and CMS for a children's book illustrator. Upload original artwork, generate watermarked display images, manage published/draft status, and receive contact enquiries — all from a private admin panel.

**Stack:** Next.js 14 (Pages Router) · TypeScript · SQLite (better-sqlite3) · iron-session · Sharp · Tailwind CSS

---

## Quick start

```bash
cp .env.example .env        # fill in your values — see Configuration below
npm install
npm run db:init             # create the database and tables
npm run db:seed             # create the admin user from ADMIN_EMAIL / ADMIN_PASSWORD
npm run dev                 # http://localhost:3000
```

**Public site:** http://localhost:3000  
**Admin panel:** http://localhost:3000/admin (login at `/admin/login`)

---

## Features

- **Gallery** — published artworks in a responsive thumbnail grid, each linking to a detail page
- **Book illustrations** — separate section (`/book`) for children's book pages, same pipeline
- **Artwork detail pages** — watermarked display image, title, description, category, copyright notice; statically generated with ISR (60s revalidation)
- **Image pipeline** — uploads processed by Sharp into a private original, a public thumbnail, and a public watermarked display image; originals are never served; EXIF stripped on all outputs
- **Admin CMS** — upload artwork, manage published/draft status, toggle featured, delete
- **Contact submissions** — form submissions stored in SQLite; admin inbox with mark-handled and delete; GDPR retention reminder built in
- **Session auth** — encrypted iron-session cookie; bcrypt password hashing (12 rounds); timing-attack-safe login
- **Rate limiting** — 10 login attempts per 15 min; 5 contact submissions per hour; in-memory sliding window
- **Image protection** — right-click and drag disabled; `X-Robots-Tag: noindex` on all generated images; AI crawlers blocked in `robots.txt`; copyright notice on every detail page
- **Security headers** — `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` on all routes
- **UK GDPR** — privacy policy page, contact form notice, 12-month retention reminder in admin

---

## Routes

### Public
| Route | Description |
|---|---|
| `/` | Homepage with featured artworks |
| `/gallery` | Full published gallery |
| `/book` | Children's book illustrations |
| `/artwork/[slug]` | Individual artwork detail page |
| `/about` | About the artist |
| `/contact` | Contact form |
| `/privacy` | Privacy policy |

### Admin (requires login)
| Route | Description |
|---|---|
| `/admin` | Dashboard with unread submission count |
| `/admin/login` | Login page |
| `/admin/upload` | Upload new artwork |
| `/admin/artworks` | Manage all artworks |
| `/admin/submissions` | Contact form inbox |

### API
| Endpoint | Methods | Description |
|---|---|---|
| `/api/auth/login` | POST | Authenticate admin |
| `/api/auth/logout` | POST | Clear session |
| `/api/artworks` | GET | List published artworks (`?section=book` or `?section=gallery`) |
| `/api/artworks/[id]` | GET · PATCH · DELETE | Single artwork (PATCH/DELETE admin only) |
| `/api/upload` | POST | Multipart image upload (admin only) |
| `/api/contact` | POST | Submit contact form |
| `/api/submissions/[id]` | PATCH · DELETE | Manage submission (admin only) |

---

## Folder structure

```
artbook/
├── data/                           # SQLite database (gitignored — back up separately)
│   └── artbook.db
│
├── public/
│   ├── generated/                  # Resized/watermarked images (gitignored)
│   │   ├── thumbnails/
│   │   └── display/
│   └── robots.txt
│
├── uploads/                        # All gitignored — never committed
│   ├── originals/                  # Full-resolution originals (private, never served)
│   ├── processed/                  # Reserved for future use
│   └── temp/                       # Cleared after each upload
│
├── scripts/
│   ├── initDb.js                   # Create DB schema — npm run db:init
│   └── seedDb.js                   # Create admin user — npm run db:seed
│
└── src/
    ├── lib/
    │   ├── db.ts                   # better-sqlite3 singleton (globalThis in dev)
    │   ├── session.ts              # iron-session config + requireAuth helper
    │   ├── rateLimit.ts            # In-memory sliding-window rate limiter
    │   └── validateEnv.ts          # Startup env checks — throws on misconfiguration
    │
    ├── services/
    │   ├── artworkService.ts       # All DB queries for artworks
    │   ├── authService.ts          # Login / password verification
    │   ├── imageService.ts         # Sharp resizing, watermarking, file deletion
    │   └── submissionService.ts    # DB queries for contact submissions
    │
    ├── components/
    │   ├── Layout.tsx              # Public layout (navbar + footer)
    │   ├── Navbar.tsx              # Navigation with active state
    │   └── AdminLogoutButton.tsx   # Client-side logout button
    │
    ├── pages/
    │   ├── index.tsx               # Homepage (featured artworks)
    │   ├── gallery.tsx             # Public gallery (section=gallery)
    │   ├── book.tsx                # Book illustrations (section=book)
    │   ├── artwork/[slug].tsx      # Artwork detail (ISR, 60s revalidate)
    │   ├── about.tsx
    │   ├── contact.tsx
    │   ├── privacy.tsx
    │   │
    │   ├── admin/
    │   │   ├── index.tsx           # Dashboard
    │   │   ├── login.tsx
    │   │   ├── upload.tsx
    │   │   ├── artworks.tsx        # Manage artworks
    │   │   └── submissions.tsx     # Contact inbox
    │   │
    │   └── api/
    │       ├── auth/login.ts
    │       ├── auth/logout.ts
    │       ├── artworks/index.ts
    │       ├── artworks/[id].ts
    │       ├── submissions/[id].ts
    │       ├── upload.ts
    │       └── contact.ts
    │
    └── styles/
        └── globals.css
```

---

## Configuration

Copy `.env.example` to `.env` and fill in every value before running.

| Variable | Required | Description |
|---|---|---|
| `SESSION_SECRET` | ✅ | Random 32-char string — `openssl rand -hex 32` |
| `SESSION_COOKIE_NAME` | | Cookie name — default `artbook_session` |
| `SESSION_MAX_AGE` | | Cookie lifetime in seconds — default `604800` (7 days) |
| `DATABASE_PATH` | | Path to SQLite file — default `./data/artbook.db` |
| `ADMIN_EMAIL` | ✅ | Email for the initial admin account (`db:seed`) |
| `ADMIN_PASSWORD` | ✅ | Password for the initial admin account — change after first login |
| `NEXT_PUBLIC_SITE_NAME` | | Site title |
| `NEXT_PUBLIC_SITE_URL` | | Full URL in production — e.g. `https://yourdomain.com` |
| `NEXT_PUBLIC_ARTIST_EMAIL` | | Email shown on the privacy policy page |
| `NEXT_PUBLIC_HOSTING_PROVIDER` | | Hosting provider name shown on the privacy policy page |
| `WATERMARK_TEXT` | | Text stamped on display images — e.g. `© Artist Name` (blank = disabled) |
| `DISPLAY_WIDTH` | | Max width of display images in px — default `1200` |
| `THUMBNAIL_WIDTH` | | Max width of thumbnails in px — default `400` |
| `DISPLAY_QUALITY` | | JPEG quality for display images 0–100 — default `82` |
| `THUMBNAIL_QUALITY` | | JPEG quality for thumbnails 0–100 — default `75` |
| `MAX_UPLOAD_SIZE` | | Max upload size in bytes — default `20971520` (20 MB) |

---

## Image pipeline

Every upload goes through four steps:

1. **Temp** — file written to `uploads/temp/` with a UUID filename
2. **Original** — converted to full-quality JPEG, EXIF stripped, moved to `uploads/originals/` (private)
3. **Thumbnail** — resized to `THUMBNAIL_WIDTH`, saved to `public/generated/thumbnails/`
4. **Display** — resized to `DISPLAY_WIDTH`, watermark composited if enabled, saved to `public/generated/display/`

Output is always JPEG (mozjpeg encoder). PNG, WebP, and TIFF inputs are converted on ingest. Only thumbnail and display paths are stored in the database and served publicly. The original is retained for archival purposes and is never exposed via any route.

---

## Architecture notes

**Why SQLite?** The content footprint is small (artworks, contact submissions) and the site is single-server. SQLite gives zero infrastructure overhead, WAL mode handles concurrent reads during uploads, and the entire database is a single file trivial to back up. Switching to PostgreSQL is straightforward if multi-server deployment is ever needed.

**Why iron-session?** Stateless encrypted cookies — no Redis, no session table, no extra infrastructure. Appropriate for a single-admin site where the session never needs to be invalidated server-side except by cookie expiry.

**Rate limiting** is in-memory (`src/lib/rateLimit.ts`). It resets on server restart, which is an acceptable trade-off for a single-process deployment. The limitations are documented in the file. For multi-instance deployments, replace the Map store with Redis.

**File deletion** derives the filename from the `display_path` stored in the database, not the artwork slug. Filenames include a timestamp suffix (`title-1234567890.jpg`) — using the slug alone would silently fail to match.

**Path portability** — `original_path` is normalised to forward slashes before being stored, so the path traversal check in `deleteOriginalFile` works correctly on both Windows (development) and Linux (production).

---

## Security

- All admin routes check `requireAuth` (session) before executing
- Passwords hashed with bcrypt, 12 rounds; dummy hash run on unknown email to prevent timing attacks
- All DB queries use prepared statements — no string interpolation
- File uploads validated for MIME type and size before reaching Sharp
- `uploads/` sits outside `public/` — originals have no URL route
- `SESSION_SECRET` must be a cryptographically random value (validated at startup)
- Security headers on all routes (`X-Frame-Options`, `X-Content-Type-Options`, etc.)

---

## Privacy and data

Contact form collects name, email, and message. Stored in SQLite, used only to respond to enquiries, never shared. Submissions should be deleted when no longer needed — the admin inbox includes a retention reminder. The `/privacy` page contains the full notice.

No analytics, tracking scripts, or third-party cookies are used.

---

## Development notes

**Run `db:init` before `next build`** — `artwork/[slug].tsx` uses `getStaticProps` which queries the DB at build time.

**Hot reload** — `db.ts` uses a `globalThis` singleton to avoid opening multiple SQLite connections during Next.js hot reloads in development.

**DB path consistency** — `db.ts`, `initDb.js`, and `seedDb.js` all default to `./data/artbook.db`. Keep in sync if you change the default.
