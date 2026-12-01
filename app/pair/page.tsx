import type { Metadata } from 'next';
import { PairTv } from './pair-tv';

export const metadata: Metadata = { title: 'Money Pullup! — Connect a TV' };

export default function PairPage() {
  return <PairTv />;
}
