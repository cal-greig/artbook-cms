// src/pages/api/auth/login.ts
import { getSession } from "@/lib/session";
import { rateLimit } from "@/lib/rateLimit";
import { verifyCredentials } from "@/services/authService";
import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  // Rate limit: 10 attempts per 15 minutes per IP
  const ip = req.headers["x-forwarded-for"]?.toString().split(",")[0].trim()
    ?? req.socket.remoteAddress
    ?? "unknown";

  const limit = rateLimit(`login:${ip}`, { limit: 10, windowMs: 15 * 60_000 });

  if (!limit.allowed) {
    res.setHeader("Retry-After", Math.ceil((limit.resetAt - Date.now()) / 1000));
    return res.status(429).json({ error: "Too many login attempts. Please wait 15 minutes." });
  }

  const { email, password } = req.body as {
    email?: string;
    password?: string;
  };

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  const result = await verifyCredentials(email, password);

  if (!result.success) {
    return res.status(401).json({ error: result.error });
  }

  const session = await getSession(req, res);
  session.user = result.user;
  session.isLoggedIn = true;
  await session.save();

  return res.status(200).json({ message: "Login successful", user: result.user });
}
