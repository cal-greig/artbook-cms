// src/lib/validateEnv.ts
// Called once at server startup (from _app.tsx server-side or next.config.js).
// Throws clearly if required environment variables are missing or obviously insecure.
// Much better than silently using a bad default in production.

interface EnvError {
  variable: string;
  message: string;
}

export function validateEnv(): void {
  // Only run on the server, and only log/throw — never expose details to the client
  if (typeof window !== "undefined") return;

  const errors: EnvError[] = [];

  // ── Required in all environments ──────────────────────────────────────────

  if (!process.env.SESSION_SECRET) {
    errors.push({
      variable: "SESSION_SECRET",
      message: "Must be set. Generate with: openssl rand -hex 32",
    });
  } else if (process.env.SESSION_SECRET.length < 32) {
    errors.push({
      variable: "SESSION_SECRET",
      message: "Must be at least 32 characters long",
    });
  }

  // ── Warn about obviously unsafe values in production ──────────────────────

  if (process.env.NODE_ENV === "production") {
    if (
      process.env.SESSION_SECRET &&
      ["replace-this", "change-me", "secret", "password"].some((weak) =>
        process.env.SESSION_SECRET!.toLowerCase().includes(weak)
      )
    ) {
      errors.push({
        variable: "SESSION_SECRET",
        message: "Looks like a placeholder — use a real random value in production",
      });
    }

    if (!process.env.NEXT_PUBLIC_SITE_URL) {
      errors.push({
        variable: "NEXT_PUBLIC_SITE_URL",
        message: "Should be set in production (e.g. https://yourdomain.com)",
      });
    }

    if (!process.env.NEXT_PUBLIC_ARTIST_EMAIL) {
      errors.push({
        variable: "NEXT_PUBLIC_ARTIST_EMAIL",
        message: "Should be set — shown on the privacy policy page",
      });
    }

    if (!process.env.NEXT_PUBLIC_HOSTING_PROVIDER) {
      errors.push({
        variable: "NEXT_PUBLIC_HOSTING_PROVIDER",
        message: "Should be set — shown on the privacy policy page (e.g. Railway, Vercel)",
      });
    }

    if (!process.env.WATERMARK_TEXT) {
      // Not a hard error — just a reminder
      console.warn(
        "[artbook] WATERMARK_TEXT is not set — display images will have no watermark"
      );
    }
  }

  if (errors.length > 0) {
    const lines = errors
      .map((e) => `  • ${e.variable}: ${e.message}`)
      .join("\n");
    throw new Error(
      `[artbook] Environment configuration errors:\n${lines}\n\nFix these in your .env file before starting the server.`
    );
  }
}
