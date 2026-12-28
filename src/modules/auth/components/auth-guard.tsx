"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/auth.store";
import { useCurrentUser } from "../hooks/use-current-user";
import { useLogout } from "../hooks/use-logout";
import { useReceivedInvitations } from "../hooks/use-received-invitations";
import { ReceivedInvitations } from "./received-invitations";
import { Button } from "@/components/ui/button";
import { routes } from "@/config/routes";
import { homeRoute, isRouteInSpace, otherSpaceUrl } from "@/config/space";
import { translate } from "@/i18n/translate";

/**
 * Protège un groupe de routes côté client. Le token vivant en localStorage
 * (choix assumé — pas de cookie httpOnly, voir auth.store.ts), aucune
 * vérification n'est possible côté serveur (middleware/Server Component) :
 * un bref squelette de chargement le temps de relire localStorage est le
 * compromis accepté. Voir Doc/frontend_architecture_structure.md § Authentification.
 */
export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const mustChangePassword = useAuthStore((state) => state.user?.must_change_password ?? false);

  const hasOrganization = useAuthStore((state) => Boolean(state.user?.organization));
  const isPlatform = useAuthStore((state) => state.user?.is_platform_admin ?? false);
  const inSpace = isRouteInSpace(isPlatform, pathname);

  useCurrentUser();

  useEffect(() => {
    if (!hasHydrated) return;

    if (!isAuthenticated) {
      const { leftDemo, signedOut } = useAuthStore.getState();
      if (leftDemo) {
        router.replace(signedOut ? routes.home : routes.demo.ended);
        return;
      }
      const returnTo = encodeURIComponent(pathname + window.location.search);
      router.replace(signedOut ? routes.auth.login : `${routes.auth.login}?returnTo=${returnTo}`);
      return;
    }

    if (mustChangePassword && pathname !== routes.auth.changePassword) {
      router.replace(routes.auth.changePassword);
    } else if (!inSpace) {
      router.replace(homeRoute(isPlatform));
    }
  }, [hasHydrated, inSpace, isAuthenticated, isPlatform, mustChangePassword, pathname, router]);

  if (!hasHydrated || !isAuthenticated) {
    return <FullScreenSpinner />;
  }

  const otherUrl = otherSpaceUrl(isPlatform);
  if (otherUrl) return <OtherSpace url={otherUrl} />;
  if (!inSpace) return <FullScreenSpinner />;

  // Le changement de mot de passe obligatoire reste accessible sans organisation.
  if (!isPlatform && !hasOrganization && !mustChangePassword) return <NoOrganization />;

  return <>{children}</>;
}

/** Les deux espaces ont chacun leur domaine et leur session : on y renvoie sans transmettre le jeton. */
function OtherSpace({ url }: { url: string }) {
  const logout = useLogout();
  return (
    <main className="flex h-dvh flex-col items-center justify-center gap-4 bg-background px-6 text-center">
      <h1 className="text-lg font-bold text-foreground">{translate("platform.otherSpaceTitle")}</h1>
      <p className="max-w-md text-sm text-muted-foreground">{translate("platform.otherSpaceText")}</p>
      <div className="flex flex-wrap justify-center gap-2.5">
        <Button asChild>
          <a href={url}>{translate("platform.otherSpaceOpen")}</a>
        </Button>
        <Button variant="outline" onClick={() => logout.mutate()} disabled={logout.isPending}>
          {translate("header.logout")}
        </Button>
      </div>
    </main>
  );
}

function NoOrganization() {
  const logout = useLogout();
  const invitations = useReceivedInvitations();
  if (invitations.isLoading) return <FullScreenSpinner />;
  const invited = Boolean(invitations.data?.length);
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-background px-6 py-10 text-center">
      <h1 className="text-lg font-bold text-foreground">{translate(invited ? "invitations.received" : "t.aucuneOrganisationActive")}</h1>
      <p className="max-w-md text-sm text-muted-foreground">{translate(invited ? "invitations.receivedText" : "t.demandezUneInvitationOuLaReactivation")}</p>
      <div className="w-full max-w-xl empty:hidden">
        <ReceivedInvitations />
      </div>
      <Button variant="outline" onClick={() => logout.mutate()} disabled={logout.isPending}>
        {translate("header.logout")}
      </Button>
    </main>
  );
}

function FullScreenSpinner() {
  return (
    <div className="flex h-dvh items-center justify-center bg-background">
      <div
        className="h-8 w-8 animate-spin rounded-full border-2 border-muted-foreground/30 border-t-foreground"
        role="status"
        aria-label={translate("field.chargement")}
      />
    </div>
  );
}
