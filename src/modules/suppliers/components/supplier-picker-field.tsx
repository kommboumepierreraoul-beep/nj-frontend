"use client";

import { useMemo, useState } from "react";
import { Combobox, type ComboboxOption } from "@/components/ui/combobox";
import { useSuppliersList } from "../hooks/use-suppliers-list";
import { useSupplier } from "../hooks/use-supplier";
import { translate } from "@/i18n/translate";

/** Même principe que `ClientPickerField` : recherche côté serveur, fournisseur choisi résolu à part. */
export function SupplierPickerField({ value, onChange, id }: { value?: string; onChange: (id: string | undefined) => void; id?: string }) {
  const [search, setSearch] = useState("");
  const list = useSuppliersList({ search: search || undefined, per_page: 20 });
  const selected = useSupplier(value ?? "");

  const options = useMemo<ComboboxOption[]>(() => {
    const rows = [...(list.data?.data ?? [])];
    if (value && selected.data && !rows.some((supplier) => supplier.id === value)) rows.unshift(selected.data);
    return rows.map((supplier) => ({ value: String(supplier.id), label: supplier.company_name, description: supplier.city || undefined }));
  }, [list.data, selected.data, value]);

  return (
    <Combobox
      id={id}
      value={value ? String(value) : undefined}
      onValueChange={(next) => onChange(next)}
      options={options}
      onSearchChange={setSearch}
      loading={list.isFetching}
      placeholder={translate("ph.selectionner")}
      searchPlaceholder={translate("field.fournisseur")}
    />
  );
}
