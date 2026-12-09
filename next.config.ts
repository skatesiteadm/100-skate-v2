import type { NextConfig } from 'next'

// Headers de segurança pra todas as páginas, incluindo o editor (/editor).
// O preview do Studio abre o site num iframe do mesmo domínio, por isso SAMEORIGIN.
const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()',
  },
]

// CSP em modo só-relatório: o navegador avisa no console o que seria bloqueado,
// mas não bloqueia nada. Depois de uns dias sem avisos, troca a chave para
// 'Content-Security-Policy' para valer de verdade. O /editor fica fora.
const contentSecurityPolicy = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://www.instagram.com https://platform.twitter.com https://va.vercel-scripts.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  "img-src 'self' data: blob: https://cdn.sanity.io https://i.ytimg.com https://cdn.shopify.com https://images.unsplash.com https://picsum.photos https://*.cdninstagram.com https://pbs.twimg.com",
  "connect-src 'self' https://*.api.sanity.io https://*.apicdn.sanity.io wss://*.api.sanity.io https://formspree.io https://*.myshopify.com https://va.vercel-scripts.com",
  "frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com https://www.instagram.com https://platform.twitter.com https://w.soundcloud.com",
  "frame-ancestors 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "form-action 'self' https://formspree.io",
].join('; ')

const config: NextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      { hostname: 'cdn.sanity.io' },
      { hostname: 'picsum.photos' },
      { hostname: 'i.ytimg.com' },
    ],
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  eslint: {
    ignoreDuringBuilds: false,
  },
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      {
        source: '/((?!editor).*)',
        headers: [
          {
            key: 'Content-Security-Policy-Report-Only',
            value: contentSecurityPolicy,
          },
        ],
      },
    ]
  },
}

export default config
