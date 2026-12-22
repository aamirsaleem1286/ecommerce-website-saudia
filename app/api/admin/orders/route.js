import { adminOnly } from '@/lib/auth';
import { getOrders } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const GET = adminOnly(async () => Response.json({ orders: await getOrders() }));
