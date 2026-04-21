// src/components/Layout.tsx
import Link from "next/link";
import { ReactNode } from "react";
import Navbar from "./Navbar";

type Props = { children: ReactNode };

export default function Layout({ children }: Props) {
  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <Navbar />
      <main style={{
        maxWidth: "1100px",
        margin: "0 auto",
        padding: "2.5rem 1.25rem",
        width: "100%",
        flex: 1,
      }}>
        {children}
      </main>
      <footer style={{
        borderTop: "1px solid #d6d0c7",
        padding: "1.25rem 1.25rem",
        fontSize: "0.8rem",
      }}>
        <div style={{
          maxWidth: "1100px",
          margin: "0 auto",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "0.5rem",
          color: "#6b7280",
        }}>
          <span>© Artbook Portfolio — all artwork copyright the artist</span>
          <Link href="/privacy" style={{ color: "#6b7280", fontSize: "0.8rem" }}>
            Privacy Policy
          </Link>
        </div>
      </footer>
    </div>
  );
}
