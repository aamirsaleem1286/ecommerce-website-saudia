import { trackOrder } from '@/lib/db';

export const dynamic = 'force-dynamic';
const tries = globalThis.__cnTrack ??= new Map();

// Public: a shopper looks up their own order. Order numbers are easy to guess, so the
// phone must match too, and wrong tries are limited.
export async function POST(req) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0] || 'local', now = Date.now();
  if (tries.size > 5000) tries.clear();
  const t = tries.get(ip);
  if (t && t.until > now && t.n >= 10) return Response.json({ error: 'Too many tries. Please wait 10 minutes.' }, { status: 429 });
  try {
    const b = await req.json().catch(() => ({}));
    const digits = String(b?.id ?? '').replace(/\D/g, '').slice(0, 9);
    const order = digits && (await trackOrder('ORD-' + digits, String(b?.phone ?? '').slice(0, 30)));
    if (order) { tries.delete(ip); return Response.json({ order }); }
    tries.set(ip, t && t.until > now ? { ...t, n: t.n + 1 } : { n: 1, until: now + 600000 });
    return Response.json({ error: 'No order matches that number and phone.' }, { status: 404 });
  } catch (e) {
    console.error(e);
    return Response.json({ error: 'Could not look up the order. Please try again.' }, { status: 500 });
  }
}
