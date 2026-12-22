import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.hirefde.online" }],
        destination: "https://hirefde.online/:path*",
        permanent: true,
      },
    ];
  },
  experimental: { optimizePackageImports: ["lucide-react"] },
  serverExternalPackages: ["@huggingface/transformers"],
};

export default nextConfig;
