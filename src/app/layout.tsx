import type { Metadata, Viewport } from 'next';
import './globals.css';
import { CartProvider } from '@/context/CartContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export const metadata: Metadata = {
  title: 'The Cloud Kitchen | Bharat’s Direct Cloud Kitchen & Food Ordering Network',
  description: 'Order authentic thalis, slow-cooked Awadhi biryani handis, and pure Satvik meals directly from verified Indian home chefs and cloud kitchens. ₹501 onboarding, ₹201/mo flat, 0% commissions.',
  keywords: [
    'cloud kitchen India',
    'home chef food delivery',
    'authentic Indian thali delivery',
    'dum biryani online order',
    'FSSAI verified cloud kitchen',
    '0 percent commission food delivery',
    'Bharat cloud kitchen network'
  ],
  authors: [{ name: 'The Cloud Kitchen India' }],
  creator: 'The Cloud Kitchen',
  publisher: 'The Cloud Kitchen',
  formatDetection: {
    email: false,
    address: true,
    telephone: true,
  },
  openGraph: {
    title: 'The Cloud Kitchen | Made for India, Built for Chefs',
    description: 'Empowering local Indian homemakers, cloud chefs, and dhabas with direct customer orders and 0% commission. 100% FSSAI verified.',
    url: 'https://thecloudkitchen.in',
    siteName: 'The Cloud Kitchen',
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'The Cloud Kitchen | Bharat’s Direct Cloud Kitchen Network',
    description: 'Direct food delivery from verified independent cloud kitchens across India.',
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
    url: 'https://thecloudkitchen.in',
    description: 'Direct food delivery platform connecting Indian food lovers with FSSAI-verified cloud kitchens.',
    inLanguage: 'en-IN',
    potentialAction: {
      '@type': 'SearchAction',
      target: 'https://thecloudkitchen.in/?search={search_term_string}',
      'query-input': 'required name=search_term_string',
    },
  };

  return (
    <html lang="en">
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="The Cloud Kitchen" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-screen flex flex-col bg-[#fdfbf7] text-stone-900 font-sans selection:bg-orange-100 selection:text-orange-900">
        <CartProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
