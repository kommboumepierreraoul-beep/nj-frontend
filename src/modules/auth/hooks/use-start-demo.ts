"use client";

import { useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { authApi } from "../api/auth.api";
import { landingRoute } from "@/config/space";
import { useAuthStore } from "@/stores/auth.store";

const hasRealSession = () => {
  const { isAuthenticated, user } = useAuthStore.getState();
  return isAuthenticated && !user?.organization?.demo_expires_at;
};

/** Ouvre un essai. `closeSession` : la personne accepte de fermer sa vraie session sur ce navigateur. */
export function useStartDemo() {
  const router = useRouter();
  const started = useRef(false);

  const mutation = useMutation({
    mutationFn: async (closeSession: boolean) => {
      // Un autre onglet a pu ouvrir une session depuis l'affichage de la page.
      await useAuthStore.persist.rehydrate();
      if (hasRealSession() && !closeSession) return null;

      const demo = await authApi.startDemo();
      if (hasRealSession()) await authApi.logout().catch(() => {});
      return demo;
    },
    onSuccess: (demo) => {
      if (!demo) return;
      useAuthStore.getState().setSession(demo.user, demo.access_token);
      router.replace(landingRoute(demo.user));
    },
    onSettled: (demo) => {
      started.current = Boolean(demo);
    },
  });

  return {
    ...mutation,
    /** Un double clic n'ouvre qu'un essai : `isPending` n'est connu qu'au rendu suivant. */
    start: (closeSession: boolean) => {
      if (started.current) return;
      started.current = true;
      mutation.mutate(closeSession);
    },
  };
}
