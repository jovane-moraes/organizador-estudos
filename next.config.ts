import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,

  experimental: {
    serverActions: {
      // Uma Server Action só aceita 1 MB de corpo por padrão, e a tela de
      // arquivos precisa receber até 5 MB. Deixo 6 MB porque o envio de
      // formulário manda alguns KB de "embalagem" junto com o arquivo —
      // sem essa folga, um arquivo de exatamente 5 MB estouraria o limite.
      bodySizeLimit: "6mb",
    },
  },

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
