import { redirect } from 'next/navigation';

export default function LegacyCartRedirectPage() {
  redirect('/tools/tiffin-planner');
}
