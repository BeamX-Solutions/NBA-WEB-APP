"use client";

import { useActionState, useState } from "react";
import { requestScnChangeAction, withdrawScnChangeAction, type ScnChangeActionState } from "@/app/(practitioner)/profile/edit/scn-actions";
import { Button } from "@/components/mobile/button";
import { Card } from "@/components/mobile/card";
import { TextField } from "@/components/mobile/field";
import { SectionTitle } from "@/components/mobile/screen";
import { Notice } from "@/components/mobile/states";
import type { ScnChange } from "@/lib/profile/scn-change";
import { useOnline } from "@/lib/use-online";

const initialState: ScnChangeActionState = { fieldErrors: {}, message: "", status: "idle" };

/**
 * The SCN, locked, and the way to ask the branch to change it (NBA APP 20261203100000). Its own card
 * and forms, outside the profile form: forms cannot nest, and this is a request, not a save.
 *
 * `latest` is undefined when the request history could not be read, and null when there is none.
 */
export function ScnChangeCard({ currentScn, latest, canRequest }: { currentScn: string; latest: ScnChange | null | undefined; canRequest: boolean }) {
  const online = useOnline();
  const [requestState, requestAction, sending] = useActionState(requestScnChangeAction, initialState);
  const [withdrawState, withdrawAction, withdrawing] = useActionState(withdrawScnChangeAction, initialState);
  const [open, setOpen] = useState(false);
  const errors = requestState.fieldErrors ?? {};
  const pending = latest?.status === "pending";

  return <Card className="mb-4">
    <SectionTitle underline>Supreme Court Number</SectionTitle>
    <TextField
      hint={canRequest ? "To change it, send a request to your branch. It changes only when they approve." : "SCN cannot be changed here."}
      id="profile-scn" label="Supreme Court Number (SCN)" locked readOnly value={currentScn}/>

    {latest === undefined ? <Notice tone="error">Your SCN change requests could not be loaded. Refresh the page to try again.</Notice> : null}

    {withdrawState.message && !pending ? <Notice className="mb-3" tone={withdrawState.status === "success" ? "success" : "error"}>{withdrawState.message}</Notice> : null}
    {requestState.status === "success" && pending ? <Notice className="mb-3" tone="success">{requestState.message}</Notice> : null}

    {canRequest && pending ? <div className="rounded-input bg-surface-muted p-3">
      <p className="text-label font-semibold text-text">SCN change awaiting your branch</p>
      <p className="mt-1 mb-3 text-caption leading-[17px] text-text-muted">You asked to change it to <span className="font-semibold text-text">{latest.requestedScn}</span>. Your SCN stays as it is until your branch approves.</p>
      <form action={withdrawAction}>
        <Button disabled={!online} loading={withdrawing} type="submit" variant="danger">Withdraw request</Button>
      </form>
    </div> : null}

    {canRequest && !pending && latest !== undefined ? <>
      {latest?.status === "rejected" ? <Notice className="mb-3" tone="warning">
        <span className="font-semibold">Your last SCN change ({latest.requestedScn}) was not approved.</span> {latest.rejectionReason ?? "Your branch did not approve it."}
      </Notice> : null}

      {open ? <form action={requestAction} className="rounded-input bg-surface-muted p-3" noValidate>
        <TextField autoCapitalize="characters" autoComplete="off" error={errors.scn} id="scn-change-new" label="New SCN" maxLength={40} name="scn" placeholder="As it appears on the Supreme Court roll" spellCheck={false}/>
        <TextField error={errors.reason} hint="Your branch checks the new SCN against its roll before approving." id="scn-change-reason" label="Reason" maxLength={500} multiline name="reason" placeholder="e.g. I mistyped it when I registered"/>
        <Notice className="mb-3" tone="warning">Certificates already issued keep the SCN they were issued with. The new SCN applies only to certificates issued after your branch approves it.</Notice>
        {requestState.status === "error" ? <Notice className="mb-3" tone="error">{requestState.message}</Notice> : null}
        <Button disabled={!online} loading={sending} type="submit">{online ? "Send to my branch" : "Offline: reconnect to send"}</Button>
        <Button className="mt-2 border-border! text-text!" onClick={() => setOpen(false)} variant="outline">Cancel</Button>
      </form> : <Button onClick={() => setOpen(true)} variant="outline">Request SCN change</Button>}
    </> : null}
  </Card>;
}
