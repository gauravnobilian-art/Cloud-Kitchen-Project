import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Free QR Menu & UPI Standee Maker for Cloud Kitchens',
  description:
    'Build a printable menu poster with a scannable menu link, UPI payment QR or email QR for food boxes and counter standees. Runs in your browser, no login needed.',
  alternates: { canonical: '/tools/qr-menu-maker' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
