import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";
const apiUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
// Variable absente : src/config/env.ts affiche le message d'erreur utile.
const apiOrigin = apiUrl ? new URL(apiUrl).origin : "";

// 'unsafe-inline' : script du thème et données de Next.js. Un nonce rendrait toutes les pages dynamiques.
const contentSecurityPolicy = [
  "default-src 'self'",
  // React et Next.js utilisent eval en développement seulement.
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  // Photos de profil : compte Google. En développement, l'API peut signer ses images avec localhost ou 127.0.0.1.
  `img-src 'self' data: blob: https://*.googleusercontent.com ${apiOrigin}${isDev ? " http://localhost:* http://127.0.0.1:*" : ""}`,
  "font-src 'self' data:",
  `connect-src 'self' ${apiOrigin}`,
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join("; ");

const nextConfig: NextConfig = {
  reactCompiler: true,
  // Aucune image n'est optimisée : ferme /_next/image.
  images: { unoptimized: true },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Content-Security-Policy", value: contentSecurityPolicy },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
          ...(isDev ? [] : [{ key: "Strict-Transport-Security", value: "max-age=31536000" }]),
        ],
      },
    ];
  },
};

export default nextConfig;
