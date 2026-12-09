import { redirect } from 'next/navigation';

export default function LegacyKitchenRedirect() {
  redirect('/guides');
}
