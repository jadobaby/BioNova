import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // السماح بمعاينة التطبيق من نطاقات بيئة التطوير (Arena preview)
  allowedDevOrigins: ["*.e2b.app"],
};

export default nextConfig;
