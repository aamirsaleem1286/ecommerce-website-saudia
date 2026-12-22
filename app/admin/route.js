import { servePage } from '@/lib/page';

export const dynamic = 'force-dynamic';
export const GET = () => servePage('admin.html', { admin: true });
