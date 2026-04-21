// src/pages/admin/upload.tsx
import { SessionData, sessionOptions } from "@/lib/session";
import { getIronSession } from "iron-session";
import { GetServerSideProps } from "next";
import Link from "next/link";
import { useRouter } from "next/router";
import { FormEvent, useRef, useState } from "react";

type Props = {
  user: { id: number; email: string; role: string };
};

export default function AdminUploadPage({ user }: Props) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError]     = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);

    const formData = new FormData(e.currentTarget);
    formData.set("featured",        formData.get("featured")        === "on" ? "true" : "false");
    formData.set("published",       formData.get("published")       === "on" ? "true" : "false");
    formData.set("watermarkEnabled",formData.get("watermarkEnabled")=== "on" ? "true" : "false");

    try {
      const res  = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Upload failed");
        setSubmitting(false);
        return;
      }

      setSuccess(`"${data.artwork.title}" uploaded successfully.`);
      formRef.current?.reset();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section style={{ maxWidth: "680px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.75rem" }}>
        <div>
          <h1 style={{ margin: "0 0 0.25rem" }}>Upload Artwork</h1>
          <p style={{ margin: 0, fontSize: "0.875rem" }} className="text-muted">
            Signed in as {user.email}
          </p>
        </div>
        <Link href="/admin" className="text-muted" style={{ fontSize: "0.875rem" }}>
          ← Dashboard
        </Link>
      </div>

      {success && (
        <div className="success-banner" style={{ marginBottom: "1.25rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span>✓ {success}</span>
          <button
            type="button"
            onClick={() => router.push("/admin/artworks")}
            style={{ background: "none", border: "none", color: "inherit",
              cursor: "pointer", textDecoration: "underline", fontSize: "0.875rem" }}
          >
            View all artworks
          </button>
        </div>
      )}

      {error && (
        <p className="form-error" style={{ marginBottom: "1rem" }}>✗ {error}</p>
      )}

      <form ref={formRef} onSubmit={handleSubmit} style={{ display: "grid", gap: "1.25rem" }}>

        <label className="form-label">
          Title *
          <input type="text" name="title" required />
        </label>

        <label className="form-label">
          Description
          <textarea name="description" rows={4} />
        </label>

        <label className="form-label">
          Category
          <input type="text" name="category" placeholder="e.g. Illustration, Sketch, Character" />
        </label>

        <label className="form-label">
          Section
          <select name="section">
            <option value="gallery">Gallery</option>
            <option value="book">Children&apos;s Book</option>
          </select>
        </label>

        <label className="form-label">
          Artwork file * — JPEG, PNG, WEBP or TIFF, max 20 MB
          <input
            type="file"
            name="image"
            accept="image/jpeg,image/png,image/webp,image/tiff"
            required
            style={{ padding: "0.4rem 0" }}
          />
        </label>

        <div style={{ display: "flex", flexDirection: "column", gap: "0.625rem" }}>
          <label className="checkbox-label">
            <input type="checkbox" name="watermarkEnabled" defaultChecked />
            Add watermark to display image
          </label>
          <label className="checkbox-label">
            <input type="checkbox" name="featured" />
            Featured — show on homepage
          </label>
          <label className="checkbox-label">
            <input type="checkbox" name="published" />
            Published — visible to visitors immediately
          </label>
        </div>

        <div>
          <button
            type="submit"
            disabled={submitting}
            className="btn-primary"
            style={{ minWidth: "160px" }}
          >
            {submitting ? "Uploading…" : "Upload Artwork"}
          </button>
        </div>
      </form>
    </section>
  );
}

export const getServerSideProps: GetServerSideProps<Props> = async ({ req, res }) => {
  const session = await getIronSession<SessionData>(req, res, sessionOptions);
  if (!session.isLoggedIn || !session.user) {
    return { redirect: { destination: "/admin/login", permanent: false } };
  }
  return { props: { user: session.user } };
};
