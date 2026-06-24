import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  transpilePackages: ['maplibre-gl'],
  output: "standalone",
};

export default nextConfig;