import { adminOnly } from '@/lib/auth';
import { resetDemo } from '@/lib/db';

export const POST = adminOnly(async () => { await resetDemo(); return Response.json({ ok: true }); });
