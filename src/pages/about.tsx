// src/pages/about.tsx
// TODO: Fill in bio, links, and photo before launch.
// Suggested content:
//   - Short bio (2–3 sentences: who you are, what you make, where you're based)
//   - Current project / the children's book
//   - Social / contact links (Instagram, etc.)

export default function AboutPage() {
  return (
    <section style={{ maxWidth: "680px" }}>
      <h1 style={{ margin: "0 0 1.5rem" }}>About the Artist</h1>

      {/* ── Bio ── replace this paragraph with your own words */}
      <p style={{ lineHeight: "1.75", marginBottom: "1.5rem" }}>
        [Artist bio goes here — a short introduction to your work, style, and background.]
      </p>

      {/* ── Current project ── */}
      <h2 style={{ margin: "0 0 0.75rem" }}>Current project</h2>
      <p style={{ lineHeight: "1.75", marginBottom: "1.5rem" }}>
        [Description of the children&apos;s book project.]
      </p>

      {/* ── Links ── add real hrefs before launch */}
      <h2 style={{ margin: "0 0 0.75rem" }}>Find me online</h2>
      <ul style={{ paddingLeft: "1.25rem", lineHeight: "2" }}>
        <li><a href="https://instagram.com/" target="_blank" rel="noopener noreferrer">Instagram</a></li>
      </ul>
    </section>
  );
}
