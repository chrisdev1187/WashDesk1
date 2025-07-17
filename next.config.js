/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  experimental: {
    esmExternals: 'loose'
  },
  webpack: (config, { isServer }) => {
    config.externals = [...config.externals, { canvas: "canvas" }]; // required to make pdfjs work
    
    if (isServer) {
      config.externals = [...config.externals, 'sqlite3'];
    }

    return config;
  },
};

module.exports = nextConfig;