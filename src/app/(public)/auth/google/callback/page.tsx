import { Suspense } from "react";
import type { Metadata } from "next";
import { GoogleCallbackClient } from "@/modules/auth/components/google-callback-client";

export const metadata: Metadata = { title: "Connexion Google — NJ Global Trade" };

export default function GoogleCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-background">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-muted-foreground/30 border-t-foreground" />
        </div>
      }
    >
      <GoogleCallbackClient />
    </Suspense>
  );
}
