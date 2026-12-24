import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  // Preview builds stay offline even if the hosting project shares variables.
  env: {
    NEXT_PUBLIC_STUDIO_LIVE: process.env.VERCEL_ENV === "production" ? "1" : "0",
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "**.supabase.co",
      },
    ],
  },
  async redirects() {
    return [
      {
        source: "/atolyeler",
        destination: "/atolye",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
