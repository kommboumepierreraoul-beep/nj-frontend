"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { Pencil, UserPlus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/data-display/page-header";
import { ErrorState } from "@/components/data-display/error-state";
import { ConfirmDialog } from "@/components/forms/confirm-dialog";
import { InfoBanner } from "@/components/data-display/info-banner";
import { InfoItem } from "@/components/data-display/summary-card";
import { TableSection } from "@/components/data-display/table-section";
import { DataTable, type DataTableColumn } from "@/components/data-display/data-table";
import { OrganizationFormDialog } from "@/modules/platform/components/organization-form-dialog";
import { InviteDialog } from "@/modules/platform/components/invite-dialog";
import { useAddOwner, useOrganization, useResendOwnerAccess } from "@/modules/platform/hooks/use-organizations";
import { InvitationsSection, ResendAccessButton } from "@/modules/users/components/invitations-section";
import { ROLE_LABELS, ROLE_TONES, statusLabel, statusTone } from "@/modules/users/badges";
import type { Member } from "@/modules/users/types";
import { formatDate, formatDateTime, formatNumber } from "@/lib/format";
import { formatInternational } from "@/lib/phone";
import { routes } from "@/config/routes";
import { translate } from "@/i18n/translate";

const columns = (onResend: (email: string) => void): DataTableColumn<Member>[] => [
  {
    key: "name",
    header: translate("field.nomComplet"),
    width: "minmax(220px,1.6fr)",
    render: (row) => (
      <span className="min-w-0">
        <span className="block truncate text-[13px] font-semibold text-foreground">{row.full_name}</span>
        <span className="block truncate text-text-tertiary">{row.email}</span>
      </span>
    ),
  },
  { key: "role", header: translate("col.role"), render: (row) => <Badge tone={ROLE_TONES[row.role]}>{ROLE_LABELS[row.role]}</Badge> },
  { key: "status", header: translate("col.status"), render: (row) => <Badge tone={statusTone(row.is_active)}>{statusLabel(row.is_active)}</Badge> },
  { key: "last_login", header: translate("col.lastLogin"), render: (row) => (row.last_login_at ? formatDateTime(row.last_login_at) : translate("value.neverConnected")) },
  {
    key: "actions",
    header: "",
    width: "minmax(56px,auto)",
    align: "right",
    render: (row) => (row.role === "PROPRIETAIRE" && row.is_active ? <ResendAccessButton onClick={() => onResend(row.email)} /> : null),
  },
];

export default function PlatformOrganizationPage() {
  const { id } = useParams<{ id: string }>();
  const query = useOrganization(id);
  const addOwner = useAddOwner(id);
  const [editing, setEditing] = useState(false);
  const [addingOwner, setAddingOwner] = useState(false);
  const resendAccess = useResendOwnerAccess(id);
  const [resendTo, setResendTo] = useState<string | null>(null);
  const organization = query.data;

  if (query.isError) return <ErrorState error={query.error} onRetry={() => query.refetch()} />;
  if (!organization) return <Skeleton className="h-72 w-full rounded-[14px]" />;
  const ownerInvited = organization.invitations.some((invitation) => invitation.role === "PROPRIETAIRE");

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[{ label: translate("nav.organizations"), href: routes.platform.organizations }, { label: organization.name }]}
        title={organization.name}
        badges={<Badge tone={organization.status === "ACTIVE" ? "success" : "destructive"}>{translate(`badge.organization.${organization.status}`)}</Badge>}
        actions={
          <Button variant="outline" onClick={() => setEditing(true)}>
            <Pencil className="h-4 w-4" />
            {translate("action.edit")}
          </Button>
        }
      />

      {organization.owners_count === 0 ? <InfoBanner>{translate(ownerInvited ? "platform.ownerInvitedHelp" : "platform.noOwnerHelp")}</InfoBanner> : null}

      <section className="grid grid-cols-2 gap-x-6 gap-y-5 rounded-[14px] border border-border bg-surface p-5 md:grid-cols-4">
        <InfoItem label={translate("nav.clients")} value={formatNumber(organization.usage.clients)} />
        <InfoItem label={translate("nav.suppliers")} value={formatNumber(organization.usage.suppliers)} />
        <InfoItem label={translate("nav.products")} value={formatNumber(organization.usage.products)} />
        <InfoItem label={translate("nav.salesOrders")} value={formatNumber(organization.usage.sales_orders)} />
        <InfoItem label={translate("field.prefixeDesDocuments")} value={organization.document_prefix} />
        <InfoItem label={translate("ph.devise")} value={organization.default_currency_code} />
        <InfoItem label={translate("platform.whatsappSender")} value={organization.whatsapp_sender_number ? formatInternational(organization.whatsapp_sender_number) : translate("platform.whatsappNone")} />
        <InfoItem label={translate("t.creeLe")} value={formatDate(organization.created_at)} />
        <InfoItem label={translate("col.lastLogin")} value={organization.last_login_at ? formatDateTime(organization.last_login_at) : translate("value.neverConnected")} />
      </section>

      <TableSection
        title={translate("nav.members")}
        hint={translate("platform.membersHint")}
        action={
          <Button size="sm" onClick={() => setAddingOwner(true)}>
            <UserPlus className="h-4 w-4" />
            {translate("platform.addOwner")}
          </Button>
        }
      >
        <DataTable className="rounded-t-none border-0" columns={columns(setResendTo)} data={organization.members} rowKey={(row) => row.id} emptyTitle={translate("platform.noMembers")} />
      </TableSection>

      <InvitationsSection invitations={organization.invitations} hint={translate("invitations.pendingHint")} onResend={setResendTo} />

      <ConfirmDialog
        open={resendTo !== null}
        onOpenChange={(open) => !open && setResendTo(null)}
        destructive={false}
        title={translate("platform.resendTitle")}
        description={translate("platform.resendText", { x: resendTo ?? "" })}
        confirmLabel={translate("platform.resendConfirm")}
        isPending={resendAccess.isPending}
        onConfirm={() => resendTo && resendAccess.mutate(resendTo, { onSuccess: () => setResendTo(null) })}
      />
      <OrganizationFormDialog open={editing} onOpenChange={setEditing} organization={organization} />
      <InviteDialog
        open={addingOwner}
        onOpenChange={setAddingOwner}
        title={translate("platform.addOwner")}
        hint={translate("platform.addOwnerHint")}
        isPending={addOwner.isPending}
        onSubmit={(values, options) => addOwner.mutate(values, options)}
      />
    </div>
  );
}
