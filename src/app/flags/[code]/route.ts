import * as flags from "country-flag-icons/string/3x2";

const byCode: Record<string, string | undefined> = flags;

export const dynamic = "force-static";
export const dynamicParams = false;

export const generateStaticParams = () => Object.keys(byCode).map((code) => ({ code }));

/** Drapeau en SVG, un par adresse : seuls ceux affichés sont téléchargés (Windows n'a pas de drapeaux en emoji). */
export async function GET(_request: Request, { params }: { params: Promise<{ code: string }> }) {
  return new Response(byCode[(await params).code], { headers: { "Content-Type": "image/svg+xml", "Cache-Control": "public, max-age=2592000" } });
}
