"use client";

import { useQuery } from "@tanstack/react-query";
import { referenceDataApi } from "../api/reference-data.api";

export function useCurrencies() {
  return useQuery({
    queryKey: ["reference-data", "currencies"],
    queryFn: () => referenceDataApi.currencies(),
    select: (data) => data.data,
    staleTime: 5 * 60 * 1000,
  });
}

/** Code d'une devise à partir de son identifiant ; sans identifiant, celui de l'organisation active. */
export function useCurrencyCode() {
  const { data } = useCurrencies();
  return (id?: string | null) => data?.find((currency) => (id ? currency.id === id : currency.is_default))?.code;
}
