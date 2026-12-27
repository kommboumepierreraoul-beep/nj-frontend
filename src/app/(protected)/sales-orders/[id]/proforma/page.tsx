"use client";

import { use } from "react";
import { notFound } from "next/navigation";
import { RequirePermission } from "@/components/auth/require-permission";
import { ErrorState } from "@/components/data-display/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { EmitProformaScreen } from "@/modules/invoices/components/emit-proforma-screen";
import { useSalesOrder } from "@/modules/sales-orders/hooks/use-sales-order";
import { isUuid } from "@/lib/uuid";

export default function EmitProformaPage({ params }: { params: Promise<{ id: string }> }) {
  const salesOrderId = use(params).id;
  if (!isUuid(salesOrderId)) notFound();

  const query = useSalesOrder(salesOrderId);

  if (query.isLoading) return <Skeleton className="h-[70dvh] w-full" />;
  if (!query.data) return <ErrorState error={query.error} onRetry={() => query.refetch()} />;

  return (
    <RequirePermission code="invoices.manage">
      <EmitProformaScreen salesOrder={query.data} />
    </RequirePermission>
  );
}
