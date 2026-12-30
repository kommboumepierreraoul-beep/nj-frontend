import Link from "next/link";
import type { ReactNode } from "react";
import { env } from "@/config/env";
import { routes } from "@/config/routes";

/** Mène à la démo de l'application si elle est ouverte, sinon au compte démo de la page d'accueil. */
export function TryDemoLink({ children, ...props }: { children?: ReactNode; className?: string; tabIndex?: number; "aria-hidden"?: boolean }) {
  if (env.NEXT_PUBLIC_DEMO_ENABLED) {
    return (
      <Link href={routes.demo.start} {...props}>
        {children}
      </Link>
    );
  }
  return (
    <a href="#demo" {...props}>
      {children}
    </a>
  );
}
