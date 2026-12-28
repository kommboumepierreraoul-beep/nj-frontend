import Link from "next/link";
import { routes } from "@/config/routes";
import { cn } from "@/lib/utils";

/** Logo des pages publiques : ramène au site. */
export function BrandLogoLink({ className }: { className: string }) {
  return (
    <Link href={routes.home} className="flex shrink-0 self-start rounded-md">
      <BrandLogo className={className} />
    </Link>
  );
}

/** Logo sur fond transparent : texte noir sur fond clair, blanc sur fond sombre. `onDark` force la version claire. */
export function BrandLogo({ className, onDark = false }: { className?: string; onDark?: boolean }) {
  return (
    <>
      {onDark ? null : <img src="/logo-400.webp" alt="NJ Global Trade Co. Ltd" className={cn("w-auto shrink-0 dark:hidden", className)} />}
      <img src="/logo-dark-400.webp" alt="NJ Global Trade Co. Ltd" className={cn("w-auto shrink-0", !onDark && "hidden dark:block", className)} />
    </>
  );
}
