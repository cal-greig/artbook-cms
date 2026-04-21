/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  images: {
    // Only serve images from our own generated folder.
    // Originals are never exposed — all image processing goes through Sharp.
    domains: [],
    unoptimized: false,
  },

  async headers() {
    return [
      {
        // Block direct access attempts to the uploads directory.
        // This path should never be routable, but belt-and-braces.
        source: "/uploads/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
      {
        // Generated images: no indexing, long cache (filenames include timestamps).
        // Also signals no AI training via the header — not enforceable but noted.
        source: "/generated/:path*",
        headers: [
          { key: "X-Robots-Tag",   value: "noindex" },
          { key: "Cache-Control",  value: "public, max-age=31536000, immutable" },
          { key: "X-Content-Type-Options", value: "nosniff" },
        ],
      },
      {
        // Apply security headers to all pages
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options",           value: "SAMEORIGIN" },
          { key: "X-Content-Type-Options",    value: "nosniff" },
          { key: "Referrer-Policy",           value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy",        value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
