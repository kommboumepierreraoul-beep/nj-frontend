// Lancer : npm test
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { test } from "node:test";

// Node ne connaît pas l'alias « @/ » du projet.
registerHooks({ resolve: (specifier, context, next) => next(specifier.startsWith("@/") ? new URL(`../${specifier.slice(2)}.ts`, import.meta.url).href : specifier, context) });

process.env.NEXT_PUBLIC_API_BASE_URL = "http://localhost/api";
process.env.NEXT_PUBLIC_APP_URL = "https://app.example.test";
process.env.NEXT_PUBLIC_PLATFORM_URL = "https://admin.example.test";

test("après connexion, seule une page interne de son espace est ouverte", async () => {
  const { landingRoute } = await import("./space.ts");
  const member = { is_platform_admin: false };
  assert.equal(landingRoute(member, "/clients?page=2"), "/clients?page=2");
  assert.equal(landingRoute(member, null), "/dashboard");
  for (const unsafe of ["//evil.test", "/\\evil.test", "/\t/evil.test", "https://evil.test", "/login", "/plateforme"]) assert.equal(landingRoute(member, unsafe), "/dashboard");
  assert.equal(landingRoute({ is_platform_admin: true }, "/clients"), "/plateforme");
  assert.equal(landingRoute({ is_platform_admin: false, must_change_password: true }, "/clients"), "/change-password");
});

test("chaque compte reste dans son espace et sur son domaine", async () => {
  const { isRouteInSpace, otherSpaceUrl } = await import("./space.ts");
  assert.equal(isRouteInSpace(true, "/plateforme/organisations"), true);
  assert.equal(isRouteInSpace(true, "/clients"), false);
  assert.equal(isRouteInSpace(false, "/plateforme"), false);
  assert.equal(isRouteInSpace(false, "/account/security"), true);
  assert.equal(isRouteInSpace(true, "/account/security"), true);

  const at = (origin: string) => Object.assign(globalThis, { window: { location: { origin } } });
  at("https://app.example.test");
  assert.equal(otherSpaceUrl(true), "https://admin.example.test");
  assert.equal(otherSpaceUrl(false), null);
  at("https://admin.example.test");
  assert.equal(otherSpaceUrl(true), null);
  assert.equal(otherSpaceUrl(false), "https://app.example.test");
});
