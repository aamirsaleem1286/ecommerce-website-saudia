import { placeOrder, UserError } from '@/lib/db';

export const dynamic = 'force-dynamic';
const str = (v, n) => String(v ?? '').trim().slice(0, n);

// Public: a shopper places an order. The server checks stock and works out the prices.
export async function POST(req) {
  try {
    const b = await req.json();
    const lines = (Array.isArray(b.lines) ? b.lines : []).slice(0, 50)
      .map(l => ({ id: str(l.id, 40), qty: Math.floor(+l.qty) }))
      .filter(l => l.id && l.qty > 0 && l.qty <= 100);
    if (!lines.length) return Response.json({ error: 'Your cart is empty' }, { status: 400 });
    const c = b.customer || {};
    const customer = { name: str(c.name, 100), phone: str(c.phone, 30), city: str(c.city, 60), address: str(c.address, 300), notes: str(c.notes, 300) };
    if (!customer.name || !/^[0-9\s+]+$/.test(customer.phone) || customer.phone.replace(/\D/g, '').length < 7 || !customer.city || !customer.address)
      return Response.json({ error: 'Please fill in your name, phone, city and address' }, { status: 400 });
    const payment = b.payment === 'Bank transfer' ? 'Bank transfer' : 'Cash on delivery';
    const order = await placeOrder({ lines, customer, payment });
    return Response.json({ order });
  } catch (e) {
    if (e instanceof UserError) return Response.json({ error: e.message }, { status: 409 });
    console.error(e);
    return Response.json({ error: 'Could not place the order. Please try again.' }, { status: 500 });
  }
}
