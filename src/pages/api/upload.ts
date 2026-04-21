// src/pages/api/upload.ts
// Receives a multipart upload from the admin upload form.
// Validates, processes through Sharp, saves to DB.

import { requireAuth } from "@/lib/session";
import { createArtwork } from "@/services/artworkService";
import {
    ensureDirectories,
    processUploadedImage,
    validateImageFile,
} from "@/services/imageService";
import { randomUUID } from "crypto";
import multer from "multer";
import type { NextApiRequest, NextApiResponse } from "next";
import path from "path";

// ─── Multer config ─────────────────────────────────────────────────────────

const TEMP_PATH = process.env.TEMP_PATH || "./uploads/temp";

// Store uploads in temp folder — imageService will move them after processing
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    ensureDirectories();
    cb(null, TEMP_PATH);
  },
  filename: (_req, _file, cb) => {
    // Use a UUID to avoid any path traversal or filename collision
    cb(null, `${randomUUID()}${path.extname(_file.originalname)}`);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: parseInt(process.env.MAX_UPLOAD_SIZE || "20971520", 10),
  },
  fileFilter: (_req, file, cb) => {
    const result = validateImageFile(file.mimetype, 0); // size checked by limits
    if (!result.valid) {
      cb(new Error(result.error));
    } else {
      cb(null, true);
    }
  },
});

// ─── Disable Next.js body parser (multer handles it) ──────────────────────

export const config = {
  api: {
    bodyParser: false,
  },
};

// ─── Util: promisify multer middleware ────────────────────────────────────

function runMiddleware(
  req: NextApiRequest,
  res: NextApiResponse,
  fn: Function
): Promise<void> {
  return new Promise((resolve, reject) => {
    fn(req, res, (result: unknown) => {
      if (result instanceof Error) {
        reject(result);
      } else {
        resolve();
      }
    });
  });
}

// ─── Handler ───────────────────────────────────────────────────────────────

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  // Auth check first — no unauthenticated uploads
  try {
    await requireAuth(req, res);
  } catch {
    return; // requireAuth already sent the 401
  }

  // Parse the multipart form
  try {
    await runMiddleware(req, res, upload.single("image"));
  } catch (err) {
    const message = err instanceof Error ? err.message : "Upload failed";
    return res.status(400).json({ error: message });
  }

  // multer attaches the file to req
  const file = (req as NextApiRequest & { file?: Express.Multer.File }).file;

  if (!file) {
    return res.status(400).json({ error: "No image file provided" });
  }

  // Read text fields from the parsed body
  const body = req.body as {
    title?: string;
    description?: string;
    category?: string;
    section?: string;
    featured?: string;
    published?: string;
    watermarkEnabled?: string;
  };

  if (!body.title?.trim()) {
    return res.status(400).json({ error: "Title is required" });
  }

  const section = body.section === "book" ? "book" : "gallery";
  const watermarkEnabled = body.watermarkEnabled !== "false";

  try {
    // Slugify the title for file naming — artworkService will generate the DB slug
    const tempSlug = body.title
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    // Run Sharp pipeline
    const paths = await processUploadedImage(
      file.path,
      `${tempSlug}-${Date.now()}`,
      watermarkEnabled
    );

    // Save to database
    const artwork = createArtwork({
      title: body.title.trim(),
      description: body.description?.trim() || undefined,
      category: body.category?.trim() || undefined,
      section,
      featured: body.featured === "true",
      published: body.published === "true",
      originalPath: paths.originalPath,
      thumbnailPath: paths.thumbnailPath,
      displayPath: paths.displayPath,
      watermarkEnabled,
    });

    return res.status(201).json({ message: "Artwork uploaded", artwork });
  } catch (err) {
    console.error("Upload processing error:", err);
    return res.status(500).json({ error: "Image processing failed" });
  }
}
