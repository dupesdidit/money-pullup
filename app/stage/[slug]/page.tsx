import { notFound } from 'next/navigation';
import { getVenue } from '@/lib/venues';
import { StageExperience } from './stage-experience';

export default async function StagePage({ params }: { params: Promise<{ slug: string }> }) {
  const venue = getVenue((await params).slug);
  if (!venue) notFound();
  return <StageExperience slug={venue.slug} />;
}
