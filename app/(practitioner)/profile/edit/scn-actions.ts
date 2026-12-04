"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { validateScnChange, type ScnChangeFieldErrors } from "@/lib/profile/scn-change";

export type ScnChangeActionState = {
  fieldErrors: ScnChangeFieldErrors;
  message: string;
  status: "error" | "idle" | "success";
};

function field(formData: FormData, name: string): string {
  return String(formData.get(name) ?? "").trim();
}

/** Messages request_scn_change raises are written for the practitioner, so they are shown as they are. */
const knownCodes = new Set(["23505", "23514", "P0001"]);

export async function requestScnChangeAction(_previous: ScnChangeActionState, formData: FormData): Promise<ScnChangeActionState> {
  const scn = field(formData, "scn");
  const reason = field(formData, "reason");
  const client = await createClient();
  const { data: { user }, error: userError } = await client.auth.getUser();
  if (userError || !user) return { fieldErrors: {}, message: "Your session expired. Log in again before sending.", status: "error" };

  const { data: profile } = await client.from("profiles").select("scn").eq("id", user.id).maybeSingle();
  const fieldErrors = validateScnChange({ scn, reason, currentScn: typeof profile?.scn === "string" ? profile.scn : "" });
  if (Object.keys(fieldErrors).length > 0) return { fieldErrors, message: "Review the highlighted fields.", status: "error" };

  const { error } = await client.rpc("request_scn_change", { p_scn: scn, p_reason: reason });
  if (error) {
    return { fieldErrors: {}, message: knownCodes.has(error.code) ? error.message : "Your request could not be sent. Refresh the page and try again.", status: "error" };
  }

  revalidatePath("/profile/edit");
  return { fieldErrors: {}, message: "Sent to your branch. Your SCN stays as it is until they approve.", status: "success" };
}

export async function withdrawScnChangeAction(): Promise<ScnChangeActionState> {
  const client = await createClient();
  const { data: { user }, error: userError } = await client.auth.getUser();
  if (userError || !user) return { fieldErrors: {}, message: "Your session expired. Log in again.", status: "error" };

  const { error } = await client.rpc("withdraw_scn_change");
  if (error) return { fieldErrors: {}, message: "The request could not be withdrawn. Refresh the page and try again.", status: "error" };

  revalidatePath("/profile/edit");
  return { fieldErrors: {}, message: "Request withdrawn.", status: "success" };
}
