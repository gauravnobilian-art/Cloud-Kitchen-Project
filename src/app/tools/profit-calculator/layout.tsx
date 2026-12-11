import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Cloud Kitchen Profit & Commission Calculator (India)',
  description:
    'Work out your real take-home per plate after ingredient cost, packaging, aggregator commission plus 18% GST, promo discounts and monthly kitchen overheads.',
  alternates: { canonical: '/tools/profit-calculator' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
