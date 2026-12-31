"use client";

import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Combobox, type ComboboxOption } from "@/components/ui/combobox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { productsApi } from "@/modules/products/api/products.api";
import { useProductsList } from "@/modules/products/hooks/use-products-list";
import { useProductVariants } from "@/modules/products/hooks/use-product-variants";
import type { ProductVariant } from "@/modules/products/types";
import { translate } from "@/i18n/translate";

/** Liste des produits, puis de leurs variantes. Une variante unique est choisie d'office. */
export function VariantPickerField({ id, onSelect, suggested = null, onProductChange }: { id?: string; onSelect: (variant: ProductVariant) => void; /** Produit déjà choisi pour une autre offre. */ suggested?: ComboboxOption | null; onProductChange?: (product: ComboboxOption) => void }) {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [picked, setPicked] = useState<ComboboxOption | null | undefined>();
  const product = picked === undefined ? suggested : picked;
  const productId = product?.value ?? "";
  const productsQuery = useProductsList({ search: search || undefined, per_page: 20 });
  const variantsQuery = useProductVariants(productId);
  const variants = variantsQuery.data ?? [];

  const options = useMemo<ComboboxOption[]>(() => {
    const rows = (productsQuery.data?.data ?? []).map((row) => ({ value: String(row.id), label: row.name, description: row.reference ?? undefined }));
    return product && !rows.some((row) => row.value === product.value) ? [product, ...rows] : rows;
  }, [productsQuery.data, product]);

  async function pickProduct(value: string | undefined) {
    const option = options.find((row) => row.value === value) ?? null;
    setPicked(option);
    if (!option) return;
    onProductChange?.(option);
    try {
      const { data } = await queryClient.fetchQuery({
        queryKey: ["products", "detail", option.value, "variants"],
        queryFn: () => productsApi.variants(option.value),
      });
      if (data.length === 1 && data[0]) onSelect(data[0]);
    } catch {
      // L'erreur est affichée sous le champ par `variantsQuery`.
    }
  }

  return (
    <div className="space-y-2">
      <Combobox
        id={id}
        value={product?.value}
        onValueChange={pickProduct}
        options={options}
        onSearchChange={setSearch}
        loading={productsQuery.isFetching}
        placeholder={translate("ph.choisirUnProduit")}
        searchPlaceholder={translate("ph.rechercherUnProduitParNomOuReference")}
      />
      {variantsQuery.isError ? <p className="text-xs text-destructive">{variantsQuery.error.message}</p> : null}
      {variantsQuery.isSuccess && variants.length === 0 ? <p className="text-xs text-muted-foreground">{translate("t.ceProduitNAPasDeVariante")}</p> : null}
      {/* Une variante unique n'est prise d'office que si le produit vient d'être choisi. */}
      {variants.length > (picked ? 1 : 0) ? (
        <Select
          onValueChange={(value) => {
            const variant = variants.find((item) => item.id === value);
            if (variant) onSelect(variant);
          }}
        >
          <SelectTrigger aria-label={translate("ph.choisirUneVariante")}>
            <SelectValue placeholder={translate("ph.choisirUneVariante")} />
          </SelectTrigger>
          <SelectContent>
            {variants.map((variant) => (
              <SelectItem key={variant.id} value={String(variant.id)}>
                {variant.sku} — {variant.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : null}
    </div>
  );
}
