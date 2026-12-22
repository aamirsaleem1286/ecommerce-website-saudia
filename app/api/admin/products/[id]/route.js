import { adminOnly } from '@/lib/auth';
import { deleteProduct } from '@/lib/db';

export const DELETE = adminOnly(async (req, { params }) => { await deleteProduct(params.id); return Response.json({ ok: true }); });
