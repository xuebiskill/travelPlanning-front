/** @type {import('next').NextConfig} */
const nextConfig = {
  // 默认按 CPU 核数开 worker，内存较小的开发机容易在构建时 OOM，这里限到 2 个
  experimental: {
    cpus: 2,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
}

export default nextConfig
