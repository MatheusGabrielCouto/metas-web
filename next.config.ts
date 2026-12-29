import type { NextConfig } from "next";

if (process.env.VERCEL && !process.env.API_URL) {
  throw new Error("Defina API_URL na Vercel com o endereço da API antes de publicar.");
}
const apiUrl = (process.env.API_URL ?? "http://localhost:3333").replace(/\/$/, "");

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
