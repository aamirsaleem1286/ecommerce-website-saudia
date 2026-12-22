import { adminOnly } from '@/lib/auth';
import { saveProduct } from '@/lib/db';

export const POST = adminOnly(async req => Response.json({ product: await saveProduct(await req.json()) }));
