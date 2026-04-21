// src/pages/api/contact.ts
import db from "@/lib/db";
import { rateLimit } from "@/lib/rateLimit";
import type { NextApiRequest, NextApiResponse } from "next";

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  // Rate limit: 5 submissions per hour per IP
  const ip = req.headers["x-forwarded-for"]?.toString().split(",")[0].trim()
    ?? req.socket.remoteAddress
    ?? "unknown";

  const limit = rateLimit(`contact:${ip}`, { limit: 5, windowMs: 60 * 60_000 });

  if (!limit.allowed) {
    res.setHeader("Retry-After", Math.ceil((limit.resetAt - Date.now()) / 1000));
    return res.status(429).json({ error: "Too many submissions. Please try again later." });
  }

  const { name, email, message } = req.body as {
    name?: string;
    email?: string;
    message?: string;
  };

  if (!name?.trim() || !email?.trim() || !message?.trim()) {
    return res.status(400).json({ error: "All fields are required" });
  }

  // Basic email format check
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: "Invalid email address" });
  }

  // Field length limits — prevent oversized payloads reaching the DB
  if (name.trim().length > 100) {
    return res.status(400).json({ error: "Name is too long" });
  }
  if (email.trim().length > 254) {
    return res.status(400).json({ error: "Email address is too long" });
  }
  if (message.trim().length > 5000) {
    return res.status(400).json({ error: "Message is too long (max 5000 characters)" });
  }

  db.prepare(
    `INSERT INTO contact_submissions (name, email, message)
     VALUES (?, ?, ?)`
  ).run(name.trim(), email.trim().toLowerCase(), message.trim());

  return res.status(200).json({ message: "Message received" });
}
