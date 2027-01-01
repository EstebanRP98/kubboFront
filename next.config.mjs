/** @type {import('next').NextConfig} */
const nextConfig = {
  // Prefer loading of ES Modules over CommonJS
  experimental: { esmExternals: true },
  reactStrictMode: false,
  // Next 15 envía los metadatos dinámicos en streaming (fuera del <head>) salvo a una lista de bots.
  // Esto los mantiene en el <head> para todos, como en Next 14 (vista previa de /inspirate/[slug]).
  htmlLimitedBots: /.*/,
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        crypto: false,
      }
    }
    return config
  },
};

export default nextConfig;
