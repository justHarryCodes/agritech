import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // pages ask for quality 90 so product cut-outs stay crisp
    qualities: [75, 90],
  },
};

export default nextConfig;
