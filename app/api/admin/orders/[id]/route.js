import { adminOnly } from '@/lib/auth';
import { setOrderStatus } from '@/lib/db';
import { STATUSES } from '@/lib/seed';

export const PATCH = adminOnly(async (req, { params }) => {
  const { status } = await req.json();
  if (!STATUSES.includes(status)) return Response.json({ error: 'Unknown status' }, { status: 400 });
  await setOrderStatus(params.id, status);
  return Response.json({ ok: true });
});
