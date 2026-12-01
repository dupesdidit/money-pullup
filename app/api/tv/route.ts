import { env } from 'cloudflare:workers';
import { getVenue } from '@/lib/venues';
import { checkProducerKey, sha256 } from '@/lib/producer-key';

// Smart-TV pairing. The TV asks for a short code and shows it on screen; the
// producer opens /pair on their phone (which already knows the producer key)
// and types the code. The TV then picks up the venue and key once and goes
// straight to the Main Stage. Nobody types a long key with a TV remote.

const CODE_TTL_MS = 15 * 60_000;
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no 0/O or 1/I mix-ups
type Body = { action?: string; code?: string; secret?: string; slug?: string; key?: string };

const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
const cleanCode = (code: unknown) => String(code ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);

function newCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(4));
  return Array.from(bytes, byte => ALPHABET[byte % ALPHABET.length]).join('');
}

export async function POST(request: Request) {
  const db = env.DB;
  if (!db) return json({ error: 'The party room is temporarily unavailable.' }, 503);
  const body = await request.json().catch(() => ({})) as Body;
  const now = Date.now();
  try {
    await db.prepare('DELETE FROM tv_pairings WHERE created_at<?').bind(now - CODE_TTL_MS).run();

    if (body.action === 'create') {
      if (!body.secret || body.secret.length < 16) return json({ error: 'Missing TV secret.' }, 400);
      const secretHash = await sha256(body.secret);
      for (let attempt = 0; attempt < 5; attempt++) {
        const code = newCode();
        const inserted = await db.prepare('INSERT OR IGNORE INTO tv_pairings (code,secret_hash,created_at) VALUES (?,?,?)').bind(code, secretHash, now).run();
        if (inserted.meta.changes) return json({ code, expiresAt: now + CODE_TTL_MS });
      }
      return json({ error: 'Could not make a code. Try again.' }, 503);
    }

    if (body.action === 'status') {
      const code = cleanCode(body.code);
      const row = await db.prepare('SELECT slug, producer_key AS producerKey FROM tv_pairings WHERE code=? AND secret_hash=?').bind(code, await sha256(body.secret ?? '')).first<{ slug: string | null; producerKey: string | null }>();
      if (!row) return json({ expired: true });
      if (!row.slug || !row.producerKey) return json({ waiting: true });
      await db.prepare('DELETE FROM tv_pairings WHERE code=?').bind(code).run(); // the key is handed over once, then forgotten
      return json({ slug: row.slug, key: row.producerKey, venueName: getVenue(row.slug)?.name ?? row.slug });
    }

    if (body.action === 'pair') {
      const venue = getVenue(String(body.slug ?? ''));
      if (!venue) return json({ error: 'Pick a venue.' }, 400);
      const check = await checkProducerKey(body.key);
      if (check === 'unset') return json({ error: 'Producer controls are not set up on the host.' }, 503);
      if (check !== 'ok') return json({ error: check === 'missing' ? 'Enter the producer key.' : 'That producer key is not right.' }, 403);
      const updated = await db.prepare('UPDATE tv_pairings SET slug=?, producer_key=? WHERE code=?').bind(venue.slug, body.key, cleanCode(body.code)).run();
      if (!updated.meta.changes) return json({ error: 'That TV code was not found. Check the code on the TV, or it may have expired. The TV will show a new one.' }, 404);
      return json({ ok: true, venueName: venue.name });
    }

    return json({ error: 'Unknown action.' }, 400);
  } catch (error) {
    console.error(error);
    return json({ error: 'The party room is temporarily unavailable.' }, 503);
  }
}
