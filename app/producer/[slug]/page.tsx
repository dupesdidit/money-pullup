import { notFound } from 'next/navigation';
import { getVenue } from '@/lib/venues';
import { ProducerConsole } from './producer-console';

export default async function ProducerPage({ params }: { params: Promise<{ slug: string }> }) {
  const venue = getVenue((await params).slug);
  if (!venue) notFound();
  return <ProducerConsole slug={venue.slug} />;
}
