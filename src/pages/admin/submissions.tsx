// src/pages/admin/submissions.tsx
// Lists all contact form submissions.
// Admin can mark as handled and permanently delete entries.

import { SessionData, sessionOptions } from "@/lib/session";
import { getAllSubmissions, type Submission } from "@/services/submissionService";
import { getIronSession } from "iron-session";
import { GetServerSideProps } from "next";
import Link from "next/link";
import { useState } from "react";

type Props = {
  user: { id: number; email: string; role: string };
  initialSubmissions: Submission[];
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function AdminSubmissionsPage({
  user,
  initialSubmissions,
}: Props) {
  const [submissions, setSubmissions] = useState<Submission[]>(initialSubmissions);
  const [busy, setBusy] = useState<number | null>(null);
  const [expanded, setExpanded] = useState<number | null>(null);

  const unhandledCount = submissions.filter((s) => !s.handled).length;

  async function toggleHandled(submission: Submission) {
    setBusy(submission.id);
    try {
      const res = await fetch(`/api/submissions/${submission.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ handled: !submission.handled }),
      });
      if (res.ok) {
        setSubmissions((prev) =>
          prev.map((s) =>
            s.id === submission.id ? { ...s, handled: submission.handled ? 0 : 1 } : s
          )
        );
      }
    } finally {
      setBusy(null);
    }
  }

  async function handleDelete(submission: Submission) {
    if (
      !confirm(
        `Permanently delete message from ${submission.name}? This cannot be undone.`
      )
    )
      return;
    setBusy(submission.id);
    try {
      const res = await fetch(`/api/submissions/${submission.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setSubmissions((prev) => prev.filter((s) => s.id !== submission.id));
        if (expanded === submission.id) setExpanded(null);
      }
    } finally {
      setBusy(null);
    }
  }

  return (
    <section>
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          marginBottom: "1.75rem",
          flexWrap: "wrap",
          gap: "1rem",
        }}
      >
        <div>
          <h1 style={{ margin: "0 0 0.25rem" }}>Contact Submissions</h1>
          <p style={{ margin: 0, fontSize: "0.875rem" }} className="text-muted">
            Signed in as {user.email}
          </p>
        </div>
        <Link href="/admin" style={{ fontSize: "0.875rem" }} className="text-muted">
          ← Dashboard
        </Link>
      </div>

      {/* Stats bar */}
      <div style={{ display: "flex", gap: "1rem", marginBottom: "1.75rem", flexWrap: "wrap" }}>
        <div className="card" style={{ padding: "0.875rem 1.25rem", minWidth: "120px" }}>
          <div className="admin-stat-number">{submissions.length}</div>
          <div className="text-muted" style={{ fontSize: "0.8rem" }}>Total</div>
        </div>
        <div className="card" style={{ padding: "0.875rem 1.25rem", minWidth: "120px" }}>
          <div className={`admin-stat-number ${unhandledCount > 0 ? "text-accent" : "text-muted"}`}>
            {unhandledCount}
          </div>
          <div className="text-muted" style={{ fontSize: "0.8rem" }}>Unread</div>
        </div>
        <div className="card" style={{ padding: "0.875rem 1.25rem", minWidth: "120px" }}>
          <div className="admin-stat-number text-muted">{submissions.length - unhandledCount}</div>
          <div className="text-muted" style={{ fontSize: "0.8rem" }}>Handled</div>
        </div>
      </div>

      {/* GDPR note */}
      <div className="notice-box" style={{ marginBottom: "1.75rem" }}>
        <strong className="text-charcoal">Data retention reminder:</strong> Under UK GDPR,
        personal data should not be kept longer than necessary. Delete handled submissions
        once you no longer need them — aim to clear anything older than 12 months.
      </div>

      {/* Submissions list */}
      {submissions.length === 0 ? (
        <p>No submissions yet.</p>
      ) : (
        <div style={{ display: "grid", gap: "0.75rem" }}>
          {submissions.map((submission) => (
            <div
              key={submission.id}
              className="card"
              style={{
                padding: "1rem 1.25rem",
                borderLeft: submission.handled ? undefined : "3px solid #d4a017",
                opacity: submission.handled ? 0.75 : 1,
              }}
            >
              {/* Row summary */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  gap: "1rem",
                  flexWrap: "wrap",
                }}
              >
                <div style={{ flex: 1, minWidth: "200px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "0.2rem" }}>
                    <strong className="text-charcoal" style={{ fontSize: "0.95rem" }}>
                      {submission.name}
                    </strong>
                    {!submission.handled && (
                      <span className="badge-draft">New</span>
                    )}
                  </div>
                  <div className="text-muted" style={{ fontSize: "0.85rem" }}>
                    <a href={`mailto:${submission.email}`} style={{ color: "inherit" }}>
                      {submission.email}
                    </a>
                    {" · "}
                    {formatDate(submission.created_at)}
                  </div>
                </div>

                {/* Actions */}
                <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                  <button
                    onClick={() => setExpanded(expanded === submission.id ? null : submission.id)}
                    className="admin-action-btn"
                  >
                    {expanded === submission.id ? "Hide" : "Read"}
                  </button>
                  <button
                    onClick={() => toggleHandled(submission)}
                    disabled={busy === submission.id}
                    className="admin-action-btn"
                  >
                    {submission.handled ? "Mark unread" : "Mark handled"}
                  </button>
                  <button
                    onClick={() => handleDelete(submission)}
                    disabled={busy === submission.id}
                    className="admin-action-btn-danger"
                  >
                    Delete
                  </button>
                </div>
              </div>

              {/* Expanded message */}
              {expanded === submission.id && (
                <div style={{ marginTop: "1rem", paddingTop: "1rem", borderTop: "1px solid" }} className="border-borderSoft">
                  <p className="text-charcoal" style={{ margin: 0, whiteSpace: "pre-wrap", fontSize: "0.9rem", lineHeight: "1.65" }}>
                    {submission.message}
                  </p>
                  <div style={{ marginTop: "0.875rem" }}>
                    <a
                      href={`mailto:${submission.email}?subject=Re: your message`}
                      className="btn-secondary"
                      style={{
                        display: "inline-block",
                        padding: "0.35rem 0.875rem",
                        fontSize: "0.82rem",
                        textDecoration: "none",
                      }}
                    >
                      Reply by email →
                    </a>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export const getServerSideProps: GetServerSideProps<Props> = async ({
  req,
  res,
}) => {
  const session = await getIronSession<SessionData>(req, res, sessionOptions);
  if (!session.isLoggedIn || !session.user) {
    return { redirect: { destination: "/admin/login", permanent: false } };
  }
  return {
    props: {
      user: session.user,
      initialSubmissions: getAllSubmissions(),
    },
  };
};
