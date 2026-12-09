import { redirect } from 'next/navigation';

export default function LegacyPartnerOnboardRedirect() {
  redirect('/tools/fssai-checker');
}
