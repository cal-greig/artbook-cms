// src/pages/admin/artworks.tsx
// Lists all artworks (published + drafts) with publish toggle and delete.

import { SessionData, sessionOptions } from "@/lib/session";
import { getAllArtworksAdmin, type Artwork } from "@/services/artworkService";
import { getIronSession } from "iron-session";
import { GetServerSideProps } from "next";
import Link from "next/link";
import { useState } from "react";

type Props = {
  initialArtworks: Artwork[];
};

export default function AdminArtworksPage({ initialArtworks }: Props) {
  const [artworks, setArtworks] = useState<Artwork[]>(initialArtworks);
  const [busy, setBusy] = useState<number | null>(null); // id of artwork being acted on

  async function togglePublished(artwork: Artwork) {
    setBusy(artwork.id);
    try {
      const res = await fetch(`/api/artworks/${artwork.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ published: !artwork.published }),
      });
      if (res.ok) {
        setArtworks((prev) =>
          prev.map((a) =>
            a.id === artwork.id ? { ...a, published: artwork.published ? 0 : 1 } : a
          )
        );
      }
    } finally {
      setBusy(null);
    }
  }

  async function handleDelete(artwork: Artwork) {
    if (!confirm(`Delete "${artwork.title}"? This cannot be undone.`)) return;
    setBusy(artwork.id);
    try {
      const res = await fetch(`/api/artworks/${artwork.id}`, { method: "DELETE" });
      if (res.ok) {
        setArtworks((prev) => prev.filter((a) => a.id !== artwork.id));
      }
    } finally {
      setBusy(null);
    }
  }

  return (
    <section>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
        <h1>Manage Artworks</h1>
        <Link href="/admin/upload" className="btn-primary">
          + Upload New
        </Link>
      </div>

      {artworks.length === 0 ? (
        <p>No artworks yet. <Link href="/admin/upload">Upload your first piece.</Link></p>
      ) : (
        <table className="admin-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Section</th>
              <th>Category</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {artworks.map((artwork) => (
              <tr key={artwork.id}>
                <td>
                  <strong>{artwork.title}</strong>
                  {artwork.featured ? (
                    <span style={{ marginLeft: "0.5rem", fontSize: "0.75rem", color: "#d4a017" }}>★ Featured</span>
                  ) : null}
                </td>
                <td style={{ textTransform: "capitalize" }}>{artwork.section}</td>
                <td className="text-muted">{artwork.category || "—"}</td>
                <td>
                  <span className={artwork.published ? "badge-published" : "badge-draft"}>
                    {artwork.published ? "Published" : "Draft"}
                  </span>
                </td>
                <td>
                  <div style={{ display: "flex", gap: "0.75rem" }}>
                    <button
                      onClick={() => togglePublished(artwork)}
                      disabled={busy === artwork.id}
                      className="admin-action-btn"
                    >
                      {artwork.published ? "Unpublish" : "Publish"}
                    </button>
                    <button
                      onClick={() => handleDelete(artwork)}
                      disabled={busy === artwork.id}
                      className="admin-action-btn-danger"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

export const getServerSideProps: GetServerSideProps<Props> = async ({ req, res }) => {
  const session = await getIronSession<SessionData>(req, res, sessionOptions);
  if (!session.isLoggedIn || !session.user) {
    return { redirect: { destination: "/admin/login", permanent: false } };
  }
  return {
    props: {
      initialArtworks: getAllArtworksAdmin(),
    },
  };
};
