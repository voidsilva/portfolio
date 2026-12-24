import type { NextConfig } from 'next';

// O site é estático: `next build` gera tudo em out/ e o GitHub Pages só entrega os arquivos.
const config: NextConfig = {
  output: 'export',
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
};

export default config;
