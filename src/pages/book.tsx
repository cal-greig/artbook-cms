// src/pages/book.tsx
// Public gallery for children's book illustrations (section = "book").
// Structurally identical to gallery.tsx — kept separate so each section
// can evolve its layout independently.

import { getPublishedArtworks, type Artwork } from "@/services/artworkService";
import { GetServerSideProps } from "next";
import Image from "next/image";
import Link from "next/link";

type Props = { artworks: Artwork[] };

export default function BookPage({ artworks }: Props) {
  return (
    <section>
      <header style={{ marginBottom: "2rem" }}>
        <h1 style={{ margin: "0 0 0.5rem" }}>Children&apos;s Book Illustrations</h1>
        <p style={{ margin: 0 }}>
          Illustrations from current and past children&apos;s book projects.
        </p>
      </header>

      {artworks.length === 0 ? (
        <p>No book illustrations published yet — check back soon.</p>
      ) : (
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
          gap: "1.5rem",
        }}>
          {artworks.map((artwork) => (
            <Link
              key={artwork.id}
              href={`/artwork/${artwork.slug}`}
              style={{ textDecoration: "none", display: "block" }}
            >
              <article className="card">
                <div className="card-image">
                  {artwork.thumbnail_path ? (
                    <Image
                      src={artwork.thumbnail_path}
                      alt={artwork.title}
                      fill
                      className="protected-image"
                      style={{ objectFit: "contain" }}
                      draggable={false}
                      onContextMenu={(e) => e.preventDefault()}
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                  ) : (
                    <div className="image-placeholder">No image</div>
                  )}
                </div>

                <h2 className="artwork-title">{artwork.title}</h2>
                {artwork.category && (
                  <p className="artwork-category">{artwork.category}</p>
                )}
                <span className="artwork-cta">
                  View illustration
                  <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12"
                    viewBox="0 0 24 24" fill="none" stroke="currentColor"
                    strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
                    aria-hidden="true">
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </span>
              </article>
            </Link>
          ))}
        </div>
      )}

      <p className="copyright-note">
        © All artwork copyright the artist. No reproduction or use for AI training permitted.
      </p>
    </section>
  );
}

export const getServerSideProps: GetServerSideProps<Props> = async () => ({
  props: { artworks: getPublishedArtworks("book") },
});
