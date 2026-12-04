/**
 * A practitioner's latest request to change their SCN (NBA APP 20261203100000_scn_change_requests).
 *
 * Branch request, 3 December 2026, after the NBA Anaocha portal: an approved member may edit their
 * SCN, subject to the branch's approval. The SCN itself changes only when the branch approves, and
 * never on certificates already issued (branch ruling, 4 December 2026).
 */
export type ScnChangeStatus = "pending" | "approved" | "rejected" | "withdrawn";

export type ScnChange = {
  status: ScnChangeStatus;
  requestedScn: string;
  rejectionReason: string | null;
};

const statuses: readonly string[] = ["pending", "approved", "rejected", "withdrawn"];

export function parseScnChange(value: unknown): ScnChange | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Record<string, unknown>;
  if (typeof row.status !== "string" || !statuses.includes(row.status)) return null;
  if (typeof row.requested_scn !== "string" || row.requested_scn.trim() === "") return null;
  const reason = typeof row.rejection_reason === "string" && row.rejection_reason.trim() !== "" ? row.rejection_reason.trim() : null;
  return { status: row.status as ScnChangeStatus, requestedScn: row.requested_scn.trim(), rejectionReason: reason };
}

export type ScnChangeFieldErrors = { scn?: string; reason?: string };

/** The checks the database repeats, made first so the practitioner is told without a round trip. */
export function validateScnChange(values: { scn: string; reason: string; currentScn: string }): ScnChangeFieldErrors {
  const errors: ScnChangeFieldErrors = {};
  const scn = values.scn.trim();
  if (scn === "") errors.scn = "Enter the new SCN.";
  else if (scn.length > 40) errors.scn = "That is too long for an SCN.";
  else if (scn.toLowerCase() === values.currentScn.trim().toLowerCase()) errors.scn = "That is already your SCN.";
  if (values.reason.trim() === "") errors.reason = "Say why it should change, so your branch can check it.";
  else if (values.reason.trim().length > 500) errors.reason = "Keep the reason under 500 characters.";
  return errors;
}
