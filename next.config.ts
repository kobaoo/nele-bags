import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // В родительских папках могут лежать чужие lock-файлы — фиксируем корень проекта.
  outputFileTracingRoot: process.cwd(),
  images: { formats: ["image/avif", "image/webp"] },
};

export default nextConfig;
