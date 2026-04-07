const path = require('path');

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  compress: true,
  reactStrictMode: true,
  outputFileTracingRoot: path.join(__dirname),
};

module.exports = nextConfig;
