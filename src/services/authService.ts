// src/services/authService.ts
// Login verification logic lives here, keeping it out of the API route.

import db from "@/lib/db";
import bcrypt from "bcryptjs";

interface DbUser {
  id: number;
  email: string;
  password_hash: string;
  role: string;
}

export interface AuthResult {
  success: true;
  user: { id: number; email: string; role: string };
}

export interface AuthFailure {
  success: false;
  error: string;
}

/**
 * Verify email + password against the database.
 * Returns the user on success, or an error string on failure.
 * Deliberately vague error messages to avoid user enumeration.
 */
export async function verifyCredentials(
  email: string,
  password: string
): Promise<AuthResult | AuthFailure> {
  const normalised = email.trim().toLowerCase();

  const user = db
    .prepare(
      `SELECT id, email, password_hash, role FROM users WHERE email = ? LIMIT 1`
    )
    .get(normalised) as DbUser | undefined;

  // Always run bcrypt even if user not found — prevents timing attacks
  const hash = user?.password_hash ?? "$2b$12$invalidhashfortimingprotection000000";
  const valid = await bcrypt.compare(password, hash);

  if (!user || !valid) {
    return { success: false, error: "Invalid credentials" };
  }

  return {
    success: true,
    user: { id: user.id, email: user.email, role: user.role },
  };
}
