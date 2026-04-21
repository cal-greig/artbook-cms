// src/pages/api/submissions/[id].ts
// PATCH  /api/submissions/:id  — mark handled/unhandled (admin only)
// DELETE /api/submissions/:id  — permanently delete (admin only)

import { requireAuth } from "@/lib/session";
import {
  deleteSubmission,
  getSubmissionById,
  markSubmissionHandled,
} from "@/services/submissionService";
import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const id = parseInt(req.query.id as string, 10);
  if (isNaN(id)) {
    return res.status(400).json({ error: "Invalid ID" });
  }

  // All methods require auth
  try {
    await requireAuth(req, res);
  } catch {
    return;
  }

  // ── PATCH — toggle handled status ────────────────────────────────────────
  if (req.method === "PATCH") {
    const submission = getSubmissionById(id);
    if (!submission) {
      return res.status(404).json({ error: "Not found" });
    }

    const { handled } = req.body as { handled?: boolean };
    if (typeof handled !== "boolean") {
      return res.status(400).json({ error: "handled (boolean) required" });
    }

    markSubmissionHandled(id, handled);
    return res.status(200).json({ id, handled });
  }

  // ── DELETE — permanent removal ────────────────────────────────────────────
  if (req.method === "DELETE") {
    const submission = getSubmissionById(id);
    if (!submission) {
      return res.status(404).json({ error: "Not found" });
    }

    const deleted = deleteSubmission(id);
    if (!deleted) {
      return res.status(500).json({ error: "Delete failed" });
    }

    return res.status(200).json({ message: "Submission deleted" });
  }

  return res.status(405).json({ error: "Method not allowed" });
}
