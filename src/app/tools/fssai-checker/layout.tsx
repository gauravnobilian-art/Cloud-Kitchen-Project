import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'FSSAI 14-Digit Number Checker & Licence Estimator',
  description:
    'Decode what each of the 14 digits in an FSSAI number means, cross-check the state code and year, and see whether your kitchen needs Basic Registration or a State Licence.',
  alternates: { canonical: '/tools/fssai-checker' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
