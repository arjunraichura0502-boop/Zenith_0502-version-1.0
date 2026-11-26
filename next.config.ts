import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  images: {
    unoptimized: false,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.higgs.ai",
        port: "",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
