/* Shared data layer. Products, orders and settings now live in the SQL Server
   database: the server puts them in the page as window.__STORE__, and every change
   goes through the /api routes. Only the cart and wishlist stay in this browser. */
/* Departments and the product types in each. Types in 'ac' get tonnage, BTU and the calculator. */
const DEPTS = {
  ac: { label: 'Air conditioners', short: 'ACs', icon: '❄', art: 'split', types: { split: 'Wall split', floor: 'Floor standing', window: 'Window', cassette: 'Ceiling cassette', portable: 'Portable' } },
  electronics: { label: 'Electronics', short: 'Electronics', icon: '📱', art: 'phone', types: { phone: 'Smartphones', laptop: 'Laptops', tv: 'TVs', headphones: 'Headphones', smartwatch: 'Smartwatches', tablet: 'Tablets', console: 'Gaming' } },
  men: { label: 'Men', short: 'Men', icon: '🧔', art: 'menwatch', types: { trimmer: 'Grooming', cologne: 'Fragrance', menwatch: 'Watches', wallet: 'Wallets' } },
  women: { label: 'Women & Beauty', short: 'Women & Beauty', icon: '💄', art: 'hairdryer', types: { lipstick: 'Makeup', skincare: 'Hair removal', perfume: 'Perfume', hairdryer: 'Hair styling' } },
  kids: { label: 'Kids', short: 'Kids', icon: '🧸', art: 'blocks', types: { rccar: 'RC toys', blocks: 'Building sets', teddy: 'Soft toys', schoolbag: 'School' } },
};
// ACs switched off in admin Settings: drop the department from the store front
if (window.__STORE__ && window.__STORE__.hideAC) delete DEPTS.ac;
// On the store front, show only the categories that have products (admin still sees every type)
if (window.__STORE__ && !location.pathname.startsWith('/admin')) {
  const used = new Set((window.__STORE__.products || []).map(p => p.type));
  for (const d of Object.values(DEPTS)) for (const t of Object.keys(d.types)) if (!used.has(t)) delete d.types[t];
}
const DEPT_OF = Object.fromEntries(Object.entries(DEPTS).flatMap(([d, v]) => Object.keys(v.types).map(t => [t, d])));

const DB = (() => {
  const K = { cart: 'cn_cart', wish: 'cn_wish' };
  const boot = window.__STORE__ || { products: [], settings: {} };
  let products = boot.products || [], orders = boot.orders || [], settings = boot.settings || {}, admin = !!boot.admin;

  const read = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; } };
  const changed = () => window.dispatchEvent(new Event('db-change'));
  const write = (k, v) => { localStorage.setItem(k, JSON.stringify(v)); changed(); };
  async function api(method, url, body) {
    const r = await fetch(url, { method, headers: body ? { 'content-type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined, credentials: 'same-origin' });
    const j = await r.json().catch(() => ({}));
    if (r.status === 401 && url.startsWith('/api/admin/') && !url.endsWith('/login')) { admin = false; }
    if (!r.ok) throw new Error(j.error || 'Something went wrong, please try again');
    return j;
  }
  // drop cart lines for products that were removed, and keep quantities within stock
  (() => {
    const c = read(K.cart, []), ok = c.map(l => ({ ...l, qty: Math.min(l.qty, products.find(p => p.id === l.id)?.stock || 0) })).filter(l => l.qty > 0);
    if (JSON.stringify(ok) !== JSON.stringify(c)) localStorage.setItem(K.cart, JSON.stringify(ok));
  })();

  return {
    api,
    products: () => products.slice(),
    product: id => products.find(p => p.id === id),
    async saveProduct(p) {
      const { product } = await api('POST', '/api/admin/products', p);
      const i = products.findIndex(x => x.id === product.id);
      i >= 0 ? (products[i] = product) : products.unshift(product);
      changed(); return product;
    },
    async deleteProduct(id) { await api('DELETE', '/api/admin/products/' + encodeURIComponent(id)); products = products.filter(p => p.id !== id); changed(); },

    cart: () => read(K.cart, []),
    addToCart(id, qty = 1) {
      const c = read(K.cart, []), p = this.product(id); if (!p || p.stock <= 0) return false;
      const line = c.find(l => l.id === id);
      line ? (line.qty = Math.min(p.stock, line.qty + qty)) : c.push({ id, qty: Math.min(qty, p.stock) });
      write(K.cart, c); return true;
    },
    setQty(id, qty) { let c = read(K.cart, []); const l = c.find(x => x.id === id); if (!l) return; l.qty = qty; if (qty <= 0) c = c.filter(x => x.id !== id); write(K.cart, c); },
    clearCart() { write(K.cart, []); },
    cartLines() {
      return read(K.cart, []).map(l => ({ ...l, p: this.product(l.id) })).filter(l => l.p);
    },
    cartTotals() {
      const s = this.settings(), lines = this.cartLines();
      const sub = lines.reduce((a, l) => a + l.p.price * l.qty, 0);
      const ship = sub === 0 || sub >= s.freeShipOver ? 0 : s.shipping;
      return { sub, ship, total: sub + ship, count: lines.reduce((a, l) => a + l.qty, 0) };
    },

    orders: () => orders.slice().sort((a, b) => b.date - a.date),
    async refreshOrders() { const j = await api('GET', '/api/admin/orders'); orders = j.orders; products = j.products; return orders; },
    // the server checks stock and works out prices; throws with a message the shopper can read
    async placeOrder(customer, payment) {
      const lines = this.cartLines(); if (!lines.length) return null;
      const { order } = await api('POST', '/api/orders', { customer, payment, lines: lines.map(l => ({ id: l.id, qty: l.qty })) });
      order.items.forEach(i => { const p = this.product(i.id); if (p) p.stock = Math.max(0, p.stock - i.qty); });
      write(K.cart, []);
      // lets the tracking page open this order without asking again, in this tab only
      try { sessionStorage.setItem('cn_last_order', JSON.stringify({ id: order.id, phone: customer.phone })); } catch {}
      return order;
    },
    trackOrder: async (id, phone) => (await api('POST', '/api/orders/track', { id, phone })).order,
    async setOrderStatus(id, status) { await api('PATCH', '/api/admin/orders/' + encodeURIComponent(id), { status }); const x = orders.find(y => y.id === id); if (x) x.status = status; },

    settings: () => ({ name: 'CoolNest', currency: 'SAR', phone: '', freeShipOver: 0, shipping: 0, ...settings }),
    async saveSettings(s) { settings = (await api('PUT', '/api/admin/settings', s)).settings; changed(); },

    async login(pw) { try { await api('POST', '/api/admin/login', { password: pw }); return true; } catch (e) { this.loginError = e.message; return false; } },
    loggedIn: () => admin,
    async logout() { await api('POST', '/api/admin/logout').catch(() => {}); admin = false; },
    async resetDemo() { await api('POST', '/api/admin/reset'); localStorage.removeItem(K.cart); location.reload(); },

    wish: () => read(K.wish, []),
    toggleWish(id) { const w = read(K.wish, []); const i = w.indexOf(id); i >= 0 ? w.splice(i, 1) : w.push(id); write(K.wish, w); return i < 0; },
    // extra details shown on the shop, filled in from the type when a product does not set them
    hideAC: !!boot.hideAC,
    isAC: p => DEPT_OF[p.type] === 'ac',
    dept: p => DEPT_OF[p.type] || 'ac',
    specs(p) {
      if (!this.isAC(p)) {
        const d = this.dept(p), feats = (p.features && p.features.length) ? p.features : [];
        return {
          features: feats, chips: feats.slice(0, 3), energy: 0, emi: Math.round(p.price / 12),
          warranty: { electronics: '1 year warranty', men: '1 year warranty', women: 'Original product', kids: 'Safety tested' }[d],
          line: DEPTS[d].label + ' · ' + (this.TYPES[p.type] || p.type),
        };
      }
      const btu = Math.round(p.ton * 12000);
      const base = {
        split: { noise: p.inverter ? '19 dB' : '26 dB', features: ['Wi-Fi app control', 'Sleep mode', 'Self clean', 'Turbo cooling'] },
        floor: { noise: '38 dB', features: ['Wide 3D airflow', 'Auto swing', 'Strong throw', 'Timer'] },
        window: { noise: '48 dB', features: ['Simple knobs', 'Washable filter', 'Easy fit', 'Dehumidify'] },
        cassette: { noise: '32 dB', features: ['4-way airflow', 'Ceiling flush', 'Drain pump', 'Remote + wall pad'] },
        portable: { noise: '50 dB', features: ['Wheels', 'Window kit', 'No drilling', 'Fan mode'] },
      }[p.type] || { noise: '-', features: [] };
      return {
        btu, area: Math.round(btu / 560), noise: base.noise, features: p.features || base.features,
        energy: p.energy || (p.inverter ? 5 : 3), warranty: p.warranty || (p.inverter ? '10 yr compressor' : '3 yr compressor'),
        refrigerant: 'R32', power: Math.round(btu / (p.inverter ? 16 : 11)) + ' W',
        emi: Math.round(p.price / 12),
        chips: [btu.toLocaleString() + ' BTU', '~' + Math.round(btu / 560) + ' m²', base.noise],
        line: this.TYPES[p.type] + ' · ' + p.ton + ' ton' + (p.inverter ? ' · Inverter' : ''),
      };
    },
    money(n) { return this.settings().currency + ' ' + Math.round(n).toLocaleString('en-US'); },
    TYPES: Object.fromEntries(Object.values(DEPTS).flatMap(d => Object.entries(d.types))),
    DEPTS,
  };
})();

/* Product pictures drawn in SVG: studio-style renders, one design per AC type.
   view: 'front' (default), 'remote', 'outdoor', 'side'. Size is the height in px. */
const ART_TINT = { split: ['#eaf3ff', '#cfe3ff'], floor: ['#e6faf5', '#c6efe4'], window: ['#f3ecff', '#e0d3ff'], cassette: ['#fff2e8', '#ffdcc2'], portable: ['#eef2f7', '#d9e1ec'] };
Object.assign(ART_TINT, {
  phone: ['#eef2ff', '#d9defe'], laptop: ['#eef2ff', '#d9defe'], tv: ['#eef2ff', '#d9defe'], headphones: ['#eef2ff', '#d9defe'], smartwatch: ['#eef2ff', '#d9defe'], tablet: ['#eef2ff', '#d9defe'], console: ['#eef2ff', '#d9defe'],
  trimmer: ['#f1f5f9', '#dbe3ec'], cologne: ['#f1f5f9', '#dbe3ec'], menwatch: ['#f1f5f9', '#dbe3ec'], wallet: ['#f1f5f9', '#dbe3ec'],
  lipstick: ['#fff1f5', '#ffd6e4'], skincare: ['#fff1f5', '#ffd6e4'], perfume: ['#fff1f5', '#ffd6e4'], hairdryer: ['#fff1f5', '#ffd6e4'],
  rccar: ['#fff8e1', '#ffe4a3'], blocks: ['#fff8e1', '#ffe4a3'], teddy: ['#fff8e1', '#ffe4a3'], schoolbag: ['#fff8e1', '#ffe4a3'],
});
/* Pictures for the non-AC departments. Each gets {u, anim, shadow} and returns SVG for a 400x300 box. */
const ART2 = (() => {
  const fl = (anim, inner) => anim ? `<g><animateTransform attributeName="transform" type="translate" values="0 0;0 -7;0 0" dur="3.4s" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1"/>${inner}</g>` : inner;
  const twinkle = (anim, pts) => anim ? pts.map(([x, y, d]) => `<path d="M${x} ${y - 9} l3 6 l6 3 l-6 3 l-3 6 l-3 -6 l-6 -3 l6 -3z" fill="#fff"><animate attributeName="opacity" values="0;1;0" dur="2s" begin="${d}s" repeatCount="indefinite"/></path>`).join('') : '';
  const brick = (x, y, n, c, c2) => `<rect x="${x}" y="${y}" width="${n * 40}" height="40" rx="6" fill="${c}"/><rect x="${x}" y="${y}" width="${n * 40}" height="10" rx="5" fill="${c2}"/>${Array.from({ length: n }, (_, i) => `<rect x="${x + 8 + i * 40}" y="${y - 9}" width="24" height="12" rx="4" fill="${c}"/><ellipse cx="${x + 20 + i * 40}" cy="${y - 9}" rx="12" ry="4" fill="${c2}"/>`).join('')}`;
  return {
    phone: ({ u, anim, shadow }) => `${shadow(205, 276, 120)}${fl(anim, `<g filter="url(#${u}f)">
      <g transform="rotate(-14 160 150)"><rect x="104" y="40" width="112" height="226" rx="22" fill="#1e293b"/><rect x="120" y="58" width="46" height="60" rx="12" fill="#334155"/><circle cx="134" cy="74" r="9" fill="#0f172a" stroke="#64748b" stroke-width="2"/><circle cx="152" cy="100" r="9" fill="#0f172a" stroke="#64748b" stroke-width="2"/><circle cx="134" cy="102" r="5" fill="#475569"/></g>
      <rect x="196" y="34" width="116" height="236" rx="24" fill="#0f172a"/><rect x="203" y="41" width="102" height="222" rx="18" fill="url(#${u}scr)"/><rect x="238" y="49" width="32" height="9" rx="4.5" fill="#0f172a"/>
      <path d="M203 190 q 50 -46 102 -14 v 69 q0 18 -18 18 h-66 q-18 0 -18 -18z" fill="#ffffff26"/><text x="254" y="112" text-anchor="middle" font-family="Arial" font-size="28" font-weight="700" fill="#fff">9:41</text></g>`)}`,
    laptop: ({ u, anim, shadow }) => `${shadow(200, 262, 165)}${fl(anim, `<g filter="url(#${u}f)"><rect x="92" y="46" width="216" height="146" rx="12" fill="#1e293b"/><rect x="100" y="54" width="200" height="128" rx="6" fill="url(#${u}scr)"/>
      <path d="M100 160 q 70 -56 200 -26 v 48 h-200z" fill="#ffffff22"/><rect x="116" y="70" width="70" height="8" rx="4" fill="#ffffff66"/><rect x="116" y="86" width="110" height="6" rx="3" fill="#ffffff40"/>
      <path d="M60 196 h280 l14 26 q2 8 -8 8 h-312 q-10 0 -8 -8z" fill="url(#${u}s)"/><rect x="172" y="200" width="56" height="6" rx="3" fill="#cbd5e1"/></g>`)}`,
    tv: ({ u, anim, shadow }) => `${shadow(200, 272, 150)}${fl(anim, `<g filter="url(#${u}f)"><rect x="40" y="38" width="320" height="192" rx="10" fill="#0f172a"/><rect x="48" y="46" width="304" height="176" rx="4" fill="url(#${u}scr)"/>
      <circle cx="292" cy="92" r="20" fill="#fde68a"/><path d="M48 222 l84 -76 l52 42 l64 -64 l104 98z" fill="#0f172a66"/><rect x="186" y="230" width="28" height="24" fill="#334155"/><rect x="140" y="252" width="120" height="8" rx="4" fill="#475569"/></g>`)}`,
    headphones: ({ u, anim, shadow }) => `${shadow(200, 272, 120)}${fl(anim, `<g filter="url(#${u}f)"><path d="M112 176 v-36 a88 88 0 0 1 176 0 v36" fill="none" stroke="#1e293b" stroke-width="16" stroke-linecap="round"/>
      <rect x="82" y="150" width="62" height="98" rx="28" fill="url(#${u}d)"/><rect x="256" y="150" width="62" height="98" rx="28" fill="url(#${u}d)"/><rect x="93" y="164" width="40" height="70" rx="20" fill="#334155"/><rect x="267" y="164" width="40" height="70" rx="20" fill="#334155"/>
      <circle cx="113" cy="199" r="6" fill="#5cc8ff"/><circle cx="287" cy="199" r="6" fill="#5cc8ff"/></g>`)}
      ${anim ? [0, 1].map(i => `<path d="M${62 - i * 16} ${172 - i * 10} q-14 ${28 + i * 10} 0 ${56 + i * 20}" fill="none" stroke="#6366f1" stroke-width="4" stroke-linecap="round"><animate attributeName="opacity" values="0;.8;0" dur="1.6s" begin="${i * .4}s" repeatCount="indefinite"/></path><path d="M${338 + i * 16} ${172 - i * 10} q14 ${28 + i * 10} 0 ${56 + i * 20}" fill="none" stroke="#6366f1" stroke-width="4" stroke-linecap="round"><animate attributeName="opacity" values="0;.8;0" dur="1.6s" begin="${i * .4}s" repeatCount="indefinite"/></path>`).join('') : ''}`,
    smartwatch: ({ u, anim, shadow }) => `${shadow(200, 284, 70)}${fl(anim, `<g filter="url(#${u}f)"><rect x="168" y="18" width="64" height="80" rx="16" fill="#334155"/><rect x="168" y="200" width="64" height="80" rx="16" fill="#334155"/>
      <rect x="140" y="80" width="120" height="140" rx="34" fill="#0f172a"/><rect x="150" y="90" width="100" height="120" rx="26" fill="url(#${u}scr)"/><rect x="260" y="122" width="8" height="26" rx="4" fill="#475569"/>
      <text x="200" y="148" text-anchor="middle" font-family="Arial" font-size="28" font-weight="700" fill="#fff">10:08</text><text x="200" y="176" text-anchor="middle" font-family="Arial" font-size="13" fill="#e0f2fe">♥ 72 bpm</text></g>`)}`,
    tablet: ({ u, anim, shadow }) => `${shadow(200, 270, 150)}${fl(anim, `<g filter="url(#${u}f)"><rect x="68" y="40" width="262" height="202" rx="20" fill="#0f172a"/><rect x="78" y="50" width="242" height="182" rx="12" fill="url(#${u}scr)"/>
      ${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${102 + (i % 3) * 70}" y="${76 + Math.floor(i / 3) * 74}" width="52" height="52" rx="14" fill="#ffffff38"/>`).join('')}<rect x="338" y="62" width="10" height="170" rx="5" fill="url(#${u}s)" transform="rotate(8 343 147)"/></g>`)}`,
    console: ({ u, anim, shadow }) => `${shadow(200, 262, 140)}${fl(anim, `<g filter="url(#${u}f)"><path d="M122 104 h156 q52 0 64 62 l12 56 q6 30 -22 34 q-20 2 -34 -24 l-18 -30 h-160 l-18 30 q-14 26 -34 24 q-28 -4 -22 -34 l12 -56 q12 -62 64 -62z" fill="url(#${u}d)"/>
      <circle cx="140" cy="156" r="24" fill="#334155"/><rect x="132" y="141" width="16" height="30" rx="3" fill="#94a3b8"/><rect x="125" y="148" width="30" height="16" rx="3" fill="#94a3b8"/>
      <circle cx="262" cy="140" r="9" fill="#22c55e"/><circle cx="282" cy="158" r="9" fill="#ef4444"/><circle cx="242" cy="158" r="9" fill="#3b82f6"/><circle cx="262" cy="176" r="9" fill="#f59e0b"/>
      <circle cx="176" cy="198" r="15" fill="#1e293b" stroke="#475569" stroke-width="3"/><circle cx="224" cy="198" r="15" fill="#1e293b" stroke="#475569" stroke-width="3"/><rect x="186" y="124" width="28" height="8" rx="4" fill="#5cc8ff"><animate attributeName="opacity" values="1;.4;1" dur="2s" repeatCount="indefinite"/></rect></g>`)}`,
    trimmer: ({ u, anim, shadow }) => `${shadow(200, 284, 60)}${fl(anim, `<g filter="url(#${u}f)" transform="rotate(12 200 150)"><rect x="170" y="26" width="60" height="26" rx="4" fill="#94a3b8"/>${Array.from({ length: 7 }, (_, i) => `<rect x="${173 + i * 8}" y="16" width="4" height="13" fill="#cbd5e1"/>`).join('')}
      <path d="M164 52 h72 l-6 214 q-2 14 -16 14 h-28 q-14 0 -16 -14z" fill="url(#${u}d)"/><rect x="186" y="108" width="28" height="46" rx="14" fill="#334155"/><circle cx="200" cy="123" r="6" fill="#5cc8ff"/><rect x="190" y="200" width="20" height="4" rx="2" fill="#475569"/><rect x="190" y="210" width="20" height="4" rx="2" fill="#475569"/></g>`)}`,
    cologne: ({ u, anim, shadow }) => `${shadow(200, 278, 92)}${fl(anim, `<g filter="url(#${u}f)"><rect x="176" y="28" width="48" height="46" rx="6" fill="url(#${u}gd)"/><rect x="188" y="72" width="24" height="16" fill="#a16207"/>
      <rect x="128" y="86" width="144" height="182" rx="22" fill="url(#${u}d)"/><rect x="140" y="98" width="28" height="158" rx="12" fill="#ffffff17"/><rect x="160" y="150" width="80" height="50" rx="4" fill="url(#${u}gd)"/>
      <text x="200" y="181" text-anchor="middle" font-family="Georgia,serif" font-size="17" font-weight="700" fill="#1e293b">OUD</text></g>`)}${twinkle(anim, [[120, 70, 0], [290, 110, .7], [282, 240, 1.3]])}`,
    menwatch: ({ u, anim, shadow }) => `${shadow(200, 284, 70)}${fl(anim, `<g filter="url(#${u}f)"><rect x="166" y="12" width="68" height="92" rx="10" fill="url(#${u}lt)"/><rect x="166" y="196" width="68" height="94" rx="10" fill="url(#${u}lt)"/>
      <circle cx="200" cy="150" r="74" fill="url(#${u}s)"/><circle cx="200" cy="150" r="62" fill="#0f172a"/>${Array.from({ length: 12 }, (_, i) => `<rect x="198" y="94" width="4" height="${i % 3 ? 7 : 13}" rx="2" fill="#e2e8f0" transform="rotate(${i * 30} 200 150)"/>`).join('')}
      <rect x="197" y="114" width="6" height="38" rx="3" fill="#e2e8f0" transform="rotate(-50 200 150)"/><rect x="198" y="102" width="4" height="50" rx="2" fill="#e2e8f0" transform="rotate(60 200 150)"/>
      <g><rect x="199" y="98" width="2" height="62" fill="#ef4444"/>${anim ? '<animateTransform attributeName="transform" type="rotate" from="0 200 150" to="360 200 150" dur="60s" repeatCount="indefinite"/>' : ''}</g><circle cx="200" cy="150" r="5" fill="#e2e8f0"/><rect x="272" y="142" width="12" height="16" rx="3" fill="#cbd5e1"/></g>`)}`,
    wallet: ({ u, anim, shadow }) => `${shadow(200, 258, 130)}${fl(anim, `<g filter="url(#${u}f)"><rect x="90" y="82" width="220" height="160" rx="18" fill="url(#${u}lt)"/><rect x="104" y="66" width="150" height="40" rx="6" fill="#e2e8f0" transform="rotate(-6 180 86)"/><rect x="112" y="74" width="140" height="40" rx="6" fill="#1f6feb" transform="rotate(4 182 94)"/>
      <path d="M90 122 h220 v100 q0 20 -20 20 h-180 q-20 0 -20 -20z" fill="#78350f"/><rect x="100" y="132" width="200" height="100" rx="12" fill="none" stroke="#b45309" stroke-width="2" stroke-dasharray="6 5"/></g>`)}`,
    lipstick: ({ u, anim, shadow }) => `${shadow(200, 278, 100)}${fl(anim, `<g filter="url(#${u}f)"><g transform="rotate(-10 236 170)"><rect x="210" y="96" width="56" height="172" rx="8" fill="url(#${u}gd)"/><rect x="210" y="150" width="56" height="6" fill="#a16207"/></g>
      <rect x="128" y="150" width="60" height="118" rx="8" fill="url(#${u}gd)"/><rect x="136" y="110" width="44" height="44" fill="#d4a017"/><path d="M140 112 v-46 q0 -14 14 -26 l22 -10 v82z" fill="#be123c"/><path d="M147 104 v-38 q0 -8 8 -18" stroke="#ffffff66" stroke-width="4" fill="none" stroke-linecap="round"/></g>`)}${twinkle(anim, [[110, 60, 0], [300, 80, .8]])}`,
    skincare: ({ u, anim, shadow }) => `${shadow(220, 278, 140)}${fl(anim, `<g filter="url(#${u}f)"><rect x="150" y="38" width="40" height="52" rx="16" fill="#1e293b"/><rect x="160" y="86" width="20" height="14" fill="#cbd5e1"/>
      <rect x="120" y="100" width="100" height="168" rx="18" fill="#f59e0b" opacity=".92"/><rect x="130" y="110" width="18" height="142" rx="8" fill="#ffffff4d"/><rect x="134" y="160" width="72" height="56" rx="6" fill="#fff"/>
      <text x="170" y="186" text-anchor="middle" font-family="Arial" font-size="14" font-weight="800" fill="#b45309">VIT C</text><text x="170" y="204" text-anchor="middle" font-family="Arial" font-size="10" fill="#64748b">SERUM</text>
      <rect x="236" y="192" width="104" height="76" rx="14" fill="#fff"/><rect x="230" y="176" width="116" height="26" rx="8" fill="url(#${u}pk)"/><rect x="252" y="218" width="72" height="22" rx="4" fill="#fde2e4"/></g>`)}${twinkle(anim, [[300, 120, .3], [96, 90, 1]])}`,
    perfume: ({ u, anim, shadow }) => `${shadow(200, 278, 95)}${fl(anim, `<g filter="url(#${u}f)"><path d="M186 38 h28 l6 36 h-40z" fill="url(#${u}gd)"/><rect x="190" y="72" width="20" height="18" fill="#e5e7eb"/>
      <path d="M200 88 l86 40 v100 l-86 40 l-86 -40 v-100z" fill="url(#${u}pk)"/><path d="M200 88 v180 l-86 -40 v-100z" fill="#ffffff33"/><path d="M200 122 l50 24 v60 l-50 24 l-50 -24 v-60z" fill="#ffffff2e"/>
      <text x="200" y="184" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-size="19" fill="#fff">Bloom</text></g>`)}${twinkle(anim, [[110, 80, 0], [300, 70, .6], [306, 230, 1.2], [96, 220, 1.6]])}`,
    hairdryer: ({ u, anim, shadow }) => `${shadow(195, 282, 110)}${fl(anim, `<g filter="url(#${u}f)"><rect x="92" y="70" width="200" height="96" rx="48" fill="url(#${u}pk)"/><rect x="278" y="84" width="40" height="68" rx="12" fill="#9d174d"/>
      <circle cx="134" cy="118" r="32" fill="#fbcfe8"/>${[0, 1, 2, 3].map(i => `<circle cx="134" cy="118" r="${8 + i * 6}" fill="none" stroke="#f9a8d4" stroke-width="2"/>`).join('')}
      <path d="M168 160 h50 l-10 110 q-2 10 -14 10 h-10 q-12 0 -14 -10z" fill="url(#${u}pk)"/><rect x="184" y="186" width="18" height="30" rx="6" fill="#9d174d"/></g>`)}
      ${anim ? [0, 1, 2].map(i => `<path d="M326 ${100 + i * 18} h64" stroke="#f472b6" stroke-width="3" stroke-linecap="round" stroke-dasharray="12 10" opacity=".6"><animate attributeName="stroke-dashoffset" from="44" to="0" dur="${.9 + i * .2}s" repeatCount="indefinite"/></path>`).join('') : ''}`,
    rccar: ({ u, anim, shadow }) => `${shadow(200, 250, 150)}${fl(anim, `<g filter="url(#${u}f)"><path d="M58 202 q0 -30 30 -36 l52 -10 q30 -40 80 -40 h40 q40 0 60 40 l20 6 q20 6 20 30 v14 h-302z" fill="#ef4444"/>
      <path d="M156 154 q22 -28 56 -28 h30 q24 0 40 28z" fill="#bae6fd"/><rect x="232" y="126" width="6" height="30" fill="#ef4444"/><rect x="302" y="162" width="16" height="10" rx="3" fill="#fde047"/><rect x="64" y="180" width="14" height="8" rx="3" fill="#fca5a5"/>
      <text x="200" y="198" text-anchor="middle" font-family="Arial" font-size="22" font-weight="900" font-style="italic" fill="#fff">07</text></g>
      ${[110, 290].map(x => `<circle cx="${x}" cy="216" r="28" fill="#0f172a"/><circle cx="${x}" cy="216" r="13" fill="#94a3b8"/><g>${[0, 60, 120].map(a => `<rect x="${x - 2}" y="205" width="4" height="22" fill="#475569" transform="rotate(${a} ${x} 216)"/>`).join('')}${anim ? `<animateTransform attributeName="transform" type="rotate" from="0 ${x} 216" to="360 ${x} 216" dur=".7s" repeatCount="indefinite"/>` : ''}</g>`).join('')}`)}
      ${anim ? [0, 1, 2].map(i => `<path d="M${40 - i * 6} ${150 + i * 18} h-30" stroke="#f59e0b" stroke-width="4" stroke-linecap="round"><animate attributeName="opacity" values="0;1;0" dur=".8s" begin="${i * .2}s" repeatCount="indefinite"/></path>`).join('') : ''}`,
    blocks: ({ u, anim, shadow }) => `${shadow(200, 270, 130)}${fl(anim, `<g filter="url(#${u}f)">${brick(100, 220, 5, '#ef4444', '#f87171')}${brick(120, 180, 3, '#3b82f6', '#60a5fa')}${brick(260, 180, 1, '#f59e0b', '#fbbf24')}${brick(160, 140, 2, '#22c55e', '#4ade80')}</g>`)}
      <g transform="rotate(-18 320 90)">${brick(300, 80, 1, '#a855f7', '#c084fc')}${anim ? '<animateTransform attributeName="transform" type="rotate" values="-18 320 90;-8 320 90;-18 320 90" dur="2.6s" repeatCount="indefinite"/>' : ''}</g>`,
    teddy: ({ u, anim, shadow }) => `${shadow(200, 290, 100)}${fl(anim, `<g filter="url(#${u}f)"><circle cx="142" cy="66" r="28" fill="#b45309"/><circle cx="258" cy="66" r="28" fill="#b45309"/><circle cx="142" cy="66" r="15" fill="#fcd34d"/><circle cx="258" cy="66" r="15" fill="#fcd34d"/>
      <ellipse cx="200" cy="214" rx="82" ry="66" fill="#b45309"/><ellipse cx="200" cy="224" rx="46" ry="40" fill="#fcd34d"/><circle cx="122" cy="196" r="25" fill="#92400e"/><circle cx="278" cy="196" r="25" fill="#92400e"/><circle cx="150" cy="264" r="24" fill="#92400e"/><circle cx="250" cy="264" r="24" fill="#92400e"/>
      <circle cx="200" cy="108" r="64" fill="#b45309"/><ellipse cx="200" cy="132" rx="30" ry="22" fill="#fcd34d"/><ellipse cx="200" cy="122" rx="10" ry="7" fill="#1e293b"/>
      <g><circle cx="176" cy="94" r="7" fill="#1e293b"/><circle cx="224" cy="94" r="7" fill="#1e293b"/>${anim ? '<animateTransform attributeName="transform" type="scale" values="1 1;1 1;1 .1;1 1" keyTimes="0;.9;.95;1" dur="4s" repeatCount="indefinite" additive="sum"/>' : ''}</g>
      <path d="M190 140 q10 8 20 0" stroke="#1e293b" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M178 172 l22 10 l22 -10 l-6 16 l6 16 l-22 -10 l-22 10 l6 -16z" fill="#ef4444"/></g>`)}`,
    schoolbag: ({ u, anim, shadow }) => `${shadow(200, 284, 110)}${fl(anim, `<g filter="url(#${u}f)"><path d="M170 52 q30 -38 60 0" stroke="#1e3a8a" stroke-width="12" fill="none" stroke-linecap="round"/>
      <rect x="110" y="50" width="180" height="226" rx="44" fill="#2563eb"/><path d="M110 122 q90 -42 180 0 v-28 q0 -44 -44 -44 h-92 q-44 0 -44 44z" fill="#1d4ed8"/>
      <rect x="138" y="172" width="124" height="88" rx="22" fill="#1e40af"/><rect x="150" y="186" width="100" height="8" rx="4" fill="#fde047"/><circle cx="200" cy="228" r="16" fill="#fde047"/><text x="200" y="234" text-anchor="middle" font-size="16" fill="#1e40af">★</text>
      <rect x="88" y="150" width="26" height="92" rx="12" fill="#22c55e"/><rect x="92" y="138" width="18" height="16" rx="4" fill="#16a34a"/></g>`)}`,
  };
})();

// A product's picture: its photo when it has one, else our drawn artwork for its type.
function productPic(p, size = 150, opt = {}) {
  if (!p || !p.image) return productArt(p ? p.type : 'split', size, opt);
  const s = typeof size === 'number' ? size + 'px' : size;
  const src = String(p.image).replace(/"/g, '&quot;'), alt = String(p.name || '').replace(/["<>&]/g, '');
  return `<img class="pphoto" src="${src}" alt="${alt}" loading="lazy" referrerpolicy="no-referrer" draggable="false" style="width:${s};height:${s};object-fit:${opt.fit === 'slice' ? 'cover' : 'contain'};background:#fff;display:block">`;
}
// A picture for a product type (department tiles, banners, menus): a real product photo of that type when there is one.
function typePic(type, size = 150, opt = {}) {
  const p = DB.products().find(p => p.type === type && p.image);
  return p ? productPic(p, size, opt) : productArt(type, size, opt);
}
function productArt(type, size = 150, opt = {}) {
  const u = 'a' + Math.random().toString(36).slice(2, 8), view = opt.view || 'front', anim = opt.anim !== false;
  const [t1, t2] = ART_TINT[type] || ART_TINT.portable;
  const defs = `<defs>
    <radialGradient id="${u}bg" cx="50%" cy="35%" r="75%"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="${t1}"/><stop offset="1" stop-color="${t2}"/></radialGradient>
    <linearGradient id="${u}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#f1f4f8"/><stop offset="1" stop-color="#dfe5ec"/></linearGradient>
    <linearGradient id="${u}s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e6ebf1"/><stop offset=".15" stop-color="#fff"/><stop offset=".85" stop-color="#f6f8fb"/><stop offset="1" stop-color="#d9e0e8"/></linearGradient>
    <linearGradient id="${u}d" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e293b"/><stop offset="1" stop-color="#0f172a"/></linearGradient>
    <linearGradient id="${u}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5cc8ff" stop-opacity=".9"/><stop offset="1" stop-color="#5cc8ff" stop-opacity="0"/></linearGradient>
    <linearGradient id="${u}scr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6366f1"/><stop offset=".55" stop-color="#3b82f6"/><stop offset="1" stop-color="#06b6d4"/></linearGradient>
    <linearGradient id="${u}pk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f9a8d4"/><stop offset="1" stop-color="#db2777"/></linearGradient>
    <linearGradient id="${u}gd" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#a16207"/><stop offset=".45" stop-color="#fde68a"/><stop offset="1" stop-color="#b45309"/></linearGradient>
    <linearGradient id="${u}lt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#92400e"/><stop offset="1" stop-color="#78350f"/></linearGradient>
    <filter id="${u}f" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="10" stdDeviation="12" flood-color="#0b1b33" flood-opacity=".18"/></filter>
  </defs>`;
  const shadow = (cx, cy, rx) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${rx * 0.09}" fill="#0b1b33" opacity=".12"/>`;
  const led = (x, y) => `<rect x="${x}" y="${y}" width="46" height="22" rx="6" fill="url(#${u}d)"/><text x="${x + 23}" y="${y + 16}" text-anchor="middle" font-family="Arial,sans-serif" font-size="14" font-weight="700" fill="#5cc8ff">24°</text>`;
  const air = (x1, x2, y) => anim ? [0, 1, 2].map(i => `<path d="M${x1 + i * 30} ${y} q 40 ${18 + i * 6} ${x2 - x1 - i * 60} 0" fill="none" stroke="#5cc8ff" stroke-width="3" stroke-linecap="round" stroke-dasharray="14 12" opacity=".55"><animate attributeName="stroke-dashoffset" from="52" to="0" dur="${1.4 + i * 0.3}s" repeatCount="indefinite"/></path>`).join('') : '';
  const slats = (x, y, w, n, gap, c = '#cfd8e3') => Array.from({ length: n }, (_, i) => `<rect x="${x}" y="${y + i * gap}" width="${w}" height="3" rx="1.5" fill="${c}"/>`).join('');
  let body = '';
  if (ART2[type]) {
    body = ART2[type]({ u, anim, shadow });
  } else if (view === 'remote') {
    body = `${shadow(200, 272, 70)}<g filter="url(#${u}f)" transform="rotate(-12 200 150)"><rect x="160" y="30" width="80" height="230" rx="32" fill="url(#${u}s)"/>
      <rect x="174" y="52" width="52" height="40" rx="8" fill="url(#${u}d)"/><text x="200" y="79" text-anchor="middle" font-family="Arial" font-size="18" font-weight="700" fill="#5cc8ff">24°</text>
      <circle cx="200" cy="122" r="16" fill="#1f6feb"/><text x="200" y="127" text-anchor="middle" font-family="Arial" font-size="12" font-weight="700" fill="#fff">⏻</text>
      ${[150, 176, 202, 228].map(y => `<rect x="176" y="${y}" width="20" height="14" rx="5" fill="#dfe5ec"/><rect x="204" y="${y}" width="20" height="14" rx="5" fill="#dfe5ec"/>`).join('')}</g>`;
  } else if (view === 'outdoor') {
    body = `${shadow(200, 268, 140)}<g filter="url(#${u}f)"><rect x="70" y="60" width="260" height="200" rx="14" fill="url(#${u}s)"/>
      <circle cx="170" cy="160" r="78" fill="#e9eef4"/><circle cx="170" cy="160" r="70" fill="#334155"/>
      ${[60, 48, 36, 24].map(r => `<circle cx="170" cy="160" r="${r}" fill="none" stroke="#64748b" stroke-width="2"/>`).join('')}
      <g>${anim ? `<animateTransform attributeName="transform" type="rotate" from="0 170 160" to="360 170 160" dur="2.5s" repeatCount="indefinite"/>` : ''}${[0, 120, 240].map(a => `<path d="M170 160 q 30 -40 0 -62 q -14 30 0 62" fill="#94a3b8" transform="rotate(${a} 170 160)"/>`).join('')}</g>
      <circle cx="170" cy="160" r="8" fill="#cbd5e1"/>${slats(270, 90, 44, 12, 12)}<rect x="90" y="252" width="40" height="14" rx="3" fill="#cbd5e1"/><rect x="270" y="252" width="40" height="14" rx="3" fill="#cbd5e1"/></g>`;
  } else if (type === 'split') {
    const tilt = view === 'side' ? 'transform="skewY(-4) translate(0 14)"' : '';
    body = `${shadow(200, 228, 140)}<g filter="url(#${u}f)" ${tilt}><rect x="36" y="78" width="328" height="108" rx="30" fill="url(#${u}b)"/>
      <rect x="36" y="78" width="328" height="30" rx="30" fill="#fff" opacity=".9"/>
      <path d="M58 160 h284 q14 0 14 10 v6 q0 10 -14 10 h-284 q-14 0 -14 -10 v-6 q0 -10 14 -10z" fill="#e3e9f0"/>
      ${slats(70, 166, 260, 3, 6, '#c5cfdb')}${led(296, 118)}<circle cx="70" cy="132" r="4" fill="#22c55e"><animate attributeName="opacity" values="1;.3;1" dur="2s" repeatCount="indefinite"/></circle>
      <rect x="160" y="120" width="80" height="6" rx="3" fill="#e8edf3"/></g>${air(90, 330, 200)}`;
  } else if (type === 'floor') {
    body = `${shadow(200, 284, 80)}<g filter="url(#${u}f)"><rect x="140" y="22" width="120" height="256" rx="26" fill="url(#${u}s)"/>
      <rect x="156" y="44" width="88" height="112" rx="16" fill="#eef2f7"/>${slats(166, 56, 68, 9, 11, '#c5cfdb')}${led(177, 170)}
      <rect x="156" y="206" width="88" height="56" rx="12" fill="#e9eef4"/>${Array.from({ length: 6 }, (_, i) => `<rect x="${164 + i * 13}" y="214" width="6" height="40" rx="3" fill="#d3dbe5"/>`).join('')}</g>
      ${anim ? [0, 1].map(i => `<path d="M${262 + i * 6} ${70 + i * 30} q 50 10 90 ${-6 + i * 12}" fill="none" stroke="#5cc8ff" stroke-width="3" stroke-dasharray="12 10" opacity=".55"><animate attributeName="stroke-dashoffset" from="44" to="0" dur="${1.3 + i * .4}s" repeatCount="indefinite"/></path>`).join('') : ''}`;
  } else if (type === 'window') {
    body = `${shadow(200, 262, 140)}<g filter="url(#${u}f)"><rect x="70" y="62" width="260" height="190" rx="16" fill="url(#${u}s)"/>
      <rect x="86" y="78" width="170" height="158" rx="10" fill="#eef2f7"/>${slats(96, 90, 150, 12, 12, '#c9d2dd')}
      <rect x="268" y="78" width="46" height="158" rx="10" fill="#f6f8fb"/><circle cx="291" cy="108" r="13" fill="#e2e8f0" stroke="#cbd5e1" stroke-width="2"/><rect x="289" y="96" width="4" height="12" rx="2" fill="#64748b"/>
      <circle cx="291" cy="148" r="13" fill="#e2e8f0" stroke="#cbd5e1" stroke-width="2"/><rect x="289" y="148" width="4" height="12" rx="2" fill="#64748b" transform="rotate(50 291 148)"/>
      <rect x="276" y="184" width="30" height="16" rx="4" fill="url(#${u}d)"/><circle cx="291" cy="218" r="4" fill="#22c55e"/></g>${air(110, 250, 270)}`;
  } else if (type === 'cassette') {
    body = `<rect x="0" y="0" width="400" height="44" fill="#f8fafc" opacity=".7"/><g filter="url(#${u}f)"><path d="M90 44 h220 l26 120 q2 12 -10 12 h-252 q-12 0 -10 -12z" fill="url(#${u}b)"/>
      <path d="M120 70 h160 l14 76 h-188z" fill="#e6ebf1"/>${Array.from({ length: 8 }, (_, i) => `<line x1="${128 + i * 20}" y1="74" x2="${118 + i * 23}" y2="142" stroke="#cfd8e3" stroke-width="2"/>`).join('')}
      <rect x="84" y="150" width="232" height="10" rx="5" fill="#d5dde7"/><circle cx="312" cy="62" r="4" fill="#22c55e"/></g>
      ${anim ? [[110, -1], [290, 1]].map(([x, d]) => `<path d="M${x} 180 q ${d * 20} 40 ${d * 60} 70" fill="none" stroke="#5cc8ff" stroke-width="3" stroke-dasharray="12 10" opacity=".55"><animate attributeName="stroke-dashoffset" from="44" to="0" dur="1.5s" repeatCount="indefinite"/></path>`).join('') + `<path d="M200 182 v 70" stroke="#5cc8ff" stroke-width="3" stroke-dasharray="12 10" opacity=".5"><animate attributeName="stroke-dashoffset" from="44" to="0" dur="1.3s" repeatCount="indefinite"/></path>` : ''}`;
  } else {
    body = `${shadow(190, 284, 90)}<path d="M262 120 q 70 0 80 -60" fill="none" stroke="#cbd5e1" stroke-width="22" stroke-linecap="round"/><path d="M262 120 q 70 0 80 -60" fill="none" stroke="#b6c2d1" stroke-width="22" stroke-dasharray="3 6"/>
      <g filter="url(#${u}f)"><rect x="130" y="34" width="134" height="238" rx="30" fill="url(#${u}s)"/><rect x="146" y="50" width="102" height="34" rx="12" fill="url(#${u}d)"/>
      <text x="197" y="73" text-anchor="middle" font-family="Arial" font-size="15" font-weight="700" fill="#5cc8ff">24°</text>
      <rect x="148" y="104" width="98" height="120" rx="14" fill="#eef2f7"/>${slats(158, 116, 78, 9, 11, '#c9d2dd')}</g>
      <circle cx="158" cy="282" r="9" fill="#475569"/><circle cx="236" cy="282" r="9" fill="#475569"/>`;
  }
  return `<svg viewBox="0 0 400 300" width="100%" height="${size}" preserveAspectRatio="xMidYMid ${opt.fit || 'meet'}" role="img" aria-label="${(typeof DB !== 'undefined' && DB.TYPES[type]) || type}">${defs}<rect width="400" height="300" fill="url(#${u}bg)"/>${body}</svg>`;
}
