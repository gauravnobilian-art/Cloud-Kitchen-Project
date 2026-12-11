import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Contact The Cloud Kitchen',
  description:
    'Questions, corrections and tool requests for The Cloud Kitchen: send a message with the contact form and the reply goes to your email.',
  alternates: { canonical: '/contact' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
