/* Shared shop UI: header, footer, product card, cart drawer, checkout, quick view, wishlist.
   Used by shop.html and product.html. Needs data.js first. */
const Store = (() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const S = DB.settings(), M = n => DB.money(n);
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const I = {
    search: '<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    heart: '<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.5-9.2C1 8.2 3.4 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.6 0 6 3.7 4.5 7.3C19.5 16.4 12 21 12 21z"/></svg>',
    cart: '<svg width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2.5 3.5h2.7l2.4 11.5h11.2l2.2-8H6.3"/></svg>',
    eye: '<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    user: '<svg width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
  };

  function chrome(active) {
    document.body.insertAdjacentHTML('afterbegin', `
    <div class="topbar"><div class="wrap"><div class="ticker"><div>${Array(2).fill(`${DB.hideAC ? '<span>✨ New arrivals every week</span>' : '<span>❄ Free installation on all inverter splits</span>'}<span>🚚 Free delivery over ${M(S.freeShipOver)}</span><span>💳 Pay cash on delivery or bank transfer</span>${DB.hideAC ? '<span>🛡️ 100% genuine products</span>' : '<span>🛡️ Up to 10 year compressor warranty</span>'}`).join('')}</div></div><span>${esc(S.phone)}</span></div></div>
    <header id="hdr"><div class="wrap head">
      <a class="logo" href="shop.html"><span class="logo-mark">❄</span><span>${esc(S.name)}<small>${DB.hideAC ? 'Tech, beauty & more' : 'Cooling, tech & more'}</small></span></a>
      <form class="search" action="shop.html">${I.search}<input name="q" id="hq" placeholder="${DB.hideAC ? 'Search iPhone, PS5, LEGO, hair dryer…' : 'Search ACs, iPhone, PS5, LEGO…'}" autocomplete="off"></form>
      <div class="hicons">
        <a class="hbtn" href="admin.html" title="Admin">${I.user}<span class="lbl">Admin</span></a>
        <a class="hbtn" href="shop.html?wish=1" title="Wishlist">${I.heart}<span class="badge red" id="wishCount">0</span></a>
        <button class="hbtn cart" id="openCart">${I.cart}<span class="lbl">Cart</span><span class="badge" id="badge">0</span></button>
      </div></div>
      <nav class="cats"><div class="wrap">
        <a href="shop.html" class="${active === 'all' ? 'on' : ''}">All</a>
        ${Object.entries(DB.DEPTS).map(([k, v]) => `<a href="shop.html?dept=${k}" data-mega="${k}" class="${active === k ? 'on' : ''}">${v.icon} ${v.short} <span class="caret">▾</span></a>`).join('')}
        ${DB.hideAC ? '' : '<a href="index.html">AC size calculator</a>'}<a href="shop.html?sale=1" class="sp">🔥 Deals</a>
      </div></nav>
      <div class="mega" id="mega"><div class="wrap mega-in" id="megaIn"></div></div>
    </header>`);
    document.body.insertAdjacentHTML('beforeend', `
    <footer><div class="wrap"><div class="fgrid">
      <div><div class="logo" style="color:#fff"><span class="logo-mark">❄</span><span>${esc(S.name)}<small style="color:#94a3b8">${DB.hideAC ? 'Tech, beauty & more' : 'Cooling, tech & more'}</small></span></div><p style="margin-top:14px;max-width:320px">${DB.hideAC ? 'Electronics, fashion, beauty and toys' : 'Air conditioners, electronics, beauty and toys'} with fast delivery. Demo store with placeholder branding and sample products.</p></div>
      <div><h5>Shop</h5><ul>${Object.entries(DB.DEPTS).map(([k, v]) => `<li><a href="shop.html?dept=${k}">${v.label}</a></li>`).join('')}</ul></div>
      <div><h5>Help</h5><ul>${DB.hideAC ? '' : '<li><a href="index.html">AC size calculator</a></li><li><a href="#">Installation</a></li>'}<li><a href="#">Warranty</a></li><li><a href="#">Returns</a></li></ul></div>
      <div><h5>Get deals first</h5><p>Seasonal offers, once a month.</p><form class="news" onsubmit="event.preventDefault();Store.toast('✓ Subscribed (demo)');this.reset()"><input type="email" required placeholder="Your email"><button>Join</button></form><p style="margin-top:14px">${esc(S.phone)}</p></div>
    </div><div class="copy"><span>© 2026 ${esc(S.name)} (demo)</span><span>Cash on delivery · Bank transfer</span></div></div></footer>
    <div class="veil" id="veil"></div>
    <aside class="drawer" id="drawer"><div class="dh"><h3>Your cart</h3><button class="x" data-close>✕</button></div><div class="lines" id="lines"></div>
      <div class="df"><div class="ship-note" id="shipNote"></div><div class="prog"><i id="shipProg"></i></div>
      <div class="row"><span>Subtotal</span><b id="sub"></b></div><div class="row"><span>Delivery</span><b id="ship"></b></div>
      <div class="row t"><span>Total</span><span id="tot"></span></div><button class="btn pri" style="width:100%;margin-top:12px" id="checkout">Checkout →</button></div></aside>
    <div class="modal" id="modal"></div><div class="toast" id="toast"></div>
    <nav class="mbar"><a href="shop.html">🏠<span>Home</span></a><a href="shop.html#catGrid">🗂️<span>Departments</span></a><a href="shop.html?wish=1">♡<span>Wishlist</span></a><button id="mCart">🛒<span>Cart</span><b id="mBadge">0</b></button><a href="admin.html">👤<span>Account</span></a></nav>`);
    $('#mCart').onclick = openCart;
    mega();
    if (new URLSearchParams(location.search).get('q')) $('#hq').value = new URLSearchParams(location.search).get('q');
    addEventListener('scroll', () => $('#hdr').classList.toggle('scrolled', scrollY > 8));
    $('#openCart').onclick = openCart;
    $('#veil').onclick = close; document.addEventListener('keydown', e => e.key === 'Escape' && close());
    $('#lines').addEventListener('click', e => {
      const q = e.target.closest('[data-q]'); if (q) { const l = DB.cart().find(x => x.id === q.dataset.q), p = DB.product(q.dataset.q); DB.setQty(l.id, Math.min(p.stock, l.qty + +q.dataset.d)); }
      const r = e.target.closest('[data-rm]'); if (r) DB.setQty(r.dataset.rm, 0);
    });
    $('#checkout').onclick = checkout;
    addEventListener('db-change', counts); addEventListener('storage', counts); counts();
    // one click handler for every card on any page
    document.addEventListener('click', e => {
      if (e.target.closest('[data-close]')) return close();
      const a = e.target.closest('[data-add]'); if (a) { e.preventDefault(); return add(a.dataset.add, a); }
      const w = e.target.closest('[data-wish]'); if (w) { e.preventDefault(); const on = DB.toggleWish(w.dataset.wish); $$(`[data-wish="${w.dataset.wish}"]`).forEach(b => b.classList.toggle('on', on)); return toast(on ? '♥ Saved to wishlist' : 'Removed from wishlist'); }
      const v = e.target.closest('[data-quick]'); if (v) { e.preventDefault(); return quick(v.dataset.quick); }
    });
    tilt3d();
    const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { threshold: .12 });
    $$('.reveal').forEach(el => io.observe(el)); Store._io = io;
  }

  /* mega menu: hover a department to see its categories and a top pick */
  function mega() {
    const box = $('#mega'), inner = $('#megaIn'); let t;
    const show = k => {
      const d = DB.DEPTS[k], ps = DB.products().filter(p => DB.dept(p) === k);
      const top = ps.filter(p => p.stock > 0).sort((a, b) => (b.rating || 0) - (a.rating || 0))[0];
      inner.innerHTML = `<div class="mega-cats">${Object.entries(d.types).map(([tk, tl]) => `<a href="shop.html?type=${tk}" class="mc"><span class="mi">${productArt(tk, 56, { anim: false, fit: 'slice' })}</span><span><b>${tl}</b><small>${ps.filter(p => p.type === tk).length} items</small></span></a>`).join('')}</div>
        ${top ? `<a class="mega-top" href="product.html?id=${top.id}"><span class="mt-art">${productPic(top, '100%')}</span><small>Top pick in ${d.label}</small><b>${esc(top.name)}</b><span>${M(top.price)}</span></a>` : ''}
        <a class="mega-all" href="shop.html?dept=${k}">See all ${d.label} →</a>`;
      box.classList.add('show');
    };
    $$('[data-mega]').forEach(a => a.addEventListener('mouseenter', () => { if (matchMedia('(hover: none)').matches) return; clearTimeout(t); t = setTimeout(() => show(a.dataset.mega), 120); }));
    const hide = () => { clearTimeout(t); t = setTimeout(() => box.classList.remove('show'), 160); };
    $$('[data-mega]').forEach(a => a.addEventListener('mouseleave', hide));
    box.addEventListener('mouseenter', () => clearTimeout(t)); box.addEventListener('mouseleave', hide);
  }

  /* 3D tilt: product cards lean toward the pointer, with a light glare */
  function tilt3d() {
    if (matchMedia('(hover: none)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.addEventListener('pointermove', e => {
      const c = e.target.closest && e.target.closest('.pc');
      if (Store._tilt && Store._tilt !== c) { Store._tilt.style.removeProperty('--rx'); Store._tilt.style.removeProperty('--ry'); Store._tilt.classList.remove('tilting'); }
      Store._tilt = c; if (!c) return;
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.classList.add('tilting');
      c.style.setProperty('--rx', ((0.5 - y) * 10).toFixed(2) + 'deg'); c.style.setProperty('--ry', ((x - 0.5) * 12).toFixed(2) + 'deg');
      c.style.setProperty('--gx', (x * 100).toFixed(1) + '%'); c.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
    }, { passive: true });
  }

  function counts() {
    const t = DB.cartTotals(); $('#badge').textContent = t.count; if ($('#mBadge')) $('#mBadge').textContent = t.count; $('#wishCount').textContent = DB.wish().length;
    $('#wishCount').style.display = DB.wish().length ? '' : 'none'; drawCart();
  }
  const stars = r => { const f = Math.round(r); return '★'.repeat(f) + '☆'.repeat(5 - f); };
  const energy = n => `<span class="energy" title="${n} of 5 energy rating">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? 'f' : ''}"></i>`).join('')}&nbsp;${n}★ energy</span>`;
  const reviews = p => 20 + (p.id.charCodeAt(p.id.length - 1) * 7) % 180;

  function card(p, i = 0) {
    const sp = DB.specs(p), off = p.oldPrice > p.price ? Math.round((1 - p.price / p.oldPrice) * 100) : 0, wished = DB.wish().includes(p.id);
    return `<article class="pc" style="animation-delay:${Math.min(i, 12) * 45}ms">
      <div class="flags">${off ? `<span class="flag sale">-${off}%</span>` : ''}${p.inverter ? '<span class="flag">Inverter</span>' : ''}${p.stock === 0 ? '<span class="flag out">Sold out</span>' : ''}</div><i class="glare"></i>
      <div class="acts"><button class="ab ${wished ? 'on' : ''}" data-wish="${p.id}" aria-label="Save">${I.heart}</button><button class="ab qv" data-quick="${p.id}" aria-label="Quick view">${I.eye}</button></div>
      <a class="pic" href="product.html?id=${p.id}">${productPic(p, '100%', { anim: false })}</a>
      <div class="b">
        <div class="cat"><span>${DB.isAC(p) ? `${DB.TYPES[p.type]} · ${p.ton} ton` : DB.TYPES[p.type] || p.type}</span>${sp.energy ? energy(sp.energy).replace(/&nbsp;.*energy/, '') : ''}</div>
        <h3><a href="product.html?id=${p.id}">${esc(p.name)}</a></h3>
        <div class="rate"><span class="stars">${stars(p.rating || 4)}</span>${(p.rating || 4).toFixed(1)} (${reviews(p)})</div>
        <div class="chipsx">${sp.chips.map(c => `<span>${esc(c)}</span>`).join('')}</div>
        <div class="pr"><b>${M(p.price)}</b>${off ? `<s>${M(p.oldPrice)}</s><span class="save">Save ${M(p.oldPrice - p.price)}</span>` : ''}</div>
        <div class="emi">or ${M(sp.emi)}/month for 12 months</div>
        ${p.stock > 0 && p.stock < 5 ? `<div class="stocktxt">Only ${p.stock} left</div><div class="stockbar"><i style="width:${p.stock * 20}%"></i></div>` : ''}
        <button class="addbtn" data-add="${p.id}" ${p.stock === 0 ? 'disabled' : ''}>${p.stock === 0 ? 'Out of stock' : I.cart + ' Add to cart'}</button>
      </div></article>`;
  }

  function add(id, btn, qty = 1) {
    if (!DB.addToCart(id, qty)) return toast('Sorry, this one is out of stock');
    const p = DB.product(id), r = btn.getBoundingClientRect(), c = $('#openCart').getBoundingClientRect(), f = document.createElement('div');
    f.className = 'fly'; f.innerHTML = productPic(p, 45, { anim: false, fit: 'slice' });
    Object.assign(f.style, { left: r.left + r.width / 2 - 30 + 'px', top: r.top - 10 + 'px' }); document.body.appendChild(f);
    requestAnimationFrame(() => requestAnimationFrame(() => Object.assign(f.style, { left: c.left + c.width / 2 - 30 + 'px', top: c.top + 'px', transform: 'scale(.35)', opacity: '.5' })));
    setTimeout(() => { f.remove(); const b = $('#openCart'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }, 760);
    if (btn.classList.contains('addbtn')) { const h = btn.innerHTML; btn.classList.add('done'); btn.innerHTML = '✓ Added'; setTimeout(() => { btn.classList.remove('done'); btn.innerHTML = h; }, 1400); }
    toast('✓ ' + p.name + ' added');
  }

  function openCart() { drawCart(); $('#drawer').classList.add('show'); $('#veil').classList.add('show'); }
  function drawCart() {
    const L = DB.cartLines(), t = DB.cartTotals();
    $('#lines').innerHTML = L.length ? L.map(l => `<div class="line"><a class="th" href="product.html?id=${l.id}">${productPic(l.p, 58, { anim: false, fit: 'slice' })}</a><div><h5>${esc(l.p.name)}</h5><small>${M(l.p.price)} each</small><br>
      <div class="qty"><button data-q="${l.id}" data-d="-1">−</button><span>${l.qty}</span><button data-q="${l.id}" data-d="1">+</button></div></div>
      <div style="text-align:right"><b>${M(l.p.price * l.qty)}</b><br><button class="rm" data-rm="${l.id}">Remove</button></div></div>`).join('')
      : `<div class="cempty"><div>🛒</div><b>Your cart is empty</b><p>${DB.hideAC ? '<a href="shop.html#flash" style="color:var(--blue);font-weight:700">See today’s deals</a>' : 'Find the right size with our <a href="index.html" style="color:var(--blue);font-weight:700">calculator</a>.'}</p></div>`;
    $('#sub').textContent = M(t.sub); $('#ship').textContent = t.ship ? M(t.ship) : 'Free'; $('#tot').textContent = M(t.total);
    const left = S.freeShipOver - t.sub;
    $('#shipNote').innerHTML = !t.sub ? '' : left > 0 ? `Add <b>${M(left)}</b> more for free delivery` : '🎉 You get <b>free delivery</b>';
    $('#shipProg').style.width = Math.min(100, t.sub / S.freeShipOver * 100) + '%';
    $('#checkout').disabled = !L.length;
  }
  function modal(h) { $('#modal').innerHTML = h; $('#modal').classList.add('show'); $('#veil').classList.add('show'); }
  function close() { ['#modal', '#drawer', '#veil'].forEach(s => $(s).classList.remove('show')); document.dispatchEvent(new Event('store-close')); }

  function quick(id) {
    const p = DB.product(id), sp = DB.specs(p);
    modal(`<div style="display:grid;grid-template-columns:1.1fr 1fr"><div style="aspect-ratio:4/3">${productPic(p, '100%')}</div>
      <div style="padding:26px;display:grid;gap:10px;align-content:start"><button class="x" data-close style="justify-self:end">✕</button>
      <span style="color:var(--muted);font-size:13px;font-weight:600">${esc(sp.line)}</span>
      <h3 style="font-size:22px;line-height:1.25">${esc(p.name)}</h3><div class="rate"><span class="stars">${stars(p.rating || 4)}</span>${(p.rating || 4).toFixed(1)}</div>
      <p style="color:var(--muted);font-size:14px">${esc(p.desc)}</p>
      <div class="chipsx">${sp.features.map(f => `<span>✓ ${esc(f)}</span>`).join('')}</div>
      <div class="pr"><b style="font-size:26px">${M(p.price)}</b>${p.oldPrice > p.price ? `<s>${M(p.oldPrice)}</s>` : ''}</div>
      <div style="display:flex;gap:10px"><button class="btn pri" style="flex:1" data-add="${p.id}" ${p.stock === 0 ? 'disabled' : ''}>Add to cart</button><a class="btn out" href="product.html?id=${p.id}">Details</a></div></div></div>`);
  }

  function checkout() {
    const t = DB.cartTotals(), L = DB.cartLines(); $('#drawer').classList.remove('show');
    modal(`<form class="form" id="co"><div style="display:flex;justify-content:space-between;align-items:center"><h3>Checkout</h3><button type="button" class="x" data-close>✕</button></div>
      <div class="summary">${L.map(l => `<div class="row"><span>${l.qty} × ${esc(l.p.name)}</span><b>${M(l.p.price * l.qty)}</b></div>`).join('')}<div class="row"><span>Delivery</span><b>${t.ship ? M(t.ship) : 'Free'}</b></div></div>
      <div class="two"><label>Full name<input name="name" required autocomplete="name"></label><label>Phone<input name="phone" required pattern="[0-9\\s+]{7,}" title="Phone number, at least 7 digits" autocomplete="tel"></label></div>
      <div class="two"><label>City<input name="city" required></label><label>Area / block<input name="area"></label></div>
      <label>Full address<textarea name="address" rows="2" required></textarea></label>
      <div><div style="font-size:13px;font-weight:600;margin-bottom:6px">Payment</div><div class="pay"><label><input type="radio" name="pay" value="Cash on delivery" checked> 💵 Cash on delivery</label><label><input type="radio" name="pay" value="Bank transfer"> 🏦 Bank transfer</label></div></div>
      <label>Notes (optional)<input name="notes" placeholder="Best time to install, floor number, etc."></label>
      <div class="row t"><span>Total to pay</span><span>${M(t.total)}</span></div><button class="btn pri">Place order</button></form>`);
    $('#co').onsubmit = async e => {
      e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)), btn = e.target.querySelector('button.pri');
      btn.disabled = true; btn.textContent = 'Placing order…';
      let o;
      try { o = await DB.placeOrder({ name: d.name, phone: d.phone, city: d.city, address: [d.address, d.area].filter(Boolean).join(', '), notes: d.notes }, d.pay); }
      catch (err) { btn.disabled = false; btn.textContent = 'Place order'; return toast(err.message); }
      if (!o) return toast('Your cart is empty');
      modal(`<div class="done"><div class="tick">✓</div><h3 style="font-size:24px">Order placed!</h3><p style="color:var(--muted);margin:10px auto 22px;max-width:440px">Order <b>${o.id}</b> for ${M(o.total)} is confirmed. We will call ${esc(o.customer.phone)} to set a delivery and installation time.</p><button class="btn pri" data-close>Continue shopping</button></div>`);
      document.dispatchEvent(new Event('order-placed'));
    };
  }
  function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2000); }

  return { chrome, card, add, quick, toast, modal, close, stars, energy, reviews, esc, I, $, $$ };
})();
