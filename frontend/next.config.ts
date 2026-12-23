import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  images: {
    // Slike proizvoda koje servira Laravel (storage:link).
    remotePatterns: [new URL("http://localhost:8000/storage/**")],
    // Next 16 po defaultu odbija slike s lokalnih IP adresa (localhost -> 127.0.0.1) radi SSRF zaštite.
    // Dozvoljeno samo zato što remotePatterns pušta isključivo localhost:8000/storage/**.
    // Ukloniti kad backend pređe na javni domen.
    dangerouslyAllowLocalIP: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
