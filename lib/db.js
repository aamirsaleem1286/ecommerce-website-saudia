import sql from 'mssql';
import { SEED_PRODUCTS, SEED_V3, PHOTOS, DEFAULT_SETTINGS, seedOrders, TYPES, AC_TYPES } from './seed';

// One connection pool for the whole server (kept on globalThis so dev reloads reuse it).
const g = globalThis;

function config() {
  const [server, instanceName] = (process.env.SQL_SERVER || 'localhost').split('\\');
  return {
    server,
    database: process.env.SQL_DATABASE,
    user: process.env.SQL_USER,
    password: process.env.SQL_PASSWORD,
    options: {
      instanceName: instanceName || undefined,
      encrypt: process.env.SQL_ENCRYPT === 'true',
      trustServerCertificate: process.env.SQL_TRUST_SERVER_CERTIFICATE !== 'false',
    },
    pool: { max: 10, min: 0, idleTimeoutMillis: 30000 },
  };
}

export async function pool() {
  if (!g.__cnPool) {
    g.__cnPool = (async () => {
      const p = await new sql.ConnectionPool(config()).connect();
      await ensureSchema(p);
      return p;
    })().catch(e => { g.__cnPool = null; throw e; });
  }
  return g.__cnPool;
}

// Tables are prefixed cn_ so they never clash with anything else in the database.
async function ensureSchema(p) {
  await p.request().batch(`
IF OBJECT_ID('dbo.cn_products') IS NULL CREATE TABLE dbo.cn_products (
  id NVARCHAR(40) NOT NULL PRIMARY KEY, pos INT NOT NULL DEFAULT 0,
  name NVARCHAR(200) NOT NULL, type NVARCHAR(20) NOT NULL, ton DECIMAL(4,2) NOT NULL,
  price BIGINT NOT NULL, old_price BIGINT NOT NULL DEFAULT 0, stock INT NOT NULL DEFAULT 0,
  inverter BIT NOT NULL DEFAULT 0, rating DECIMAL(3,1) NOT NULL DEFAULT 4, descr NVARCHAR(MAX) NULL);
IF OBJECT_ID('dbo.cn_orders') IS NULL CREATE TABLE dbo.cn_orders (
  id NVARCHAR(20) NOT NULL PRIMARY KEY, num INT NOT NULL UNIQUE, created_ms BIGINT NOT NULL,
  status NVARCHAR(20) NOT NULL, customer NVARCHAR(MAX) NOT NULL, payment NVARCHAR(40) NOT NULL,
  items NVARCHAR(MAX) NOT NULL, shipping BIGINT NOT NULL, total BIGINT NOT NULL);
IF OBJECT_ID('dbo.cn_settings') IS NULL CREATE TABLE dbo.cn_settings (
  id INT NOT NULL PRIMARY KEY, data NVARCHAR(MAX) NOT NULL);
IF COL_LENGTH('dbo.cn_products', 'features') IS NULL ALTER TABLE dbo.cn_products ADD features NVARCHAR(MAX) NULL;
IF COL_LENGTH('dbo.cn_products', 'image') IS NULL ALTER TABLE dbo.cn_products ADD image NVARCHAR(600) NULL;`);
  const n = (await p.request().query('SELECT COUNT(*) c FROM dbo.cn_settings WHERE id = 1')).recordset[0].c;
  if (!n) return seedAll(p);
  // stores set up before the new departments existed get the new sample products once
  const v = (await p.request().query('SELECT data FROM dbo.cn_settings WHERE id = 2')).recordset[0];
  if (!v || JSON.parse(v.data).seed < 3) await migrateV3(p);
  const v2 = (await p.request().query('SELECT data FROM dbo.cn_settings WHERE id = 2')).recordset[0];
  if (!v2 || JSON.parse(v2.data).seed < 5) {
    // add the official photos, without overwriting a photo set in admin
    for (const [id, [img]] of Object.entries(PHOTOS))
      await p.request().input('id', id).input('img', img).query('UPDATE dbo.cn_products SET image=@img WHERE id=@id AND image IS NULL');
    await setMeta(p, { seed: 5 });
  }
}

// Version 3: the made-up sample products become real Jarir / eXtra products priced in SAR.
// The hidden AC products (p1..p10) are kept. The six demo orders are rebuilt in SAR; other orders are kept.
async function migrateV3(p) {
  const tx = new sql.Transaction(p);
  await tx.begin();
  try {
    await tx.request().query("DELETE FROM dbo.cn_products WHERE id NOT LIKE 'p%'");
    const start = (await tx.request().query('SELECT ISNULL(MAX(pos),0) m FROM dbo.cn_products')).recordset[0].m + 1;
    for (const [i, pr] of SEED_V3.entries()) await upsertProduct(tx, pr, start + i);
    const demo = seedOrders();
    const ids = demo.map((o, i) => '@o' + i);
    const del = tx.request();
    demo.forEach((o, i) => del.input('o' + i, o.id));
    await del.query(`DELETE FROM dbo.cn_orders WHERE id IN (${ids.join(',')})`);
    for (const o of demo) await insertOrder(tx, o);
    const cur = (await tx.request().query('SELECT data FROM dbo.cn_settings WHERE id = 1')).recordset[0];
    const st = { ...DEFAULT_SETTINGS, ...(cur ? JSON.parse(cur.data) : {}) };
    if (st.currency === 'Rs') Object.assign(st, { currency: 'SAR', shipping: DEFAULT_SETTINGS.shipping, freeShipOver: DEFAULT_SETTINGS.freeShipOver });
    await tx.request().input('d', JSON.stringify(st)).query('UPDATE dbo.cn_settings SET data=@d WHERE id = 1');
    await setMeta(tx, { seed: 5 });
    await tx.commit();
  } catch (e) { await tx.rollback(); throw e; }
}

async function setMeta(conn, m) {
  await conn.request().input('d', JSON.stringify(m)).query(`MERGE dbo.cn_settings AS t USING (SELECT 2 AS id) s ON t.id = s.id
    WHEN MATCHED THEN UPDATE SET data=@d WHEN NOT MATCHED THEN INSERT (id, data) VALUES (2, @d);`);
}

async function seedAll(p) {
  const tx = new sql.Transaction(p);
  await tx.begin();
  try {
    await tx.request().batch('DELETE FROM dbo.cn_products; DELETE FROM dbo.cn_orders; DELETE FROM dbo.cn_settings;');
    for (const [i, pr] of [...SEED_PRODUCTS, ...SEED_V3].entries()) await upsertProduct(tx, pr, i);
    for (const o of seedOrders()) await insertOrder(tx, o);
    await tx.request().input('d', JSON.stringify(DEFAULT_SETTINGS)).query('INSERT INTO dbo.cn_settings (id, data) VALUES (1, @d)');
    await setMeta(tx, { seed: 5 });
    await tx.commit();
  } catch (e) { await tx.rollback(); throw e; }
}

const rowToProduct = r => ({
  id: r.id, name: r.name, type: r.type, ton: Number(r.ton), price: Number(r.price), oldPrice: Number(r.old_price),
  stock: r.stock, inverter: !!r.inverter, rating: Number(r.rating), desc: r.descr || '',
  ...(r.features ? { features: JSON.parse(r.features) } : {}),
  ...(r.image ? { image: r.image } : {}),
});
const rowToOrder = r => ({
  id: r.id, date: Number(r.created_ms), status: r.status, customer: JSON.parse(r.customer), payment: r.payment,
  items: JSON.parse(r.items), shipping: Number(r.shipping), total: Number(r.total),
});

async function upsertProduct(conn, p, pos) {
  await conn.request()
    .input('id', p.id).input('pos', pos).input('name', p.name).input('type', p.type).input('ton', sql.Decimal(4, 2), p.ton)
    .input('price', sql.BigInt, p.price).input('old', sql.BigInt, p.oldPrice || 0).input('stock', sql.Int, p.stock)
    .input('inv', sql.Bit, !!p.inverter).input('rating', sql.Decimal(3, 1), p.rating).input('descr', p.desc || '')
    .input('feat', p.features && p.features.length ? JSON.stringify(p.features) : null)
    .input('img', p.image || null)
    .query(`MERGE dbo.cn_products AS t USING (SELECT @id AS id) s ON t.id = s.id
      WHEN MATCHED THEN UPDATE SET name=@name, type=@type, ton=@ton, price=@price, old_price=@old, stock=@stock, inverter=@inv, rating=@rating, descr=@descr, features=@feat, image=@img
      WHEN NOT MATCHED THEN INSERT (id,pos,name,type,ton,price,old_price,stock,inverter,rating,descr,features,image) VALUES (@id,@pos,@name,@type,@ton,@price,@old,@stock,@inv,@rating,@descr,@feat,@img);`);
}

async function insertOrder(conn, o) {
  await conn.request()
    .input('id', o.id).input('num', sql.Int, +o.id.split('-')[1]).input('ms', sql.BigInt, Math.round(o.date)).input('status', o.status)
    .input('customer', JSON.stringify(o.customer)).input('payment', o.payment).input('items', JSON.stringify(o.items))
    .input('ship', sql.BigInt, o.shipping).input('total', sql.BigInt, o.total)
    .query('INSERT INTO dbo.cn_orders (id,num,created_ms,status,customer,payment,items,shipping,total) VALUES (@id,@num,@ms,@status,@customer,@payment,@items,@ship,@total)');
}

/* ---------- public functions used by the routes ---------- */

export async function getProducts() {
  const p = await pool();
  return (await p.request().query('SELECT * FROM dbo.cn_products ORDER BY pos, id')).recordset.map(rowToProduct);
}

export async function getSettings() {
  const p = await pool();
  const r = (await p.request().query('SELECT data FROM dbo.cn_settings WHERE id = 1')).recordset[0];
  return { ...DEFAULT_SETTINGS, ...(r ? JSON.parse(r.data) : {}) };
}

export async function saveSettings(s) {
  const clean = {
    name: String(s.name || '').trim().slice(0, 80) || DEFAULT_SETTINGS.name,
    currency: String(s.currency || '').trim().slice(0, 8) || DEFAULT_SETTINGS.currency,
    phone: String(s.phone || '').trim().slice(0, 40),
    shipping: Math.max(0, Math.round(+s.shipping || 0)),
    freeShipOver: Math.max(0, Math.round(+s.freeShipOver || 0)),
    showAC: !!s.showAC,
    bank: String(s.bank || '').trim().slice(0, 500),
  };
  const p = await pool();
  await p.request().input('d', JSON.stringify(clean)).query('UPDATE dbo.cn_settings SET data = @d WHERE id = 1');
  return clean;
}

export function cleanProduct(b) {
  const p = {
    id: String(b.id || '').slice(0, 40) || 'p' + Date.now().toString(36),
    name: String(b.name || '').trim().slice(0, 200),
    type: TYPES.includes(b.type) ? b.type : 'split',
    ton: 0,
    price: Math.max(0, Math.round(+b.price || 0)),
    oldPrice: Math.max(0, Math.round(+b.oldPrice || 0)),
    stock: Math.max(0, Math.round(+b.stock || 0)),
    inverter: !!b.inverter,
    rating: Math.min(5, Math.max(1, +b.rating || 4)),
    desc: String(b.desc || '').slice(0, 4000),
    features: (Array.isArray(b.features) ? b.features : String(b.features || '').split(','))
      .map(f => String(f).trim().slice(0, 60)).filter(Boolean).slice(0, 8),
    // a photo link: https only, or a file in /public
    image: /^(https:\/\/[^\s"'<>]+|\/[\w\-./]+)$/.test(String(b.image || '').trim()) ? String(b.image).trim().slice(0, 600) : '',
  };
  // capacity and inverter only mean something for air conditioners
  if (AC_TYPES.includes(p.type)) p.ton = Math.min(20, Math.max(0.5, +b.ton || 1)); else p.inverter = false;
  if (!p.name) throw new Error('Product name is required');
  return p;
}

export async function saveProduct(b) {
  const pr = cleanProduct(b);
  const p = await pool();
  const cur = (await p.request().input('id', pr.id).query('SELECT stock FROM dbo.cn_products WHERE id=@id')).recordset[0];
  const exists = !!cur;
  // stock not edited in the form: keep the database value, orders may have changed it since the page loaded
  if (exists && b.stockWas != null && +b.stockWas === pr.stock) pr.stock = cur.stock;
  const pos = exists ? 0 : (await p.request().query('SELECT ISNULL(MIN(pos),0) - 1 m FROM dbo.cn_products')).recordset[0].m;
  await upsertProduct(p, pr, pos);
  return pr;
}

export async function deleteProduct(id) {
  const p = await pool();
  await p.request().input('id', id).query('DELETE FROM dbo.cn_products WHERE id=@id');
}

export async function getOrders() {
  const p = await pool();
  return (await p.request().query('SELECT * FROM dbo.cn_orders ORDER BY created_ms DESC')).recordset.map(rowToOrder);
}

// Cancelling an order puts its items back in stock; reopening a cancelled order takes them out again.
export async function setOrderStatus(id, status) {
  const p = await pool();
  const tx = new sql.Transaction(p);
  await tx.begin(sql.ISOLATION_LEVEL.SERIALIZABLE);
  try {
    const o = (await tx.request().input('id', id).query('SELECT status, items FROM dbo.cn_orders WITH (UPDLOCK) WHERE id=@id')).recordset[0];
    if (!o) throw new UserError('Order not found');
    const was = o.status === 'Cancelled', now = status === 'Cancelled';
    if (was !== now) for (const i of JSON.parse(o.items)) {
      const r = await tx.request().input('id', i.id).input('q', sql.Int, now ? i.qty : -i.qty)
        .query('UPDATE dbo.cn_products SET stock = stock + @q WHERE id=@id AND stock + @q >= 0');
      // a product deleted since then has no stock to put back
      if (!now && !r.rowsAffected[0]) throw new UserError(`Not enough stock of ${i.name} to reopen this order`);
    }
    await tx.request().input('id', id).input('s', status).query('UPDATE dbo.cn_orders SET status=@s WHERE id=@id');
    await tx.commit();
  } catch (e) { await tx.rollback().catch(() => {}); throw e; }
}

// For the shopper's tracking page: needs the order number and the phone it was placed with.
// Leaves out the name and address, so a guess never reveals them.
const phoneKey = s => String(s || '').replace(/\D/g, '').slice(-9);
export async function trackOrder(id, phone) {
  const p = await pool();
  const r = (await p.request().input('id', id).query('SELECT * FROM dbo.cn_orders WHERE id=@id')).recordset[0];
  const o = r && rowToOrder(r), key = phoneKey(phone);
  if (!o || key.length < 7 || phoneKey(o.customer.phone) !== key) return null;
  return withBank({ id: o.id, date: o.date, status: o.status, payment: o.payment, items: o.items, shipping: o.shipping, total: o.total }, await getSettings());
}
// bank details go only to a shopper who still has a bank transfer to make
const withBank = (o, s) => (o.payment === 'Bank transfer' && o.status === 'Pending' && s.bank ? { ...o, bank: s.bank } : o);

// Prices, stock and totals are worked out here on the server, never trusted from the browser.
export async function placeOrder({ lines, customer, payment }) {
  const p = await pool();
  const settings = await getSettings();
  const tx = new sql.Transaction(p);
  await tx.begin(sql.ISOLATION_LEVEL.SERIALIZABLE);
  try {
    const items = [];
    for (const l of lines) {
      const r = (await tx.request().input('id', l.id).query('SELECT * FROM dbo.cn_products WITH (UPDLOCK) WHERE id=@id')).recordset[0];
      if (!r || (!settings.showAC && AC_TYPES.includes(r.type))) throw new UserError('A product in your cart is no longer available');
      const pr = rowToProduct(r);
      if (pr.stock < l.qty) throw new UserError(pr.stock ? `Only ${pr.stock} left of ${pr.name}` : `${pr.name} is sold out`);
      items.push({ id: pr.id, name: pr.name, price: pr.price, qty: l.qty });
      await tx.request().input('id', pr.id).input('q', sql.Int, l.qty).query('UPDATE dbo.cn_products SET stock = stock - @q WHERE id=@id');
    }
    const sub = items.reduce((a, i) => a + i.price * i.qty, 0);
    const shipping = sub === 0 || sub >= settings.freeShipOver ? 0 : settings.shipping;
    const num = (await tx.request().query('SELECT ISNULL(MAX(num), 1000) + 1 n FROM dbo.cn_orders WITH (UPDLOCK)')).recordset[0].n;
    const order = { id: 'ORD-' + num, date: Date.now(), status: 'Pending', customer, payment, items, shipping, total: sub + shipping };
    await insertOrder(tx, order);
    await tx.commit();
    return withBank(order, settings);
  } catch (e) { await tx.rollback().catch(() => {}); throw e; }
}

export async function resetDemo() {
  await seedAll(await pool());
}

export class UserError extends Error {}
