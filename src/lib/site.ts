import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

// Static Next.js SSG builds emit inline hydration scripts/styles, so
// 'unsafe-inline' is used instead of per-request nonces (which disable static export).
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "media-src 'self' blob:",
  "font-src 'self'",
  `connect-src 'self'${isDev ? " ws: wss:" : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), browsing-topics=()",
  },
];

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;

export interface NavItem {
  readonly code: string;
  readonly label: string;
  readonly href: string;
}

export interface SocialLink {
  readonly label: string;
  readonly href: string;
  readonly external: boolean;
}

export const SITE = {
  displayName: "AMARTYA BHASKAR",
  systemTag: "[ CODE × VOICE ]",
  buildLabel: "PORTFOLIO",
  tagline: "Software Developer, Dubber, and Voice Actor",
  siteUrl:
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "http://localhost:3000"),
  voiceReel: {
    src: "/audio/voice-reel.mp3",
  },

  nav: [
    { code: "01", label: "INDEX", href: "/" },
    { code: "02", label: "PROJECTS", href: "/projects" },
    { code: "03", label: "STAGE & VOICE", href: "/stage-and-voice" },
    { code: "04", label: "CONTACT", href: "/contact" },
  ] satisfies readonly NavItem[],

  socials: [
    { label: "GITHUB", href: "https://github.com/AB524-beast", external: true },
    {
      label: "INSTAGRAM",
      href: "https://www.instagram.com/abstories7?lqvp=Y2M2cDV5OTFwenlw",
      external: true,
    },
    { label: "HUGGINGFACE", href: "https://huggingface.co/Kruder", external: true },
    { label: "EMAIL", href: "mailto:bhaskaramartya98@gmail.com", external: false },
  ] satisfies readonly SocialLink[],

  stackChips: ["Python", "OpenCV", "ONNX Runtime", "LangGraph", "FastMCP", "Next.js", "Three.js", "FastAPI"] as const,

} as const;
