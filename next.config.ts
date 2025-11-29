import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Webpack config for Remotion compatibility
  webpack: (config) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      "@remotion/bundler": "@remotion/bundler/dist/index.js",
    };
    return config;
  },
  // Empty turbopack config to silence Next.js 16 warning
  // Remotion works better with webpack, so we'll use --webpack flag when running dev
  turbopack: {},
  transpilePackages: ["@remotion/player"],
};

export default nextConfig;
