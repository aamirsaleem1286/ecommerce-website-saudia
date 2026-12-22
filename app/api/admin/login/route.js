import { checkPassword, startSession } from '@/lib/auth';

const tries = globalThis.__cnTries ??= new Map();

export async function POST(req) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0] || 'local';
  const t = tries.get(ip) || { n: 0, until: 0 };
  if (t.until > Date.now()) return Response.json({ error: 'Too many tries. Wait a minute.' }, { status: 429 });
  const { password } = await req.json().catch(() => ({}));
  if (!checkPassword(password)) {
    t.n++; if (t.n >= 5) { t.until = Date.now() + 60000; t.n = 0; } tries.set(ip, t);
    return Response.json({ error: 'Wrong password' }, { status: 401 });
  }
  tries.delete(ip);
  await startSession();
  return Response.json({ ok: true });
}
