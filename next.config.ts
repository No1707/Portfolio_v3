import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    optimizePackageImports: ["@phosphor-icons/react", "@icons-pack/react-simple-icons"],
  },
  async redirects() {
    return [
      {
        source: "/fr/developpeur-vue-js-freelance-paris",
        destination: "/fr/services/creation-site-web",
        permanent: true,
      },
      {
        source: "/fr/developpeur-react-freelance-paris",
        destination: "/fr/services/creation-site-web",
        permanent: true,
      },
      {
        source: "/en/freelance-vue-js-developer-paris",
        destination: "/en/services/website-development",
        permanent: true,
      },
      {
        source: "/en/freelance-react-developer-paris",
        destination: "/en/services/website-development",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
