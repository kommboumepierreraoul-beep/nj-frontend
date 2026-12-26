"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/data-display/page-header";
import { FilterBar } from "@/components/data-display/filter-bar";
import { AccountsTable } from "@/modules/platform/components/accounts-table";
import type { AccountFilters } from "@/modules/platform/hooks/use-platform";
import { translate } from "@/i18n/translate";

export default function PlatformAccountsPage() {
  const [filters, setFilters] = useState<AccountFilters>({ page: 1 });
  const [search, setSearch] = useState("");

  return (
    <div className="space-y-6">
      <PageHeader title={translate("nav.accounts")} description={translate("platform.accountsDesc")} />

      <form
        onSubmit={(event) => {
          event.preventDefault();
          setFilters({ page: 1, search: search.trim() || undefined });
        }}
      >
        <FilterBar>
          <Input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder={translate("ph.rechercherParNomOuEmail")} aria-label={translate("ph.rechercherParNomOuEmail")} className="w-[48vw] sm:w-80" />
          <Button type="submit" variant="outline">
            {translate("platform.search")}
          </Button>
        </FilterBar>
      </form>

      <AccountsTable filters={filters} onPageChange={(page) => setFilters({ ...filters, page })} />
    </div>
  );
}
