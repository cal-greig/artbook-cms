// src/pages/artwork/[slug].tsx
import { getArtworkBySlug, getPublishedArtworks, type Artwork } from "@/services/artworkService";
import { GetStaticPaths, GetStaticProps } from "next";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/router";

type Props = { artwork: Artwork };

export default function ArtworkDetailPage({ artwork }: Props) {
  const router = useRouter();

  if (router.isFallback) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "50vh" }}>
        <p className="artwork-category">Loading…</p>
      </div>
    );
  }

  const imageSrc = artwork.display_path || artwork.thumbnail_path;

  return (
    <article>
      {/* Back link — returns to the section the artwork belongs to */}
      <nav style={{ marginBottom: "2rem" }}>
        <Link
          href={artwork.section === "book" ? "/book" : "/gallery"}
          style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", fontSize: "0.875rem" }}
          className="artwork-category"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16"
            viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M19 12H5M12 5l-7 7 7 7" />
          </svg>
          {artwork.section === "book" ? "Back to Book Illustrations" : "Back to Gallery"}
        </Link>
      </nav>

      <div className="detail-layout">
        {/* Image */}
        <div className="image-frame-detail">
          {imageSrc ? (
            <Image
              src={imageSrc}
              alt={artwork.title}
              fill
              priority
              className="protected-image"
              style={{ objectFit: "contain" }}
              draggable={false}
              onContextMenu={(e) => e.preventDefault()}
              sizes="(max-width: 768px) 100vw, 70vw"
            />
          ) : (
            <div className="image-placeholder">Image not available</div>
          )}
        </div>

        {/* Metadata */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div>
            <h1 style={{ margin: "0 0 0.75rem" }}>{artwork.title}</h1>
            <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
              {artwork.category && (
                <span className="badge-category">{artwork.category}</span>
              )}
              {artwork.section === "book" && (
                <span className="badge-section">Book Illustration</span>
              )}
            </div>
          </div>

          {artwork.description && (
            <p style={{ lineHeight: "1.7", margin: 0 }}>{artwork.description}</p>
          )}

          <div style={{ marginTop: "auto", paddingTop: "1.5rem", borderTop: "1px solid" }}
            className="border-borderSoft">
            <p className="copyright-note" style={{ margin: 0, marginTop: 0 }}>
              © All artwork copyright the artist. No reproduction or use for AI training permitted.
            </p>
          </div>
        </div>
      </div>

      <style>{`
        .detail-layout {
          display: grid;
          grid-template-columns: 1fr;
          gap: 2.5rem;
        }
        @media (min-width: 768px) {
          .detail-layout {
            grid-template-columns: 2fr 1fr;
          }
        }
      `}</style>
    </article>
  );
}

export const getStaticPaths: GetStaticPaths = async () => {
  const artworks = getPublishedArtworks();
  return {
    paths: artworks.map((a) => ({ params: { slug: a.slug } })),
    fallback: "blocking",
  };
};

export const getStaticProps: GetStaticProps<Props> = async ({ params }) => {
  const slug = params?.slug as string;
  const artwork = getArtworkBySlug(slug);
  if (!artwork) return { notFound: true };
  return { props: { artwork }, revalidate: 60 };
};
