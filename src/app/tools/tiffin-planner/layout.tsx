import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Weekly Tiffin Meal Planner & Home Cooking Savings Calculator',
  description:
    'Generate a 7-day breakfast, lunch and dinner tiffin rotation with a grocery list, and see what home cooking saves against ordering daily on food apps.',
  alternates: { canonical: '/tools/tiffin-planner' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
