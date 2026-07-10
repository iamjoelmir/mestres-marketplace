/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: [
      'localhost',
      'i.imgur.com',
      'imgur.com',
      'lh3.googleusercontent.com',
      'drive.google.com',
      's3.amazonaws.com',
      'cdn.pixabay.com',
      'images.unsplash.com',
    ],
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '5000',
        pathname: '/uploads/**',
      },
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
}

module.exports = nextConfig
