# About this project

Artbook is a small, self-hosted CMS and portfolio site built for a children's book illustrator. The brief was simple — a place to display original artwork, protect it from AI scraping, manage content through a private admin panel, and receive contact enquiries — without relying on any third-party CMS or paid platform.

## Why these technology choices

**Next.js 14 (Pages Router)** — straightforward file-based routing and `getServerSideProps` / `getStaticProps` give a clean separation between server and client without the complexity of the App Router. For a content site with a handful of pages, this is the right level of abstraction.

**SQLite + better-sqlite3** — the content footprint is small (a few dozen artworks, contact submissions) and the site is single-server. SQLite is a pragmatic choice: zero infrastructure, transactional, fast, and the entire database is a single file that's trivial to back up. Switching to PostgreSQL would be straightforward if the site ever needed to scale.

**iron-session** — stateless encrypted cookies rather than a server-side session store. No Redis dependency, no session table, no infrastructure to manage. Appropriate for a single-admin site.

**Sharp** — the image pipeline runs entirely server-side. Originals are stored privately; only resized, watermarked JPEG copies are ever served. This was a deliberate design decision to protect the artwork from high-resolution scraping and reverse image search discovery.

**Tailwind CSS** — utility classes for layout, with a custom design token palette (warm cream/charcoal) defined in `tailwind.config.ts`. Reusable UI patterns (`.card`, `.btn-primary`, `.image-frame`) are extracted into `globals.css` component classes to avoid repetition.

## What I learned building this

- Designing a Sharp pipeline that handles EXIF stripping, safe filename generation, and watermark compositing correctly took more iteration than expected. The key insight was reading the source file into a buffer once and passing it through multiple Sharp instances, rather than re-reading from disk.

- Rate limiting without adding a Redis dependency: a simple in-memory sliding-window Map in `src/lib/rateLimit.ts` is sufficient for a single-process deployment. The tradeoffs (resets on restart, not shared across instances) are documented in the file.

- UK GDPR compliance for a contact form is simpler than it sounds at this scale: no analytics, strictly necessary cookies only, a clear privacy notice, and a way to delete records. The admin submissions inbox was built with a retention reminder baked in.

- SQLite's WAL mode matters in practice: without it, concurrent reads during image uploads would occasionally lock the database. Two lines of pragma setup eliminated the issue entirely.

## Structure of the admin panel

The admin panel is a server-rendered Next.js section at `/admin`. There's no separate framework or build — it's the same Next.js app, with `requireAuth` called at the top of every API route and `getIronSession` checked in every `getServerSideProps`. The session cookie is `HttpOnly`, `Secure` in production, and signed with a 32-character secret.

## Running locally

```bash
cp .env.example .env    # fill in SESSION_SECRET and WATERMARK_TEXT at minimum
npm install
npm run db:init
npm run db:seed
npm run dev
```

See the main [README](./README.md) for the full setup guide.
