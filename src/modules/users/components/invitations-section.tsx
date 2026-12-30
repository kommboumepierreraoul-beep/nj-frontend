"use client";

import { Mail, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { DataTable, type DataTableColumn } from "@/components/data-display/data-table";
import { RowActionButton, RowActions } from "@/components/data-display/row-actions";
import { TableSection } from "@/components/data-display/table-section";
import { formatDateTime } from "@/lib/format";
import { translate } from "@/i18n/translate";
import { ROLE_LABELS, ROLE_TONES } from "../badges";
import type { Invitation } from "../types";

export function ResendAccessButton({ onClick }: { onClick: () => void }) {
  return <RowActionButton icon={Mail} tone="accent" label={translate("platform.resend")} title={translate("platform.resendTitle")} onClick={onClick} />;
}

/** Invitations encore sans réponse ; rien à l'écran s'il n'y en a pas. */
export function InvitationsSection({ invitations, hint, onCancel, onResend }: { invitations: Invitation[] | undefined; hint: string; onCancel?: (invitation: Invitation) => void; onResend?: (email: string) => void }) {
  if (!invitations?.length) return null;

  const columns: DataTableColumn<Invitation>[] = [
    {
      key: "name",
      header: translate("field.nomComplet"),
      width: "minmax(200px,1.6fr)",
      render: (row) => (
        <span className="min-w-0">
          <span className="block truncate text-[13px] font-semibold text-foreground">{row.full_name}</span>
          <span className="block truncate text-text-tertiary">{row.email}</span>
        </span>
      ),
    },
    { key: "role", header: translate("col.role"), width: "minmax(110px,1fr)", render: (row) => <Badge tone={ROLE_TONES[row.role]}>{ROLE_LABELS[row.role]}</Badge> },
    { key: "invited_at", header: translate("invitations.sentAt"), render: (row) => formatDateTime(row.invited_at) },
  ];
  if (onCancel) {
    columns.push({
      key: "actions",
      header: "",
      width: "48px",
      align: "right",
      render: (row) => (
        <RowActions>
          <RowActionButton icon={X} title={translate("invitations.cancel")} onClick={() => onCancel(row)} />
        </RowActions>
      ),
    });
  }

  if (onResend) {
    columns.push({
      key: "resend",
      header: "",
      width: "minmax(56px,auto)",
      align: "right",
      render: (row) => (row.role === "PROPRIETAIRE" ? <ResendAccessButton onClick={() => onResend(row.email)} /> : null),
    });
  }

  return (
    <TableSection title={translate("invitations.pending")} hint={hint}>
      <DataTable className="rounded-t-none border-0" columns={columns} data={invitations} rowKey={(row) => row.id} />
    </TableSection>
  );
}
