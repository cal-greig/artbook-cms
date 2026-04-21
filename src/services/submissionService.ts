// src/services/submissionService.ts
// All database access for contact form submissions.

import db from "@/lib/db";

export interface Submission {
  id: number;
  name: string;
  email: string;
  message: string;
  handled: number; // 0 = unread, 1 = handled
  created_at: string;
}

export function getAllSubmissions(): Submission[] {
  return db
    .prepare(`SELECT * FROM contact_submissions ORDER BY created_at DESC`)
    .all() as Submission[];
}

export function getSubmissionById(id: number): Submission | undefined {
  return db
    .prepare(`SELECT * FROM contact_submissions WHERE id = ?`)
    .get(id) as Submission | undefined;
}

export function markSubmissionHandled(id: number, handled: boolean): void {
  db.prepare(
    `UPDATE contact_submissions SET handled = ? WHERE id = ?`
  ).run(handled ? 1 : 0, id);
}

export function deleteSubmission(id: number): boolean {
  const result = db
    .prepare(`DELETE FROM contact_submissions WHERE id = ?`)
    .run(id);
  return result.changes > 0;
}

/** Delete all submissions older than `days` that have been marked handled. */
export function purgeOldHandledSubmissions(days = 365): number {
  const result = db
    .prepare(
      `DELETE FROM contact_submissions
       WHERE handled = 1
         AND created_at < datetime('now', ?)`
    )
    .run(`-${days} days`);
  return result.changes;
}
