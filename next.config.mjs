/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true,
  },
  experimental: {
    // This allows using the Edge Runtime for all routes if needed
  },
};

export default nextConfig;
