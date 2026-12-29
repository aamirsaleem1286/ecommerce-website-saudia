import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import crypto from 'crypto';

const COOKIE = 'cn_admin';
const secret = () => new TextEncoder().encode(process.env.JWT_SECRET || '');

export function checkPassword(pw) {
  const real = process.env.ADMIN_PASSWORD || '';
  if (!real || typeof pw !== 'string') return false;
  const a = crypto.createHash('sha256').update(pw).digest(), b = crypto.createHash('sha256').update(real).digest();
  return crypto.timingSafeEqual(a, b);
}

export async function startSession() {
  const token = await new SignJWT({ role: 'admin' }).setProtectedHeader({ alg: 'HS256' }).setIssuedAt().setExpirationTime('8h').sign(secret());
  cookies().set(COOKIE, token, { httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 8 * 3600 });
}

export function endSession() {
  cookies().set(COOKIE, '', { httpOnly: true, path: '/', maxAge: 0 });
}

export async function isAdmin() {
  const t = cookies().get(COOKIE)?.value;
  if (!t || !process.env.JWT_SECRET) return false;
  try { await jwtVerify(t, secret()); return true; } catch { return false; }
}

// Wraps an admin API handler: refuses with 401 unless signed in.
export function adminOnly(handler) {
  return async (req, ctx) => {
    if (!(await isAdmin())) return Response.json({ error: 'Please sign in again' }, { status: 401 });
    try { return await handler(req, ctx); }
    catch (e) { console.error(e); return Response.json({ error: e.message || 'Server error' }, { status: 400 }); }
  };
}
