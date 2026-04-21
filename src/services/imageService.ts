// src/services/imageService.ts
// Handles all image processing: resizing, watermarking, and file management.
// Originals are stored privately. Only generated versions are publicly served.
//
// Output format: JPEG for all outputs (original, thumbnail, display).
// Sharp converts any input format (PNG, WebP, TIFF) on ingest.
// mozjpeg encoder is used throughout for better compression at equivalent quality.

import fs from "fs";
import path from "path";
import sharp from "sharp";

// ─── Config (from .env) ────────────────────────────────────────────────────

const ORIGINALS_PATH = process.env.ORIGINALS_PATH || "./uploads/originals";
const TEMP_PATH      = process.env.TEMP_PATH      || "./uploads/temp";
const PUBLIC_GENERATED_PATH =
  process.env.PUBLIC_GENERATED_PATH || "./public/generated";

const THUMBNAIL_WIDTH   = parseInt(process.env.THUMBNAIL_WIDTH   || "400",  10);
const DISPLAY_WIDTH     = parseInt(process.env.DISPLAY_WIDTH     || "1200", 10);
const DISPLAY_QUALITY   = parseInt(process.env.DISPLAY_QUALITY   || "82",   10);
const THUMBNAIL_QUALITY = parseInt(process.env.THUMBNAIL_QUALITY || "75",   10);
const WATERMARK_TEXT    = process.env.WATERMARK_TEXT || "";

// ─── Directory setup ───────────────────────────────────────────────────────

export function ensureDirectories() {
  const dirs = [
    ORIGINALS_PATH,
    TEMP_PATH,
    path.join(PUBLIC_GENERATED_PATH, "display"),
    path.join(PUBLIC_GENERATED_PATH, "thumbnails"),
  ];
  for (const dir of dirs) {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  }
}

// ─── Types ─────────────────────────────────────────────────────────────────

export interface ProcessedImagePaths {
  originalPath:  string; // relative to project root — private, never served
  thumbnailPath: string; // /generated/thumbnails/<slug>.jpg — public URL
  displayPath:   string; // /generated/display/<slug>.jpg   — public URL
}

// ─── Filename safety ───────────────────────────────────────────────────────

/**
 * Strips everything except alphanumerics, hyphens, and underscores.
 * Prevents path traversal regardless of what the caller passes in.
 * Called internally — the upload route already slugifies, but defence-in-depth.
 */
function safeFilename(slug: string): string {
  return slug.replace(/[^a-z0-9\-_]/gi, "-").replace(/-{2,}/g, "-").slice(0, 200);
}

// ─── Core processing ───────────────────────────────────────────────────────

/**
 * Takes a temp file path (just uploaded), saves the original to private storage,
 * then generates a thumbnail and a watermarked display image.
 *
 * Sharp strips EXIF/metadata from all outputs by default.
 * Returns the paths that should be stored in the database.
 */
export async function processUploadedImage(
  tempFilePath: string,
  slug: string,
  watermarkEnabled = true
): Promise<ProcessedImagePaths> {
  ensureDirectories();

  const filename = `${safeFilename(slug)}.jpg`;

  const originalPath   = path.join(ORIGINALS_PATH, filename);
  const thumbnailDest  = path.join(PUBLIC_GENERATED_PATH, "thumbnails", filename);
  const displayDest    = path.join(PUBLIC_GENERATED_PATH, "display",    filename);

  // Read the source file into a buffer once — avoids re-reading disk three times
  const sourceBuffer = fs.readFileSync(tempFilePath);

  // 1. Save original — full quality JPEG, EXIF stripped explicitly.
  // Sharp strips all metadata by default; .withMetadata() is intentionally absent.
  await sharp(sourceBuffer)
    .jpeg({ quality: 100, mozjpeg: true })
    .toFile(originalPath);

  // 2. Generate thumbnail
  await sharp(sourceBuffer)
    .resize(THUMBNAIL_WIDTH, undefined, { withoutEnlargement: true, fit: "inside" })
    .jpeg({ quality: THUMBNAIL_QUALITY, mozjpeg: true })
    .toFile(thumbnailDest);

  // 3. Generate display image — resize first, then watermark if enabled
  const resizedBuffer = await sharp(sourceBuffer)
    .resize(DISPLAY_WIDTH, undefined, { withoutEnlargement: true, fit: "inside" })
    .toBuffer({ resolveWithObject: true });

  if (watermarkEnabled && WATERMARK_TEXT) {
    const { width = DISPLAY_WIDTH, height = 600 } = resizedBuffer.info;
    const watermarkSvg = buildWatermarkSvg(WATERMARK_TEXT, width, height);

    await sharp(resizedBuffer.data)
      .composite([{ input: Buffer.from(watermarkSvg), gravity: "southeast" }])
      .jpeg({ quality: DISPLAY_QUALITY, mozjpeg: true })
      .toFile(displayDest);
  } else {
    await sharp(resizedBuffer.data)
      .jpeg({ quality: DISPLAY_QUALITY, mozjpeg: true })
      .toFile(displayDest);
  }

  // 4. Clean up temp file
  fs.unlinkSync(tempFilePath);

  // Normalise to forward slashes so the stored path is portable across platforms.
  // path.join uses the OS separator; we always want POSIX-style in the DB.
  const normalise = (p: string) => p.split(path.sep).join("/");

  return {
    originalPath:  normalise(path.relative(process.cwd(), originalPath)),
    thumbnailPath: `/generated/thumbnails/${filename}`,
    displayPath:   `/generated/display/${filename}`,
  };
}

// ─── File deletion ─────────────────────────────────────────────────────────

/**
 * Delete the public thumbnail and display image for an artwork.
 * Takes the stored display_path (e.g. "/generated/display/my-art-1234567890.jpg")
 * and removes both the display and thumbnail files.
 *
 * NOTE: do not pass the slug here — filenames include a timestamp suffix that
 * only the stored paths know about.
 */
export function deleteGeneratedFiles(displayPath: string): void {
  // Extract just the filename from the stored public URL path
  const filename = path.basename(displayPath);
  for (const dir of ["thumbnails", "display"]) {
    const filePath = path.join(PUBLIC_GENERATED_PATH, dir, filename);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  }
}

/**
 * Delete the private original file for an artwork.
 * Call only when permanently removing an artwork — this is irreversible.
 *
 * Security: resolves the stored path and confirms it sits inside ORIGINALS_PATH
 * before deleting — prevents path traversal via a crafted DB value.
 */
export function deleteOriginalFile(originalPath: string): void {
  // Normalise any Windows backslashes that may exist in paths written on Windows
  const normalised = originalPath.split(/[\\/]/).join(path.sep);
  const resolved   = path.resolve(normalised);
  const allowed    = path.resolve(ORIGINALS_PATH);

  if (!resolved.startsWith(allowed + path.sep)) {
    console.error(`deleteOriginalFile: refusing to delete outside originals dir: ${resolved}`);
    return;
  }

  if (fs.existsSync(resolved)) fs.unlinkSync(resolved);
}

// ─── Watermark SVG builder ─────────────────────────────────────────────────

/**
 * Builds a semi-transparent SVG watermark overlay.
 * White text with a dark drop shadow — visible on both light and dark images.
 */
function buildWatermarkSvg(
  text: string,
  imageWidth: number,
  imageHeight: number
): string {
  const fontSize  = Math.max(14, Math.min(28, Math.round(imageWidth * 0.022)));
  const padding   = 16;
  const textWidth = text.length * fontSize * 0.55;
  const svgWidth  = Math.round(textWidth + padding * 2);
  const svgHeight = Math.round(fontSize * 1.4 + padding);

  // imageHeight is available for future bottom-offset calculations
  void imageHeight;

  return `<svg width="${svgWidth}" height="${svgHeight}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <filter id="s">
      <feDropShadow dx="1" dy="1" stdDeviation="1.5" flood-color="rgba(0,0,0,0.6)"/>
    </filter>
  </defs>
  <text x="${padding}" y="${fontSize + padding / 2}"
    font-family="Georgia, serif" font-size="${fontSize}"
    fill="rgba(255,255,255,0.75)" filter="url(#s)"
  >${escapeXml(text)}</text>
</svg>`;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

// ─── Validation ────────────────────────────────────────────────────────────

const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp", "image/tiff"];

const MAX_UPLOAD_BYTES = parseInt(process.env.MAX_UPLOAD_SIZE || "20971520", 10);

export function validateImageFile(
  mimetype: string,
  sizeBytes: number
): { valid: true } | { valid: false; error: string } {
  if (!ALLOWED_MIME_TYPES.includes(mimetype)) {
    return { valid: false, error: "File type not allowed. Accepted: JPEG, PNG, WEBP, TIFF" };
  }
  if (sizeBytes > MAX_UPLOAD_BYTES) {
    const maxMb = Math.round(MAX_UPLOAD_BYTES / 1024 / 1024);
    return { valid: false, error: `File too large. Maximum size is ${maxMb}MB` };
  }
  return { valid: true };
}
