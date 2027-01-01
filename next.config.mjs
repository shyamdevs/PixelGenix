/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  async headers() { // pg-security-headers
    return [
      {source:"/:path*",headers:[
        {key:"X-Content-Type-Options",value:"nosniff"},
        {key:"Referrer-Policy",value:"strict-origin-when-cross-origin"},
        {key:"Content-Security-Policy",value:"frame-ancestors 'self'; object-src 'self' blob:; base-uri 'self'"},
        {key:"X-Frame-Options",value:"SAMEORIGIN"}
      ]},
      {source:"/admin/:path*",headers:[
        {key:"X-Robots-Tag",value:"noindex, nofollow, noarchive"},
        {key:"Cache-Control",value:"private, no-store"}
      ]}
    ];
  },
  reactStrictMode: true,
};

export default nextConfig;

