import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Se desactiva Cache Components: las páginas que leen la base de datos usan
  // `export const dynamic = "force-dynamic"`, que es el modelo más simple.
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
