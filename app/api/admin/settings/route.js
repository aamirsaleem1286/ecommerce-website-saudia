import { adminOnly } from '@/lib/auth';
import { saveSettings } from '@/lib/db';

export const PUT = adminOnly(async req => Response.json({ settings: await saveSettings(await req.json()) }));
