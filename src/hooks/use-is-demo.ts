import { useAuthStore } from "@/stores/auth.store";

/** Agence d'essai ouverte sans compte : invitations, envois et mot de passe y sont refusés par l'API. */
export const useIsDemo = () => useAuthStore((state) => Boolean(state.user?.organization?.demo_expires_at));
