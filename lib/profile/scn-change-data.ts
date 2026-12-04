import "server-only";
import { requireSession } from "@/lib/supabase/request";
import { parseScnChange, type ScnChange } from "./scn-change";

/**
 * The practitioner's latest SCN change request, or null when they have made none. Throws when the
 * read fails, so the page can still render the rest of the profile and say this part failed.
 */
export async function loadLatestScnChange(nextPath: string): Promise<ScnChange | null> {
  const { client, user } = await requireSession(nextPath);
  // Scoped to the practitioner: a branch administrator's RLS ceiling is the whole branch's requests.
  const { data, error } = await client
    .from("scn_change_requests")
    .select("status, requested_scn, rejection_reason")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw new Error("scn change read failed");
  return data ? parseScnChange(data) : null;
}
