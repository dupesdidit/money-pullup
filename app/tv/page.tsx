import type { Metadata } from 'next';
import { TvSetup } from './tv-setup';

export const metadata: Metadata = { title: 'Money Pullup! — TV setup' };

export default function TvPage() {
  return <TvSetup />;
}
