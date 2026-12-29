/** @type {import('next').NextConfig} */
const nextConfig = {
  // The pages still link to the old file names (shop.html, product.html, ...),
  // so map those onto the Next.js routes.
  async rewrites() {
    return [
      { source: '/index.html', destination: '/calculator' },
      { source: '/shop.html', destination: '/shop' },
      { source: '/product.html', destination: '/product' },
      { source: '/track.html', destination: '/track' },
      { source: '/admin.html', destination: '/admin' },
    ];
  },
  experimental: { serverComponentsExternalPackages: ['mssql'] },
};

export default nextConfig;
