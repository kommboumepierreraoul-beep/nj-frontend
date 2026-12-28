"use client";

import { useState } from "react";
import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/forms/confirm-dialog";
import { ROLE_LABELS } from "@/modules/users/badges";
import { translate } from "@/i18n/translate";
import { useAnswerInvitation, useReceivedInvitations } from "../hooks/use-received-invitations";
import type { ReceivedInvitation } from "../types";

/** Une ligne par invitation reçue, à accepter ou refuser ; rien à l'écran s'il n'y en a pas. */
export function ReceivedInvitations() {
  const invitations = useReceivedInvitations().data ?? [];
  const answer = useAnswerInvitation();
  const [toDecline, setToDecline] = useState<ReceivedInvitation | null>(null);

  return (
    <>
      {invitations.length > 0 ? (
        <ul aria-label={translate("invitations.received")} className="w-full divide-y divide-border rounded-[14px] border border-border bg-surface text-left">
          {invitations.map((invitation) => (
            <li key={invitation.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3">
              <p className="flex min-w-0 flex-1 basis-60 items-start gap-2.5 text-[13px] leading-[1.55] text-foreground">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-link" />
                <span className="min-w-0 break-words">{translate("invitations.text", { organization: invitation.organization.name, role: ROLE_LABELS[invitation.role] })}</span>
              </p>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" disabled={answer.isPending} onClick={() => setToDecline(invitation)}>
                  {translate("invitations.decline")}
                </Button>
                <Button
                  size="sm"
                  loading={answer.isPending && answer.variables.accept && answer.variables.id === invitation.id}
                  disabled={answer.isPending}
                  onClick={() => answer.mutate({ id: invitation.id, accept: true })}
                >
                  {translate("invitations.accept")}
                </Button>
              </div>
            </li>
          ))}
        </ul>
      ) : null}
      <ConfirmDialog
        open={Boolean(toDecline)}
        onOpenChange={(open) => !open && setToDecline(null)}
        title={translate("invitations.declineTitle", { organization: toDecline?.organization.name ?? "" })}
        description={translate("invitations.declineText")}
        confirmLabel={translate("invitations.decline")}
        isPending={answer.isPending}
        onConfirm={() => toDecline && answer.mutate({ id: toDecline.id, accept: false }, { onSettled: () => setToDecline(null) })}
      />
    </>
  );
}
