"use client";

import { useState } from "react";
import { UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/data-display/page-header";
import { AccountsTable } from "@/modules/platform/components/accounts-table";
import { InviteDialog } from "@/modules/platform/components/invite-dialog";
import { useInviteAdmin } from "@/modules/platform/hooks/use-platform";
import { translate } from "@/i18n/translate";

export default function PlatformAdminsPage() {
  const [page, setPage] = useState(1);
  const [inviting, setInviting] = useState(false);
  const invite = useInviteAdmin();

  return (
    <div className="space-y-6">
      <PageHeader
        title={translate("nav.platformAdmins")}
        description={translate("platform.adminsDesc")}
        actions={
          <Button onClick={() => setInviting(true)}>
            <UserPlus className="h-4 w-4" />
            {translate("platform.inviteAdmin")}
          </Button>
        }
      />
      <AccountsTable filters={{ page, is_platform_admin: 1 }} onPageChange={setPage} />
      <InviteDialog
        open={inviting}
        onOpenChange={setInviting}
        title={translate("platform.inviteAdmin")}
        hint={translate("platform.inviteAdminHint")}
        isPending={invite.isPending}
        onSubmit={(values, close) => invite.mutate(values, { onSuccess: close })}
      />
    </div>
  );
}
