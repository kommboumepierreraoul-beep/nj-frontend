"use client";

import { useQuery } from "@tanstack/react-query";
import { usersApi } from "../api/users.api";
import type { MemberListFilters } from "../types";

export function usePendingInvitations() {
  return useQuery({ queryKey: ["users", "invitations"], queryFn: () => usersApi.invitations(), select: (data) => data.data });
}

export function useUsersList(filters: MemberListFilters) {
  return useQuery({
    queryKey: ["users", "list", filters],
    queryFn: () => usersApi.list(filters),
  });
}
