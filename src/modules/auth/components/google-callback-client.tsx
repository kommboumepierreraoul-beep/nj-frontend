"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CircleCheck, CircleX, Loader2 } from "lucide-react";
import { AuthPage } from "./auth-page";
import { RETURN_TO_STORAGE_KEY, useGoogleCallback } from "../hooks/use-google-auth";
import { landingRoute } from "@/config/space";
import { ApiError } from "@/lib/http/api-error";
import { translate } from "@/i18n/translate";

type Status = "validating" | "success" | "error";

const missingParamsMessage = () =>
  translate("t.parametresDeConnexionGoogleManquantsOuIncompletsRe");

/** Retour de Google : vérification, succès (bref, avant la redirection) ou échec, dans le cadre commun des pages de connexion. */
export function GoogleCallbackClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const googleCallback = useGoogleCallback();
  const hasStarted = useRef(false);
  // `code`/`state` viennent de l'URL, déjà disponibles au premier rendu : les
  // dériver ici (plutôt que dans l'effet ci-dessous) évite d'avoir à appeler
  // setState de façon synchrone dans un useEffect (react-hooks/set-state-in-effect
  // du React Compiler) pour le cas "paramètres manquants".
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const [status, setStatus] = useState<Status>(code && state ? "validating" : "error");
  const [errorMessage, setErrorMessage] = useState<string>(code && state ? translate("t.googleFailed") : missingParamsMessage());

  useEffect(() => {
    if (hasStarted.current) return;
    hasStarted.current = true;
    if (!code || !state) return;

    googleCallback.mutate(
      { code, state },
      {
        onSuccess: (data) => {
          setStatus("success");
          const redirectTo = landingRoute(data.user, window.sessionStorage.getItem(RETURN_TO_STORAGE_KEY));
          // Laisse l'écran "Connexion Réussie" visible un court instant avant de naviguer.
          window.setTimeout(() => router.replace(redirectTo), 900);
        },
        onError: (error) => {
          setErrorMessage(error instanceof ApiError ? error.message : translate("t.googleFailed"));
          setStatus("error");
        },
      },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const title = { validating: "t.googleChecking", success: "t.connexionReussie", error: "t.googleErrorTitle" }[status];

  return (
    <AuthPage eyebrow="t.authEyebrowGoogle" title={title}>
      <div role={status === "error" ? "alert" : "status"} className="flex items-center gap-3 text-[14px] leading-[1.5] text-muted-foreground text-pretty">
        {status === "validating" && (
          <>
            <Loader2 className="h-6 w-6 shrink-0 animate-spin text-link" />
            {translate("t.googleCheckingText")}
          </>
        )}
        {status === "success" && (
          <>
            <CircleCheck className="h-6 w-6 shrink-0 text-link" />
            {translate("t.googleSuccessText")}
          </>
        )}
        {status === "error" && (
          <>
            <CircleX className="h-6 w-6 shrink-0 text-destructive" />
            {errorMessage}
          </>
        )}
      </div>
    </AuthPage>
  );
}
