"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { dashboardApi } from "../api/dashboard.api";
import type { DashboardPeriod } from "../types";

export function useDashboardSummary(period: DashboardPeriod, date: string) {
  return useQuery({
    queryKey: ["dashboard", "summary", period, date],
    queryFn: () => dashboardApi.summary({ period, date }),
    placeholderData: keepPreviousData,
    refetchOnWindowFocus: true,
  });
}
