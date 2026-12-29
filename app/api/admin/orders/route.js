import { adminOnly } from '@/lib/auth';
import { getOrders, getProducts } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const GET = adminOnly(async () => {
  const [orders, products] = await Promise.all([getOrders(), getProducts()]);
  return Response.json({ orders, products });
});
