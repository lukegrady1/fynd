import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /**
   * The mockup routes read data/mockups/<slug>.json from disk at request
   * time. A runtime readFile isn't traced into the server bundle, so without
   * this the deployed function has no data/ folder and every mockup 404s.
   */
  outputFileTracingIncludes: {
    // Keys are picomatch globs: a literal "[slug]" would be a character class.
    "/mockup/**": ["./data/mockups/**/*.json", "./src/lib/mockup/fonts/*.ttf"],
  },
  /** Mockups are private previews: keep them out of every index. */
  async headers() {
    return [
      {
        source: "/mockup/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/rate/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
};

export default nextConfig;
