import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { ApiUser, AuthUser } from "@/modules/auth/types";
import { hasPermission as checkPermission } from "@/lib/auth/permissions";

/** Garde l'organisation déjà choisie si l'utilisateur en est toujours membre, sinon prend la première. */
function withOrganization(user: ApiUser, organizationId?: string): AuthUser {
  return { ...user, organization: user.organizations.find((item) => item.id === organizationId) ?? user.organizations[0] ?? null };
}

interface AuthState {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  /** true une fois la relecture de localStorage terminée côté client (voir AppProviders). */
  hasHydrated: boolean;
  /** Déconnexion demandée (et non session expirée) : on ne revient pas à la page quittée. */
  signedOut: boolean;
  /** Session fermée par l'API (30 jours écoulés, jeton révoqué) : la page de connexion l'explique. */
  sessionExpired: boolean;
  /** La session fermée était un essai : ni page de connexion, ni retour à la page quittée. */
  leftDemo: boolean;

  setSession: (user: ApiUser, token: string) => void;
  setUser: (user: ApiUser) => void;
  selectOrganization: (organizationId: string) => void;
  clearSession: (signedOut?: boolean) => void;
  setHasHydrated: (value: boolean) => void;
  hasPermission: (code: string) => boolean;
}

/**
 * Source de vérité unique pour la session : utilisateur, token et permissions
 * dérivées vivent ici, persistés en localStorage (choix assumé — voir
 * Doc/frontend_architecture_structure.md § Authentification : le backend a
 * `supports_credentials: false`, donc pas de cookie httpOnly cross-origin
 * possible sans passer par un proxy serveur, ce que ce projet n'a pas choisi
 * de faire). `src/lib/http/api-client.ts` lit le token directement via
 * `useAuthStore.getState().token`, en dehors de React.
 *
 * `skipHydration: true` + réhydratation manuelle dans AppProviders : évite
 * tout accès à `localStorage` pendant le rendu serveur (qui ferait planter le
 * SSR de la première page).
 */
export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      hasHydrated: false,
      signedOut: false,
      sessionExpired: false,
      leftDemo: false,

      setSession: (user, token) => set({ user: withOrganization(user), token, isAuthenticated: true, signedOut: false, sessionExpired: false, leftDemo: false }),
      setUser: (user) => set({ user: withOrganization(user, get().user?.organization?.id) }),
      selectOrganization: (organizationId) => {
        const user = get().user;
        if (user) set({ user: withOrganization(user, organizationId) });
      },
      clearSession: (signedOut = false) => {
        // Une seconde réponse 401 arrive après la fermeture : elle ne fait pas oublier l'essai.
        const { user, leftDemo: before } = get();
        const leftDemo = user ? Boolean(user.organization?.demo_expires_at) : before;
        set({ user: null, token: null, isAuthenticated: false, signedOut, sessionExpired: !signedOut && !leftDemo, leftDemo });
      },
      setHasHydrated: (value) => set({ hasHydrated: value }),
      hasPermission: (code) => checkPermission(get().user, code),
    }),
    {
      name: "nj.auth",
      // Les sessions d'avant les identifiants UUID désignent une organisation inconnue : on se reconnecte.
      version: 2,
      migrate: () => ({ user: null, token: null, isAuthenticated: false }),
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
