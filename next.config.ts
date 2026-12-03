import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingIncludes: {
    "/*": ["./resources/**/*"],
  },
  experimental: {
    staleTimes: {
      dynamic: 0,
      static: 31_536_000,
    },
  },
  async redirects() {
    return [
      {
        source: "/en",
        destination: "/",
        permanent: false,
      },
      {
        source: "/en/:path*",
        destination: "/:path*",
        permanent: false,
      },
      {
        source: "/ru",
        destination: "/",
        permanent: false,
      },
      {
        source: "/ru/:path*",
        destination: "/:path*",
        permanent: false,
      },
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
