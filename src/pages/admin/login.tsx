// src/pages/admin/login.tsx
import { SessionData, sessionOptions } from "@/lib/session";
import { getIronSession } from "iron-session";
import { GetServerSideProps } from "next";
import { useRouter } from "next/router";
import { FormEvent, useState } from "react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Login failed");
        setLoading(false);
        return;
      }
      await router.push("/admin");
    } catch {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  }

  return (
    <section style={{ maxWidth: "420px" }}>
      <h1 style={{ margin: "0 0 0.5rem" }}>Admin Login</h1>
      <p style={{ margin: "0 0 1.75rem" }}>Sign in to manage artwork and site content.</p>

      <form onSubmit={handleSubmit} style={{ display: "grid", gap: "1.25rem" }}>
        <label className="form-label">
          Email
          <input
            type="email"
            name="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
        </label>

        <label className="form-label">
          Password
          <input
            type="password"
            name="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
        </label>

        {error && (
          <p className="form-error" style={{ margin: 0 }}>{error}</p>
        )}

        <button type="submit" disabled={loading} className="btn-primary"
          style={{ justifySelf: "start" }}>
          {loading ? "Logging in…" : "Log in"}
        </button>
      </form>
    </section>
  );
}

export const getServerSideProps: GetServerSideProps = async ({ req, res }) => {
  const session = await getIronSession<SessionData>(req, res, sessionOptions);
  if (session.isLoggedIn && session.user) {
    return { redirect: { destination: "/admin", permanent: false } };
  }
  return { props: {} };
};
