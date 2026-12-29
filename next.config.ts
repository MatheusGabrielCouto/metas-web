import type { NextConfig } from "next";

/** Aceita o endereço colado com o nome da variável, com aspas ou sem https://. */
function readApiUrl() {
  const value = (process.env.API_URL ?? "")
    .trim()
    .replace(/^API_URL\s*=\s*/, "")
    .replace(/^["']|["']$/g, "")
    .replace(/\/+$/, "");
  if (!value) {
    if (process.env.VERCEL) {
      throw new Error("Defina API_URL na Vercel com o endereço da API antes de publicar.");
    }
    return "http://localhost:3333";
  }
  const url = /^https?:\/\//.test(value) ? value : `https://${value}`;
  if (!URL.canParse(url)) {
    throw new Error("API_URL não é um endereço válido. Exemplo: https://api.exemplo.com");
  }
  return url;
}
const apiUrl = readApiUrl();

const nextConfig: NextConfig = {
  poweredByHeader: false,
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
  // A API responde no mesmo domínio do site, então o cookie de sessão é próprio.
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${apiUrl}/:path*` }];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
};

export default nextConfig;
