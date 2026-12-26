"use client";

import { useState } from "react";
import type { UseQueryResult } from "@tanstack/react-query";
import type { ApiCollection } from "@/types/api";
import { PageHeader } from "@/components/data-display/page-header";
import { DataTable, type DataTableColumn } from "@/components/data-display/data-table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { usePlatformLogs, useSystemTraces } from "@/modules/platform/hooks/use-platform";
import { eventLabel, logTarget } from "@/modules/platform/log-summary";
import type { PlatformLog, SystemTrace } from "@/modules/platform/types";
import { formatDateTime } from "@/lib/format";
import { translate } from "@/i18n/translate";

export default function PlatformLogPage() {
  return (
    <div className="space-y-6">
      <PageHeader title={translate("nav.platformLog")} description={translate("platform.logDesc")} />
      <Tabs defaultValue="actions">
        <TabsList>
          <TabsTrigger value="actions">{translate("platform.logActions")}</TabsTrigger>
          <TabsTrigger value="security">{translate("platform.logSecurity")}</TabsTrigger>
        </TabsList>
        <TabsContent value="actions">
          <ActionsTable />
        </TabsContent>
        <TabsContent value="security">
          <SecurityTable />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function ActionsTable() {
  const [page, setPage] = useState(1);
  const query = usePlatformLogs({ page });
  const columns: DataTableColumn<PlatformLog>[] = [
    { key: "date", header: translate("col.date"), render: (row) => formatDateTime(row.created_at) },
    { key: "action", header: translate("col.action"), width: "minmax(200px,1.4fr)", render: (row) => <span className="font-semibold text-foreground">{eventLabel(row.action)}</span> },
    { key: "target", header: translate("platform.target"), width: "minmax(180px,1.4fr)", render: (row) => <span className="truncate">{logTarget(row)}</span> },
    { key: "actor", header: translate("col.actor"), render: (row) => <span className="truncate">{row.actor?.full_name ?? "—"}</span> },
  ];
  return <LogTable columns={columns} query={query} onPageChange={setPage} />;
}

function SecurityTable() {
  const [page, setPage] = useState(1);
  const query = useSystemTraces(page);
  const columns: DataTableColumn<SystemTrace>[] = [
    { key: "date", header: translate("col.date"), render: (row) => formatDateTime(row.created_at) },
    { key: "event", header: translate("platform.event"), width: "minmax(200px,1.4fr)", render: (row) => <span className="font-semibold text-foreground">{eventLabel(row.event)}</span> },
    { key: "account", header: translate("platform.account"), width: "minmax(180px,1.4fr)", render: (row) => <span className="truncate">{row.user?.email ?? row.email_attempted ?? "—"}</span> },
    { key: "ip", header: translate("platform.ip"), render: (row) => row.ip_address ?? "—" },
  ];
  return <LogTable columns={columns} query={query} onPageChange={setPage} />;
}

function LogTable<T extends { id: string }>({
  columns,
  query,
  onPageChange,
}: {
  columns: DataTableColumn<T>[];
  query: UseQueryResult<ApiCollection<T>>;
  onPageChange: (page: number) => void;
}) {
  return (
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
      emptyTitle={translate("platform.logEmpty")}
    />
  );
}
