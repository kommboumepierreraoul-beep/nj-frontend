"use client";

import { useState } from "react";
import { Mail, Power, UserMinus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar } from "@/components/data-display/avatar";
import { PageHeader } from "@/components/data-display/page-header";
import { ListPageActions } from "@/components/data-display/list-page-actions";
import { DataTable, type DataTableColumn } from "@/components/data-display/data-table";
import { RowActionButton, RowActions } from "@/components/data-display/row-actions";
import { ConfirmDialog } from "@/components/forms/confirm-dialog";
import { ExportDialog } from "@/components/forms/export-dialog";
import { UserFilters } from "@/modules/users/components/user-filters";
import { InvitationsSection } from "@/modules/users/components/invitations-section";
import { usePendingInvitations, useUsersList } from "@/modules/users/hooks/use-users-list";
import { useCancelInvitation, useRemoveMember, useResendInvitation, useUpdateMemberRole, useUpdateMemberStatus } from "@/modules/users/hooks/use-user-mutations";
import { useListExport } from "@/hooks/use-list-export";
import { InfoBanner } from "@/components/data-display/info-banner";
import { useIsDemo } from "@/hooks/use-is-demo";
import { usePermission } from "@/hooks/use-permission";
import { usersApi } from "@/modules/users/api/users.api";
import { buildUsersListRows } from "@/modules/users/export";
import { ROLE_LABELS, ROLE_TONES, statusLabel, statusTone } from "@/modules/users/badges";
import { useAuthStore } from "@/stores/auth.store";
import { formatDateTime } from "@/lib/format";
import { routes } from "@/config/routes";
import { ORGANIZATION_ROLES, type OrganizationRole } from "@/types/permissions";
import type { Invitation, Member, MemberListFilters } from "@/modules/users/types";
import { fetchAllPages } from "@/lib/fetch-all-pages";
import { RequirePermission } from "@/components/auth/require-permission";
import { translate } from "@/i18n/translate";

export default function MembersPage() {
  return (
    <RequirePermission code="users.view">
      <MembersPageContent />
    </RequirePermission>
  );
}

function MembersPageContent() {
  const currentUserId = useAuthStore((state) => state.user?.id);
  const canManage = usePermission("users.manage");
  const isDemo = useIsDemo();
  const [filters, setFilters] = useState<MemberListFilters>({ page: 1 });
  const [toToggle, setToToggle] = useState<Member | null>(null);
  const [toRemove, setToRemove] = useState<Member | null>(null);
  const [toCancel, setToCancel] = useState<Invitation | null>(null);

  const query = useUsersList(filters);
  const invitations = usePendingInvitations();
  const cancelMutation = useCancelInvitation();
  const roleMutation = useUpdateMemberRole();
  const statusMutation = useUpdateMemberStatus();
  const removeMutation = useRemoveMember();
  const resendMutation = useResendInvitation();
  const exportState = useListExport({
    fetchAll: async () => (await fetchAllPages((page) => usersApi.list({ ...filters, ...page }))).data,
    buildRows: buildUsersListRows,
    fileBase: "membres",
    title: translate("page.users.title"),
    entityLabel: translate("t.membreS"),
  });

  const columns: DataTableColumn<Member>[] = [
    {
      key: "user",
      header: translate("col.actor"),
      render: (row) => (
        <div className="flex items-center gap-2.5">
          <Avatar name={row.full_name} src={row.avatar_url} size={32} />
          <span className="font-medium text-foreground">{row.full_name}</span>
        </div>
      ),
    },
    { key: "email", header: translate("col.email"), render: (row) => row.email },
    {
      key: "role",
      header: translate("col.role"),
      render: (row) =>
        canManage && row.id !== currentUserId ? (
          <Select value={row.role} onValueChange={(role) => roleMutation.mutate({ id: row.id, role: role as OrganizationRole })} disabled={roleMutation.isPending}>
            <SelectTrigger className="w-[170px]" aria-label={translate("t.roleDe", { x: row.full_name })}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {ORGANIZATION_ROLES.map((role) => (
                <SelectItem key={role} value={role}>
                  {ROLE_LABELS[role]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : (
          <Badge tone={ROLE_TONES[row.role]}>{ROLE_LABELS[row.role]}</Badge>
        ),
    },
    { key: "status", header: translate("col.status"), render: (row) => <Badge tone={statusTone(row.is_active)}>{statusLabel(row.is_active)}</Badge> },
    { key: "last_login", header: translate("col.lastLogin"), render: (row) => (row.last_login_at ? formatDateTime(row.last_login_at) : translate("value.neverConnected")) },
    {
      key: "actions",
      header: "",
      align: "right",
      render: (row) =>
        canManage && row.id !== currentUserId ? (
          <RowActions>
            {/* Compte jamais activé : membre ajouté avant les invitations à accepter. */}
            {row.must_change_password && !row.last_login_at ? <RowActionButton icon={Mail} title={translate("t.renvoyerLInvitation")} onClick={() => resendMutation.mutate(row.email)} /> : null}
            <RowActionButton icon={Power} title={translate(row.is_active ? "t.desactiver" : "t.reactiver")} onClick={() => setToToggle(row)} />
            <RowActionButton icon={UserMinus} title={translate("t.retirerDeLOrganisation")} onClick={() => setToRemove(row)} />
          </RowActions>
        ) : null,
    },
  ];

  const total = query.data?.meta.total;

  return (
    <div className="space-y-6">
      <PageHeader
        title={translate("page.users.title")}
        badges={typeof total === "number" ? <Badge tone="neutral">{total}</Badge> : undefined}
        description={translate("page.users.desc")}
        actions={
          <ListPageActions
            onExport={() => exportState.setOpen(true)}
            newLabel={canManage ? translate("page.userInvite.title") : undefined}
            newHref={canManage && !isDemo ? routes.users.invite : undefined}
            busy={exportState.isExporting}
          />
        }
      />

      {isDemo ? <InfoBanner>{translate("demo.noInvite")}</InfoBanner> : null}

      <InvitationsSection
        invitations={invitations.data}
        hint={translate(canManage ? "invitations.pendingHintManage" : "invitations.pendingHint")}
        onCancel={canManage ? setToCancel : undefined}
      />

      <UserFilters filters={filters} onChange={(patch) => setFilters((prev) => ({ ...prev, ...patch, page: 1 }))} />

      <DataTable
        columns={columns}
        data={query.data?.data}
        meta={query.data?.meta}
        isLoading={query.isLoading}
        isError={query.isError}
        error={query.error}
        onRetry={() => query.refetch()}
        onPageChange={(page) => setFilters((prev) => ({ ...prev, page }))}
        rowKey={(row) => row.id}
        emptyTitle={translate("page.users.empty")}
      />

      <ExportDialog
        open={exportState.open}
        onOpenChange={exportState.setOpen}
        title={translate("page.users.exportTitle")}
        subtitle={translate("export.subtitle")}
        defaultFormat="XLSX"
        isPending={exportState.isExporting}
        onSubmit={(format) => exportState.run(format)}
      />
      <ConfirmDialog
        open={Boolean(toToggle)}
        onOpenChange={(open) => !open && setToToggle(null)}
        title={translate(toToggle?.is_active ? "t.desactiverCetUtilisateur" : "t.reactiverCetUtilisateur")}
        description={translate(toToggle?.is_active ? "t.leMembreNAuraPlusAccesACetteOrganisation" : "t.cetUtilisateurPourraDeNouveauSeConnecter")}
        confirmLabel={translate(toToggle?.is_active ? "t.desactiver" : "t.reactiver")}
        destructive={Boolean(toToggle?.is_active)}
        isPending={statusMutation.isPending}
        onConfirm={() => {
          if (toToggle) statusMutation.mutate({ id: toToggle.id, isActive: !toToggle.is_active }, { onSuccess: () => setToToggle(null) });
        }}
      />
      <ConfirmDialog
        open={Boolean(toCancel)}
        onOpenChange={(open) => !open && setToCancel(null)}
        title={translate("invitations.cancelTitle", { x: toCancel?.full_name ?? "" })}
        description={translate("invitations.cancelText")}
        confirmLabel={translate("invitations.cancel")}
        isPending={cancelMutation.isPending}
        onConfirm={() => {
          if (toCancel) cancelMutation.mutate(toCancel.id, { onSettled: () => setToCancel(null) });
        }}
      />
      <ConfirmDialog
        open={Boolean(toRemove)}
        onOpenChange={(open) => !open && setToRemove(null)}
        title={translate("t.retirerXDeLOrganisation", { x: toRemove?.full_name ?? "" })}
        description={translate("t.sonCompteEtSesActionsPasseesSontConserves")}
        confirmLabel={translate("t.retirer")}
        destructive
        isPending={removeMutation.isPending}
        onConfirm={() => {
          if (toRemove) removeMutation.mutate(toRemove.id, { onSuccess: () => setToRemove(null) });
        }}
      />
    </div>
  );
}
