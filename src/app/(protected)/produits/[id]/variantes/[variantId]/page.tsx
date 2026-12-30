"use client";

import { use, useState } from "react";
import { notFound } from "next/navigation";
import { Truck, History } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { InfoItem } from "@/components/data-display/summary-card";
import { PageHeader } from "@/components/data-display/page-header";
import { ErrorState } from "@/components/data-display/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { VariantSuppliersTab } from "@/modules/products/components/variant-suppliers-tab";
import { VariantPriceHistoryTab } from "@/modules/products/components/variant-price-history-tab";
import { useProduct } from "@/modules/products/hooks/use-product";
import { useProductVariant } from "@/modules/products/hooks/use-product-variants";
import { VARIANT_LEVEL_LABELS, VARIANT_LEVEL_TONES } from "@/modules/products/badges";
import { routes } from "@/config/routes";
import { formatCurrency, formatPercent } from "@/lib/format";
import { translate } from "@/i18n/translate";
import { isUuid } from "@/lib/uuid";

export default function VariantDetailPage({ params }: { params: Promise<{ id: string; variantId: string }> }) {
  const { id, variantId } = use(params);
  const productId = id;
  const variantIdNum = variantId;
  if (!isUuid(productId) || !isUuid(variantIdNum)) notFound();

  const productQuery = useProduct(productId);
  const variantQuery = useProductVariant(productId, variantIdNum);
  const [tab, setTab] = useState<"suppliers" | "price-history">("suppliers");

  if (productQuery.isLoading || variantQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (variantQuery.isError || !variantQuery.data) {
    return <ErrorState error={variantQuery.error} onRetry={() => variantQuery.refetch()} />;
  }

  const variant = variantQuery.data;
  const productName = productQuery.data?.name ?? translate("t.produitFallback");

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[
          { label: translate("page.products.title"), href: routes.products.list },
          { label: productName, href: routes.products.detail(productId) },
          { label: variant.sku },
        ]}
        title={variant.name}
        badges={
          <>
            <Badge tone={VARIANT_LEVEL_TONES[variant.level]}>{VARIANT_LEVEL_LABELS[variant.level]}</Badge>
            <Badge tone={variant.is_active ? "success" : "neutral"}>{variant.is_active ? translate("value.activeF") : translate("value.inactiveF")}</Badge>
            {variant.is_default ? <Badge tone="accent">{translate("t.varianteParDefaut")}</Badge> : null}
          </>
        }
        description={`SKU ${variant.sku} · ${translate("t.achatPrefix")} ${formatCurrency(variant.purchase_price, variant.purchase_currency.code)}${
          variant.sale_price !== null && variant.sale_currency ? ` · ${translate("t.ventePrefix")} ${formatCurrency(variant.sale_price, variant.sale_currency.code)}` : ""
        }`}
      />

      {variant.primary_image_url ? (
        // eslint-disable-next-line @next/next/no-img-element -- image déjà hébergée par l'API
        <img src={variant.primary_image_url} alt={variant.name} className="h-40 w-40 rounded-[14px] border border-border object-cover" />
      ) : null}

      <div className="flex flex-col gap-4 rounded-[14px] border border-border bg-surface p-5">
        <p className="text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">{translate("t.informationsDeLaVariante")}</p>
        <div className="grid grid-cols-1 gap-4 border-t border-border pt-4 sm:grid-cols-2 lg:grid-cols-3">
          <InfoItem label={translate("field.codeBarres")} value={variant.barcode ?? "—"} />
          <InfoItem label={translate("field.moq")} value={variant.moq ? String(variant.moq) : "—"} />
          <InfoItem label={translate("t.margeLabel")} value={variant.margin_rate ? formatPercent(variant.margin_rate, 2) : variant.margin_amount ? formatCurrency(variant.margin_amount, (variant.sale_currency ?? variant.purchase_currency).code) : "—"} />
          <InfoItem label={translate("t.poidsEstime")} value={variant.estimated_weight_kg ? `${variant.estimated_weight_kg} kg` : "—"} />
          <InfoItem label={translate("t.volumeEstime")} value={variant.estimated_volume_cbm ? `${variant.estimated_volume_cbm} m³` : "—"} />
          {variant.description ? <InfoItem label={translate("field.description")} value={variant.description} className="sm:col-span-2 lg:col-span-3" /> : null}
        </div>
      </div>

      <Tabs value={tab} onValueChange={(value) => setTab(value as typeof tab)}>
        <TabsList>
          <TabsTrigger value="suppliers">
            <Truck className="h-[18px] w-[18px]" />
            {translate("t.fournisseursLies")}
          </TabsTrigger>
          <TabsTrigger value="price-history">
            <History className="h-[18px] w-[18px]" />
            {translate("t.historiqueDesPrix")}
          </TabsTrigger>
        </TabsList>
        <TabsContent value="suppliers">
          <VariantSuppliersTab productId={productId} variantId={variantIdNum} />
        </TabsContent>
        <TabsContent value="price-history">
          <VariantPriceHistoryTab productId={productId} variantId={variantIdNum} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
