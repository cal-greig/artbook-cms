// src/services/artworkService.ts
// All database access for artworks lives here.
// API routes and pages import these functions — they never touch db directly.

import db from "@/lib/db";
import slugify from "slugify";

export interface Artwork {
  id: number;
  title: string;
  slug: string;
  description: string | null;
  category: string | null;
  section: "gallery" | "book";
  featured: number;
  published: number;
  original_path: string;
  thumbnail_path: string | null;
  display_path: string | null;
  watermark_enabled: number;
  glazed: number;
  created_at: string;
  updated_at: string;
}

export interface CreateArtworkInput {
  title: string;
  description?: string;
  category?: string;
  section: "gallery" | "book";
  featured?: boolean;
  published?: boolean;
  originalPath: string;
  thumbnailPath?: string;
  displayPath?: string;
  watermarkEnabled?: boolean;
}

export interface UpdateArtworkInput {
  title?: string;
  description?: string;
  category?: string;
  section?: "gallery" | "book";
  featured?: boolean;
  published?: boolean;
  thumbnailPath?: string;
  displayPath?: string;
  watermarkEnabled?: boolean;
  glazed?: boolean;
}

function generateSlug(title: string, excludeId?: number): string {
  const base = slugify(title, { lower: true, strict: true });
  let candidate = base;
  let counter = 2;

  while (true) {
    const existing = db
      .prepare(
        `SELECT id FROM artworks WHERE slug = ?${excludeId ? " AND id != ?" : ""}`
      )
      .get(excludeId ? [candidate, excludeId] : [candidate]) as
      | { id: number }
      | undefined;

    if (!existing) return candidate;
    candidate = `${base}-${counter++}`;
  }
}

export function getPublishedArtworks(section?: "gallery" | "book"): Artwork[] {
  if (section) {
    return db
      .prepare(
        `SELECT * FROM artworks
         WHERE published = 1 AND section = ?
         ORDER BY created_at DESC`
      )
      .all(section) as Artwork[];
  }

  return db
    .prepare(
      `SELECT * FROM artworks
       WHERE published = 1
       ORDER BY created_at DESC`
    )
    .all() as Artwork[];
}

export function getFeaturedPublishedArtworks(limit = 6): Artwork[] {
  return db
    .prepare(
      `SELECT * FROM artworks
       WHERE published = 1 AND featured = 1
       ORDER BY created_at DESC
       LIMIT ?`
    )
    .all(limit) as Artwork[];
}

export function getAllArtworksAdmin(): Artwork[] {
  return db
    .prepare(`SELECT * FROM artworks ORDER BY created_at DESC`)
    .all() as Artwork[];
}

export function getArtworkBySlug(slug: string): Artwork | undefined {
  return db
    .prepare(`SELECT * FROM artworks WHERE slug = ? AND published = 1`)
    .get(slug) as Artwork | undefined;
}

export function getArtworkByIdAdmin(id: number): Artwork | undefined {
  return db
    .prepare(`SELECT * FROM artworks WHERE id = ?`)
    .get(id) as Artwork | undefined;
}

export function createArtwork(input: CreateArtworkInput): Artwork {
  const slug = generateSlug(input.title);

  const result = db
    .prepare(
      `INSERT INTO artworks
         (title, slug, description, category, section, featured, published,
          original_path, thumbnail_path, display_path, watermark_enabled)
       VALUES
         (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      input.title,
      slug,
      input.description ?? null,
      input.category ?? null,
      input.section,
      input.featured ? 1 : 0,
      input.published ? 1 : 0,
      input.originalPath,
      input.thumbnailPath ?? null,
      input.displayPath ?? null,
      input.watermarkEnabled !== false ? 1 : 0
    );

  return getArtworkByIdAdmin(result.lastInsertRowid as number)!;
}

export function updateArtwork(
  id: number,
  input: UpdateArtworkInput
): Artwork | undefined {
  const fields: string[] = [];
  const values: unknown[] = [];

  if (input.title !== undefined) {
    fields.push("title = ?");
    values.push(input.title);
    fields.push("slug = ?");
    values.push(generateSlug(input.title, id));
  }

  if (input.description !== undefined) {
    fields.push("description = ?");
    values.push(input.description);
  }

  if (input.category !== undefined) {
    fields.push("category = ?");
    values.push(input.category);
  }

  if (input.section !== undefined) {
    fields.push("section = ?");
    values.push(input.section);
  }

  if (input.featured !== undefined) {
    fields.push("featured = ?");
    values.push(input.featured ? 1 : 0);
  }

  if (input.published !== undefined) {
    fields.push("published = ?");
    values.push(input.published ? 1 : 0);
  }

  if (input.thumbnailPath !== undefined) {
    fields.push("thumbnail_path = ?");
    values.push(input.thumbnailPath);
  }

  if (input.displayPath !== undefined) {
    fields.push("display_path = ?");
    values.push(input.displayPath);
  }

  if (input.watermarkEnabled !== undefined) {
    fields.push("watermark_enabled = ?");
    values.push(input.watermarkEnabled ? 1 : 0);
  }

  if (input.glazed !== undefined) {
    fields.push("glazed = ?");
    values.push(input.glazed ? 1 : 0);
  }

  if (fields.length === 0) return getArtworkByIdAdmin(id);

  values.push(id);

  db.prepare(`UPDATE artworks SET ${fields.join(", ")} WHERE id = ?`).run(
    ...values
  );

  return getArtworkByIdAdmin(id);
}

export function deleteArtwork(id: number): boolean {
  const result = db.prepare(`DELETE FROM artworks WHERE id = ?`).run(id);
  return result.changes > 0;
}

export function setPublished(id: number, published: boolean): void {
  db.prepare(`UPDATE artworks SET published = ? WHERE id = ?`).run(
    published ? 1 : 0,
    id
  );
}