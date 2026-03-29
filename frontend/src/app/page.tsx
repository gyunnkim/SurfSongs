import { redirect } from 'next/navigation';
import { detectRegionFromHeaders } from '@/lib/region';
import { headers } from 'next/headers';

export default async function HomePage() {
  const headersList = await headers();
  const country = detectRegionFromHeaders(headersList);
  redirect(`/charts/${country.toLowerCase()}`);
}
