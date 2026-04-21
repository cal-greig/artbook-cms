// src/pages/index.tsx
import { getFeaturedPublishedArtworks } from "@/services/artworkService";
import { GetServerSideProps } from "next";
import Image from "next/image";
import Link from "next/link";

type Artwork = {
  id: number;
  title: string;
  slug: string;
  category: string | null;
  thumbnail_path: string | null;
};

type Props = {
  featuredArtworks: Artwork[];
};

export default function HomePage({ featuredArtworks }: Props) {
  return (
    <section>
      {/* Hero */}
      <div style={{ marginBottom: "3.5rem" }}>
        <h1 style={{ margin: "0 0 0.75rem" }}>Portfolio</h1>
        <p style={{ maxWidth: "520px", margin: "0 0 1.75rem" }}>
          Children&apos;s book illustrations and original artwork.
        </p>
        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
          <Link href="/gallery" className="btn-primary">Browse Gallery</Link>
          <Link href="/about" className="btn-secondary">About the Artist</Link>
        </div>
      </div>

      {/* Featured works */}
      <section>
        <h2 style={{ margin: "0 0 1.25rem" }}>Featured Works</h2>

        {featuredArtworks.length === 0 ? (
          <p>No featured artwork yet.</p>
        ) : (
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
            gap: "1.25rem",
          }}>
            {featuredArtworks.map((artwork) => (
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
                        sizes="(max-width: 640px) 100vw, 33vw"
                      />
                    ) : (
                      <div className="image-placeholder">No image</div>
                    )}
                  </div>
                  <h3 className="artwork-title">{artwork.title}</h3>
                  <p className="artwork-category">
                    {artwork.category || "Illustration"}
                  </p>
                </article>
              </Link>
            ))}
          </div>
        )}

        {featuredArtworks.length > 0 && (
          <div style={{ marginTop: "1.75rem" }}>
            <Link href="/gallery" className="btn-secondary">
              View all artwork →
            </Link>
          </div>
        )}
      </section>
    </section>
  );
}

export const getServerSideProps: GetServerSideProps<Props> = async () => {
  const featuredArtworks = getFeaturedPublishedArtworks(3);
  return { props: { featuredArtworks } };
};
