import { servePage } from '@/lib/page';

export const dynamic = 'force-dynamic';
// the home page is the store front
export const GET = () => servePage('shop.html');
