import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    staleTimes: {
      dynamic: 0,
      static: 31_536_000,
    },
  },
  async redirects() {
    return [
      {
        source: "/conspect/computer-science/core/:path*",
        destination: "/conspect/computer-science/intro/:path*",
        permanent: true,
      },
      {
        source: "/conspect/computer-science/algorithms/algorithms/:path*",
        destination: "/conspect/computer-science/algorithms/intro/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
