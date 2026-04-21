// src/pages/api/artworks/[id].ts
// GET    /api/artworks/:id  — public (published only)
// PATCH  /api/artworks/:id  — admin: update metadata or publish/unpublish
// DELETE /api/artworks/:id  — admin: delete artwork and generated files
 
import { requireAuth } from "@/lib/session";
import {
    deleteArtwork,
    getArtworkByIdAdmin,
    updateArtwork,
} from "@/services/artworkService";
import { deleteGeneratedFiles, deleteOriginalFile } from "@/services/imageService";
import type { NextApiRequest, NextApiResponse } from "next";
 
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const id = parseInt(req.query.id as string, 10);
  if (isNaN(id)) {
    return res.status(400).json({ error: "Invalid ID" });
  }
 
  // ── GET ──────────────────────────────────────────────────────────────────
  if (req.method === "GET") {
    const artwork = getArtworkByIdAdmin(id);
    if (!artwork) {
      return res.status(404).json({ error: "Not found" });
    }
    // Strip private original_path from public response
    const { original_path, ...safe } = artwork;
    void original_path; // explicitly unused
    return res.status(200).json(safe);
  }
 
  // All other methods require auth
  try {
    await requireAuth(req, res);
  } catch {
    return;
  }
 
  // ── PATCH ─────────────────────────────────────────────────────────────────
  if (req.method === "PATCH") {
    const artwork = getArtworkByIdAdmin(id);
    if (!artwork) {
      return res.status(404).json({ error: "Not found" });
    }
 
    const body = req.body as {
      title?: string;
      description?: string;
      category?: string;
      section?: "gallery" | "book";
      featured?: boolean;
      published?: boolean;
      watermarkEnabled?: boolean;
      glazed?: boolean;
    };
 
    const updated = updateArtwork(id, body);
    return res.status(200).json(updated);
  }
 
  // ── DELETE ────────────────────────────────────────────────────────────────
  if (req.method === "DELETE") {
    const artwork = getArtworkByIdAdmin(id);
    if (!artwork) {
      return res.status(404).json({ error: "Not found" });
    }
 
    // Delete generated public files — pass the stored path, not the slug,
    // because filenames include a timestamp suffix the slug doesn't contain.
    if (artwork.display_path) {
      deleteGeneratedFiles(artwork.display_path);
    }
 
    // Delete original (this is permanent — intentional)
    if (artwork.original_path) {
      deleteOriginalFile(artwork.original_path);
    }
 
    const deleted = deleteArtwork(id);
    if (!deleted) {
      return res.status(500).json({ error: "Delete failed" });
    }
 
    return res.status(200).json({ message: "Artwork deleted" });
  }
 
  return res.status(405).json({ error: "Method not allowed" });
}