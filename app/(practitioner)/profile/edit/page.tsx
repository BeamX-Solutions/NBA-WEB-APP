import { ProfileEdit } from "@/components/profile/profile-edit";
import { ProfileLoadError } from "@/components/profile/profile-load-error";
import { loadProfilePageData } from "@/lib/profile/data";
import { loadLatestScnChange } from "@/lib/profile/scn-change-data";
import type { ScnChange } from "@/lib/profile/scn-change";

export default async function Page() {
  const [result, scnChange] = await Promise.all([
    loadProfilePageData("/profile/edit"),
    // A failed read leaves the rest of the profile editable; the SCN card says it failed.
    loadLatestScnChange("/profile/edit").catch((): ScnChange | null | undefined => undefined),
  ]);
  return <>{result.data ? <ProfileEdit profile={result.data.profile} scnChange={scnChange}/> : <ProfileLoadError message={result.error}/>}</>;
}
