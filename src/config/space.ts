import { useSyncExternalStore } from "react";
import { env } from "@/config/env";
import { routes } from "@/config/routes";

const originOf = (url: string) => new URL(url).origin;
const platformUrl =
  env.NEXT_PUBLIC_PLATFORM_URL && originOf(env.NEXT_PUBLIC_PLATFORM_URL) !== originOf(env.NEXT_PUBLIC_APP_URL) ? env.NEXT_PUBLIC_PLATFORM_URL : null;

const isPlatformHost = () => platformUrl !== null && window.location.origin === originOf(platformUrl);

export function usePlatformHost(): boolean {
  return useSyncExternalStore(() => () => {}, isPlatformHost, () => false);
}

/** Adresse à ouvrir quand le compte n'est pas sur le domaine de son espace, sinon `null`. */
export function otherSpaceUrl(isPlatformAdmin: boolean): string | null {
  if (platformUrl === null || isPlatformHost() === isPlatformAdmin) return null;
  return isPlatformAdmin ? platformUrl : env.NEXT_PUBLIC_APP_URL;
}

export const homeRoute = (isPlatformAdmin: boolean) => (isPlatformAdmin ? routes.platform.home : routes.dashboard.home);

/** Page à ouvrir une fois connecté. `returnTo` vient de l'adresse : seule une page interne de l'espace du compte est acceptée. */
export function landingRoute(user: { is_platform_admin: boolean; must_change_password?: boolean }, returnTo?: string | null): string {
  if (user.must_change_password) return routes.auth.changePassword;
  const base = originOf(env.NEXT_PUBLIC_APP_URL);
  if (returnTo?.startsWith("/") && URL.canParse(returnTo, base)) {
    const { origin, pathname, search } = new URL(returnTo, base);
    if (origin === base && pathname !== routes.home && pathname !== routes.auth.login && isRouteInSpace(user.is_platform_admin, pathname)) return pathname + search;
  }
  return homeRoute(user.is_platform_admin);
}

const isUnder = (pathname: string, base: string) => pathname === base || pathname.startsWith(`${base}/`);

/** Confort d'affichage seulement : c'est l'API qui refuse l'accès croisé aux données. */
export function isRouteInSpace(isPlatformAdmin: boolean, pathname: string): boolean {
  if (isUnder(pathname, "/account") || pathname === routes.auth.changePassword) return true;
  return isUnder(pathname, routes.platform.home) === isPlatformAdmin;
}
