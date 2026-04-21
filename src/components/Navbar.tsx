// src/components/Navbar.tsx
import Link from "next/link";
import { useRouter } from "next/router";

const publicLinks = [
  { href: "/", label: "Home" },
  { href: "/gallery", label: "Gallery" },
  { href: "/book", label: "Book" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar() {
  const router = useRouter();

  function isActive(href: string) {
    if (href === "/") return router.pathname === "/";
    return router.pathname.startsWith(href);
  }

  return (
    <nav style={{
      borderBottom: "1px solid #d6d0c7",
      background: "#f2eee8",
      position: "sticky",
      top: 0,
      zIndex: 50,
    }}>
      <div style={{
        maxWidth: "1100px",
        margin: "0 auto",
        padding: "0 1.25rem",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        height: "56px",
      }}>
        <Link href="/" style={{
          fontFamily: "Georgia, serif",
          fontSize: "1.1rem",
          letterSpacing: "0.04em",
          color: "#2a2f36",
          textDecoration: "none",
        }}>
          Artbook
        </Link>

        <div style={{ display: "flex", gap: "0.25rem", alignItems: "center" }}>
          {publicLinks.map(({ href, label }) => (
            <Link key={href} href={href} style={{
              padding: "0.4rem 0.75rem",
              fontSize: "0.9rem",
              borderRadius: "6px",
              textDecoration: "none",
              color: isActive(href) ? "#2a2f36" : "#6b7280",
              fontWeight: isActive(href) ? 500 : 400,
              background: isActive(href) ? "#e9e3d9" : "transparent",
              transition: "color 0.15s, background 0.15s",
            }}>
              {label}
            </Link>
          ))}

          <Link href="/admin" style={{
            padding: "0.35rem 0.75rem",
            fontSize: "0.8rem",
            borderRadius: "6px",
            textDecoration: "none",
            color: "#6b7280",
            border: "1px solid #d6d0c7",
            marginLeft: "0.5rem",
            transition: "color 0.15s, border-color 0.15s",
          }}>
            Admin
          </Link>
        </div>
      </div>
    </nav>
  );
}
