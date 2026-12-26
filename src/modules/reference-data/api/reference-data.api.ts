import { apiClient } from "@/lib/http/api-client";
import { endpoints } from "@/lib/http/endpoints";
import type { ApiMessage } from "@/types/api";
import type { Country, Currency, Unit } from "../types";

export const referenceDataApi = {
  countries: () => apiClient.get<{ data: Country[] }>(endpoints.referenceData.countries),
  currencies: () => apiClient.get<{ data: Currency[] }>(endpoints.referenceData.currencies),
  units: () => apiClient.get<{ data: Unit[] }>(endpoints.referenceData.units),

};
