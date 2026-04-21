// src/lib/session.ts
import { getIronSession, SessionOptions } from "iron-session";
import { NextApiRequest, NextApiResponse } from "next";

// Shape of the data stored inside the encrypted cookie
export interface SessionData {
  user?: {
    id: number;
    email: string;
    role: string;
  };
  isLoggedIn: boolean;
}

export const sessionOptions: SessionOptions = {
  password: process.env.SESSION_SECRET as string,
  cookieName: process.env.SESSION_COOKIE_NAME || "artbook_session",
  cookieOptions: {
    secure: process.env.NODE_ENV === "production",
    httpOnly: true,
    maxAge: parseInt(process.env.SESSION_MAX_AGE || "604800", 10),
    sameSite: "lax",
  },
};

// Convenience wrapper for API routes
export async function getSession(req: NextApiRequest, res: NextApiResponse) {
  const session = await getIronSession<SessionData>(req, res, sessionOptions);

  if (typeof session.isLoggedIn !== "boolean") {
    session.isLoggedIn = false;
  }

  return session;
}

// Use this in admin API routes
export async function requireAuth(
  req: NextApiRequest,
  res: NextApiResponse
): Promise<NonNullable<SessionData["user"]>> {
  const session = await getSession(req, res);

  if (!session.isLoggedIn || !session.user) {
    res.status(401).json({ error: "Unauthorised" });
    throw new Error("Unauthorised");
  }

  return session.user;
}