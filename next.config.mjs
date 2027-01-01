// Keep Next's inline hydration and the existing design studio working while
// collecting CSP compatibility reports. Never send reports to an untrusted origin.
function scriptReport() {
  const target = process.env.CSP_REPORT_URL;
  if (!target) return [];
  const dest = new URL(target);
  if (
    dest.protocol !== "https:" ||
    dest.username ||
    dest.password ||
    dest.search ||
    dest.hash ||
    dest.pathname.includes(";")
  )
    throw Error(
      "Use an HTTPS CSP_REPORT_URL without credentials or parameters",
    );
  return [
    {
      key: "Content-Security-Policy-Report-Only",
      value:
        "script-src 'self' https://checkout.razorpay.com; script-src-attr 'none'; report-uri " +
        dest.href,
    },
  ];
}
/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Content-Security-Policy",
            value:
              "frame-ancestors 'self'; object-src 'self' blob:; base-uri 'self'; form-action 'self' https://api.razorpay.com https://checkout.razorpay.com",
          },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          {
            key: "Permissions-Policy",
            value:
              "camera=(), microphone=(), geolocation=(), usb=(), serial=()",
          },
          ...scriptReport(),
        ],
      },
      {
        source: "/verify-internship/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
          { key: "Cache-Control", value: "private, no-store" },
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "X-Frame-Options", value: "DENY" },
          {
            key: "Content-Security-Policy",
            value:
              "frame-ancestors 'none'; base-uri 'self'; object-src 'self' blob:; form-action 'self'",
          },
        ],
      },
      {
        source: "/admin/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
          { key: "Cache-Control", value: "private, no-store" },
          { key: "Referrer-Policy", value: "no-referrer" },
          {
            key: "Cross-Origin-Opener-Policy",
            value: "same-origin-allow-popups",
          },
        ],
      },
    ];
  },
  reactStrictMode: true,
};
export default nextConfig;
