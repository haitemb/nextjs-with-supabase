import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  devIndicators: {
    appIsrStatus: false,
    buildActivity: false,
  },
  cacheComponents: true,
  turbopack: {
    root: path.resolve(process.cwd()),
  },
};

export default nextConfig;

