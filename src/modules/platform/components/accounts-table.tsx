"use client";

import { useState } from "react";
import { Power } from "lucide-react";
import { Avatar } from "@/components/data-display/avatar";
import { Badge } from "@/components/ui/badge";
import { DataTable, type DataTableColumn } from "@/components/data-display/data-table";
import { RowActionButton, RowActions } from "@/components/data-display/row-actions";
import { ConfirmDialog } from "@/components/forms/confirm-dialog";
import { ROLE_LABELS, statusLabel, statusTone } from "@/modules/users/badges";
import { useAuthStore } from "@/stores/auth.store";
import { formatDateTime } from "@/lib/format";
import { translate } from "@/i18n/translate";
import { usePlatformAccounts, useSetAccountStatus, type AccountFilters } from "../hooks/use-platform";
import type { PlatformAccount } from "../types";

/** Comptes de la plateforme, avec blocage. On ne peut pas bloquer le sien. */
export function AccountsTable({ filters, onPageChange }: { filters: AccountFilters; onPageChange: (page: number) => void }) {
  const currentUserId = useAuthStore((state) => state.user?.id);
  const [toToggle, setToToggle] = useState<PlatformAccount | null>(null);
  const query = usePlatformAccounts(filters);
  const statusMutation = useSetAccountStatus();
  const action = translate(toToggle?.is_active ? "platform.block" : "t.reactiver");

  const columns: DataTableColumn<PlatformAccount>[] = [
    {
      key: "name",
      header: translate("field.nomComplet"),
      width: "minmax(240px,1.5fr)",
      render: (row) => (
        <span className="flex min-w-0 items-center gap-3">
          <Avatar name={row.full_name} src={row.avatar_url} size={34} />
          <span className="min-w-0">
            <span className="block truncate text-[13px] font-semibold text-foreground">{row.full_name}</span>
            <span className="block truncate text-text-tertiary">{row.email}</span>
          </span>
        </span>
      ),
    },
    {
      key: "organizations",
      header: translate("nav.organizations"),
      width: "minmax(220px,1.4fr)",
      render: (row) =>
        row.is_platform_admin ? (
          <Badge tone="accent">{translate("platform.role")}</Badge>
        ) : (
          <span className="min-w-0 truncate">{row.organizations.map((item) => `${item.name} (${ROLE_LABELS[item.role]})`).join(", ") || "—"}</span>
        ),
    },
    { key: "status", header: translate("col.status"), width: "110px", render: (row) => <Badge tone={statusTone(row.is_active)}>{statusLabel(row.is_active)}</Badge> },
    { key: "last_login", header: translate("col.lastLogin"), width: "170px", render: (row) => (row.last_login_at ? formatDateTime(row.last_login_at) : translate("value.neverConnected")) },
    {
      key: "actions",
      header: "",
      width: "56px",
      align: "right",
      render: (row) =>
        row.id === currentUserId ? null : (
          <RowActions>
            <RowActionButton icon={Power} title={translate(row.is_active ? "platform.block" : "t.reactiver")} onClick={() => setToToggle(row)} />
          </RowActions>
        ),
    },
  ];

  return (
    <>
      <DataTable
        columns={columns}
        data={query.data?.data}
        meta={query.data?.meta}
        isLoading={query.isLoading}
        isError={query.isError}
        error={query.error}
        onRetry={() => query.refetch()}
        onPageChange={onPageChange}
        rowKey={(row) => row.id}
        emptyTitle={translate("platform.noAccounts")}
      />

      <ConfirmDialog
        open={Boolean(toToggle)}
        onOpenChange={(open) => !open && setToToggle(null)}
        title={`${action} — ${toToggle?.full_name ?? ""}`}
        description={translate(toToggle?.is_active ? "platform.blockDesc" : "platform.unblockDesc")}
        confirmLabel={action}
        destructive={toToggle?.is_active}
        isPending={statusMutation.isPending}
        onConfirm={() => {
          if (toToggle) statusMutation.mutate({ id: toToggle.id, isActive: !toToggle.is_active }, { onSuccess: () => setToToggle(null) });
        }}
      />
    </>
  );
}
