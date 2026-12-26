import { apiClient } from "@/lib/http/api-client";
import { endpoints } from "@/lib/http/endpoints";
import { toQueryString } from "@/lib/http/query-string";
import type { ApiCollection } from "@/types/api";
import type { DashboardPendingSalesOrder, DashboardPeriod, DashboardSummary } from "../types";

export const dashboardApi = {
  summary: (filters: { period: DashboardPeriod; date: string }) => apiClient.get<DashboardSummary>(`${endpoints.dashboard.summary}${toQueryString(filters)}`),

  pendingSalesOrders: (page: number, perPage = 20) =>
    apiClient.get<ApiCollection<DashboardPendingSalesOrder>>(
      `${endpoints.dashboard.pendingSalesOrders}${toQueryString({ page, per_page: perPage })}`,
    ),
};
