import { notFound } from 'next/navigation';
import { getVenue } from '@/lib/venues';
import { AudienceExperience } from './audience-experience';

export default async function AudiencePage({ params }: { params: Promise<{ slug: string }> }) {
  const venue = getVenue((await params).slug);
  if (!venue) notFound();
  return <AudienceExperience slug={venue.slug} venueName={venue.name} />;
}
