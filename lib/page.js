import fs from 'fs/promises';
import path from 'path';
import { getProducts, getSettings, getOrders } from './db';
import { isAdmin } from './auth';
import { AC_TYPES } from './seed';

// Serves one of the original HTML pages with the store data from the database
// placed in it, so the page looks and works exactly as before.
export async function servePage(file, { admin = false } = {}) {
  let html = await fs.readFile(path.join(process.cwd(), 'templates', file), 'utf8');
  let data;
  try {
    const [products, settings] = await Promise.all([getProducts(), getSettings()]);
    data = { products, settings };
    // while ACs are switched off, shoppers do not see them (the admin panel still does)
    if (!admin && !settings.showAC) { data.products = products.filter(p => !AC_TYPES.includes(p.type)); data.hideAC = true; }
    if (admin && (await isAdmin())) { data.admin = true; data.orders = await getOrders(); }
    else delete settings.bank; // shoppers get this only with their own order
  } catch (e) {
    console.error('Database error:', e.message);
    return new Response('<h1 style="font-family:sans-serif">The store database is not reachable right now. Please try again shortly.</h1>', { status: 503, headers: { 'content-type': 'text/html; charset=utf-8' } });
  }
  // escape "<" so nothing in the data can close the script tag
  const json = JSON.stringify(data).replace(/</g, '\\u003c');
  html = html.replace('<script src="data.js"></script>', `<script>window.__STORE__=${json};</script>\n<script src="/data.js"></script>`);
  // shared 3D effects on every page
  html = html.replace('</head>', '<link rel="stylesheet" href="/fx3d.css">\n</head>')
    .replace('</body>', `<script src="/fx3d.js"></script>\n${admin ? '' : '<script src="/chat.js"></script>\n'}</body>`);
  return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
}
