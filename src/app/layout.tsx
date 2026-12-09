import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { ADSENSE_CLIENT } from '@/lib/monetization';

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || 'https://thecloudkitchen.online';

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: 'The Cloud Kitchen | Free Indian Meal Planner, Food Cost Tools & Home Chef Guides',
  description:
    'Free Indian cloud kitchen & home food hub: weekly tiffin meal planner, homemade vs delivery savings calculator, FSSAI compliance guides, and kitchen startup tools.',
  keywords: [
    'cloud kitchen India',
    'cloud kitchen profit calculator',
    'tiffin meal planner India',
    'FSSAI basic registration guide',
    'homemade vs delivery cost calculator',
    'home chef toolkit India',
    'rasoi online tools',
  ],
  authors: [{ name: 'The Cloud Kitchen India' }],
  creator: 'The Cloud Kitchen',
  publisher: 'The Cloud Kitchen',
  openGraph: {
    title: 'The Cloud Kitchen | Free Food Cost Calculators, Meal Planner & Guides',
    description:
      'Plan weekly homestyle tiffins, calculate cloud kitchen profit margins, verify 14-digit FSSAI numbers, and explore Indian culinary guides—100% free.',
    url: BASE_URL,
    siteName: 'The Cloud Kitchen',
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'The Cloud Kitchen | Free Tools for Indian Home Chefs & Food Lovers',
    description:
      'Weekly tiffin meal planner, cloud kitchen margin calculator, FSSAI analyzer, and printable QR menu maker.',
  },
  manifest: '/manifest.json',
  icons: {
    icon: '/icon.svg',
    apple: '/icon.svg',
  },
};

export const viewport: Viewport = {
  themeColor: '#ea580c',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'The Cloud Kitchen',
    url: BASE_URL,
    description:
      'Free Indian cloud kitchen & home-food hub featuring interactive calculators, meal planners, FSSAI guides, and culinary articles.',
    inLanguage: 'en-IN',
  };

  return (
    <html lang="en">
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="The Cloud Kitchen" />
        <meta name="google-site-verification" content="_Dk4Dha2ve0Y76ntvtKTJQOWkOxazhETKE5BiOlzGb4" />
        <meta name="google-site-verification" content="6FO0tnIcpGF5SMqzDsHPJiTLFKi0mAPDaszBTbI7fV0" />
        {ADSENSE_CLIENT ? (
          <meta name="google-adsense-account" content={ADSENSE_CLIENT} />
        ) : null}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-screen flex flex-col bg-[#fdfbf7] text-stone-900 font-sans selection:bg-orange-100 selection:text-orange-900">
        {ADSENSE_CLIENT ? (
          <Script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
            crossOrigin="anonymous"
            strategy="afterInteractive"
          />
        ) : null}
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
