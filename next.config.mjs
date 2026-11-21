/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  serverExternalPackages: ["mysql2"],
  // Lets a production build be tested locally without touching the running dev server's folder.
  distDir: process.env.NEXT_DIST_DIR || ".next",
};

export default nextConfig;
