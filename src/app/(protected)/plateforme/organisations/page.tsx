"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { Pencil, Power } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/data-display/page-header";
import { ListPageActions } from "@/components/data-display/list-page-actions";
import { DataTable, type DataTableColumn } from "@/components/data-display/data-table";
import { RowActionButton, RowActions } from "@/components/data-display/row-actions";
import { ConfirmDialog } from "@/components/forms/confirm-dialog";
import { useOrganizations, useSaveOrganization } from "@/modules/platform/hooks/use-organizations";
import type { Organization } from "@/modules/platform/types";
import { routes } from "@/config/routes";
import { formatDate, formatNumber, formatRelativeTime } from "@/lib/format";
import { translate } from "@/i18n/translate";

// Les règles des numéros par pays pèsent lourd : chargées à l'ouverture du formulaire.
const OrganizationFormDialog = dynamic(() => import("@/modules/platform/components/organization-form-dialog").then((module) => module.OrganizationFormDialog));

/** Réservé aux administrateurs de la plateforme ; l'API refuse les autres. */
export default function OrganizationsPage() {
  const router = useRouter();
  const query = useOrganizations();
  const saveMutation = useSaveOrganization();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Organization | null>(null);
  const [toToggle, setToToggle] = useState<Organization | null>(null);
  const isActive = toToggle?.status === "ACTIVE";

  function openForm(organization: Organization | null) {
    setEditing(organization);
    setFormOpen(true);
  }

  const columns: DataTableColumn<Organization>[] = [
    {
      key: "name",
      header: translate("field.nom"),
      width: "minmax(220px,1.6fr)",
      render: (row) => (
        <span className="min-w-0">
          <span className="block truncate text-[13px] font-semibold text-foreground">{row.name}</span>
          <span className="block text-text-tertiary">{[row.document_prefix, row.default_currency_code].filter(Boolean).join(" · ")}</span>
        </span>
      ),
    },
    {
      key: "members",
      header: translate("nav.members"),
      render: (row) => (row.owners_count === 0 ? <Badge tone="warning">{translate("platform.noOwner")}</Badge> : row.members_count),
    },
    { key: "orders", header: translate("platform.orders30"), render: (row) => formatNumber(row.recent_orders_count) },
    { key: "last_login", header: translate("col.lastLogin"), render: (row) => (row.last_login_at ? formatRelativeTime(row.last_login_at) : translate("value.neverConnected")) },
    { key: "status", header: translate("col.status"), render: (row) => <Badge tone={row.status === "ACTIVE" ? "success" : "destructive"}>{translate(`badge.organization.${row.status}`)}</Badge> },
    { key: "created_at", header: translate("t.creeLe"), render: (row) => formatDate(row.created_at) },
    {
      key: "actions",
      header: "",
      width: "90px",
      align: "right",
      render: (row) => (
        <RowActions>
          <RowActionButton icon={Pencil} title={translate("action.edit")} onClick={() => openForm(row)} />
          <RowActionButton icon={Power} title={translate(row.status === "ACTIVE" ? "t.suspendre" : "t.reactiver")} onClick={() => setToToggle(row)} />
        </RowActions>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={translate("nav.organizations")}
        description={translate("page.organizations.desc")}
        actions={<ListPageActions newLabel={translate("page.organizations.new")} onNew={() => openForm(null)} />}
      />
      <DataTable
        columns={columns}
        data={query.data}
        isLoading={query.isLoading}
        isError={query.isError}
        error={query.error}
        onRetry={() => query.refetch()}
        rowKey={(row) => row.id}
        onRowClick={(row) => router.push(routes.platform.organizationDetail(row.id))}
        emptyTitle={translate("page.organizations.empty")}
      />
      {formOpen ? <OrganizationFormDialog open onOpenChange={setFormOpen} organization={editing} /> : null}
      <ConfirmDialog
        open={Boolean(toToggle)}
        onOpenChange={(open) => !open && setToToggle(null)}
        title={`${translate(isActive ? "t.suspendre" : "t.reactiver")} — ${toToggle?.name ?? ""}`}
        description={translate(isActive ? "page.organizations.suspendDesc" : "page.organizations.resumeDesc")}
        confirmLabel={translate(isActive ? "t.suspendre" : "t.reactiver")}
        destructive={isActive}
        isPending={saveMutation.isPending}
        onConfirm={() => {
          if (toToggle) saveMutation.mutate({ id: toToggle.id, values: { status: isActive ? "SUSPENDUE" : "ACTIVE" } }, { onSuccess: () => setToToggle(null) });
        }}
      />
    </div>
  );
}
