import { env } from 'cloudflare:workers';

async function sha256(text: string) {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('');
}

/** 'unset' when the host has no PRODUCER_KEY secret, otherwise whether the given key matches (constant-time). */
export async function checkProducerKey(given: string | undefined): Promise<'ok' | 'wrong' | 'missing' | 'unset'> {
  const expected = env.PRODUCER_KEY;
  if (!expected) return 'unset';
  if (!given) return 'missing';
  const [a, b] = await Promise.all([sha256(given), sha256(expected)]);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff ? 'wrong' : 'ok';
}

export { sha256 };
