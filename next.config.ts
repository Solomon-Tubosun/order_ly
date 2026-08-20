import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Vercel runtime handles standalone output automatically
  // Removing explicit output: "standalone" to avoid Turbopack + Vercel build conflict
};

export default nextConfig;
