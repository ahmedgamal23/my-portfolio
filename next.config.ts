import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The dev server is also opened through this LAN interface in the current workspace.
  allowedDevOrigins: ["172.26.144.1"],
};
export default nextConfig;
