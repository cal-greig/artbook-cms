// src/pages/admin/index.tsx
import AdminLogoutButton from "@/components/AdminLogoutButton";
import { SessionData, sessionOptions } from "@/lib/session";
import { getAllSubmissions } from "@/services/submissionService";
import { getIronSession } from "iron-session";
import { GetServerSideProps } from "next";
import Link from "next/link";

type Props = {
  user: { id: number; email: string; role: string };
  unreadCount: number;
};

export default function AdminDashboardPage({ user, unreadCount }: Props) {
  return (
    <section>
      <div style={{ marginBottom: "2rem" }}>
        <h1 style={{ margin: "0 0 0.25rem" }}>Admin Dashboard</h1>
        <p style={{ margin: 0, fontSize: "0.875rem" }} className="text-muted">
          Signed in as {user.email}
        </p>
      </div>

      <div style={{ marginBottom: "2rem" }}>
        <AdminLogoutButton />
      </div>

      <nav style={{ display: "grid", gap: "0.75rem", maxWidth: "380px" }}>
        <Link href="/admin/upload" className="btn-primary" style={{ textAlign: "center", textDecoration: "none" }}>
          Upload Artwork
        </Link>

        <Link href="/admin/artworks" className="btn-secondary" style={{ textAlign: "center", textDecoration: "none" }}>
          Manage Artworks
        </Link>

        <Link
          href="/admin/submissions"
          className="btn-secondary"
          style={{ textAlign: "center", textDecoration: "none", position: "relative" }}
        >
          Contact Submissions
          {unreadCount > 0 && (
            <span className="badge-category" style={{ marginLeft: "0.6rem", fontSize: "0.72rem", fontWeight: 600 }}>
              {unreadCount} new
            </span>
          )}
        </Link>
      </nav>
    </section>
  );
}

export const getServerSideProps: GetServerSideProps<Props> = async ({ req, res }) => {
  const session = await getIronSession<SessionData>(req, res, sessionOptions);

  if (!session.isLoggedIn || !session.user) {
    return { redirect: { destination: "/admin/login", permanent: false } };
  }

  const submissions = getAllSubmissions();
  const unreadCount = submissions.filter((s) => !s.handled).length;

  return {
    props: {
      user: session.user,
      unreadCount,
    },
  };
};
