// src/pages/api/artworks/index.ts
// GET  /api/artworks          — public list of published artworks
// GET  /api/artworks?admin=1  — all artworks (requires auth)

import { getSession } from "@/lib/session";
import { getAllArtworksAdmin, getPublishedArtworks } from "@/services/artworkService";
import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  // Admin mode — return all (published + drafts), requires auth
  if (req.query.admin === "1") {
    const session = await getSession(req, res);
    if (!session.isLoggedIn) {
      return res.status(401).json({ error: "Unauthorised" });
    }
    return res.status(200).json(getAllArtworksAdmin());
  }

  // Public mode — only published artworks
  const section = req.query.section as "gallery" | "book" | undefined;
  return res.status(200).json(getPublishedArtworks(section));
}
