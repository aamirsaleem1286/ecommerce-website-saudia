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

  // line icons, one per department / feature
  const PATHS = {
    ac: 'M3 6h18v7H3zM7 10h10M7 17c0 2-2 1.500-2 3M12 17v3M17 17c0 2 2 1.500 2 3', electronics: 'M7 2.500h10v19H7zM11 18.500h2', men: 'M8 8a5.700 5.700 0 0 1 8 0M8 16a5.700 5.700 0 0 0 8 0M9 7l.6-4h4.800l.6 4M9 17l.6 4h4.800l.6-4M18 12a6 6 0 1 1-12 0 6 6 0 0 1 12 0zM12 9.500V12l1.500 1',
    women: 'M12 3l1.900 5.100L19 10l-5.100 1.900L12 17l-1.900-5.100L5 10l5.100-1.900zM19 16v5M16.500 18.500h5', kids: 'M4 9h16v11H4zM6.500 9V5.500h4V9M13.500 9V5.500h4V9', tag: 'M3 12.500V4h8.500l9 9-8.500 8.500zM7.500 8.500h.01', truck: 'M2 6h12v11H2zM14 10h4l4 4v3h-8M8 19a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM20 19a2 2 0 1 1-4 0 2 2 0 0 1 4 0z',
    shield: 'M12 3l8 3v6c0 5-3.500 7.800-8 9-4.500-1.200-8-4-8-9V6zM8.500 12l2.500 2.500 4.500-4.500', cash: 'M2.500 6h19v12h-19zM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM6 9v.01M18 15v.01', back: 'M4 9h10a6 6 0 0 1 0 12H8M4 9l4.500-4.500M4 9l4.500 4.500', phone: 'M5 3h4l2 5-2.500 1.500a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z',
    chat: 'M4 20l1.300-4A8.500 8.500 0 1 1 8.500 19zM8.500 11h7M8.500 14h4', home: 'M3 11l9-8 9 8M5.500 9.500V20h13V9.500', menu: 'M4 6h16M4 12h16M4 18h16', down: 'M6 9l6 6 6-6', up: 'M6 15l6-6 6 6', left: 'M15 5l-7 7 7 7', right: 'M9 5l7 7-7 7', bolt: 'M13 2L5 13.500h6L10 22l8.500-12H12z', tool: 'M14.500 6.500a4 4 0 0 1 5-3L17 6l1 2 2 .5 1.500-2.500a4 4 0 0 1-5.500 5L8 19.500a2 2 0 0 1-3-3L13.500 8a4 4 0 0 1 1-1.500z',
  };
  const ico = (k, c = '') => `<svg class="svgi ${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${PATHS[k] || PATHS.tag}"/></svg>`;
  // our own snowflake mark: six arms that draw themselves in, then turn slowly
  const FLAKE = `<span class="logo-mark"><svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g>${[0, 1, 2, 3, 4, 5].map(n => `<path style="--n:${n}" transform="rotate(${n * 60} 20 20)" d="M20 20V5M15.500 8.500L20 13l4.500-4.500"/>`).join('')}</g></svg></span>`;
  // the settings hold a row of zeros until a real number is entered
  const realPhone = /[1-9]/.test(S.phone || '') ? S.phone : '', digits = realPhone.replace(/\D/g, '');
  const brand = p => (/^(American Tourister)/.exec(p.name) || [p.name.split(' ')[0]])[0];

  function chrome(active) {
    const tag = DB.hideAC ? 'Tech, beauty & more' : 'Cooling, tech & more', params = new URLSearchParams(location.search);
    document.body.insertAdjacentHTML('afterbegin', `
    <div class="topbar"><div class="wrap"><div class="tl"><span><i class="live"></i>Free delivery over ${M(S.freeShipOver)}</span><span>Cash on delivery or bank transfer</span></div>
      <div class="tr2">${realPhone ? `<a href="tel:+${digits}">${esc(realPhone)}</a>` : ''}<a href="track.html">Track order</a><a class="adm" href="admin.html">Admin</a></div></div></div>
    <header id="hdr"><div class="wrap head">
      <button class="menu" data-allcat aria-label="Categories">${ico('menu')}</button>
      <a class="logo" href="shop.html">${FLAKE}<span>${esc(S.name)}<small>${tag}</small></span></a>
      <form class="search" action="shop.html"><select id="hdept" aria-label="Department"><option value="">All categories</option>${Object.entries(DB.DEPTS).map(([k, v]) => `<option value="${k}" ${active === k ? 'selected' : ''}>${v.label}</option>`).join('')}</select>${I.search}<input name="q" id="hq" aria-label="Search products" placeholder="${DB.hideAC ? 'Search iPhone, PS5, LEGO, hair dryer…' : 'Search ACs, iPhone, PS5, LEGO…'}" autocomplete="off"><button>Search <i>→</i></button></form>
      <div class="hicons">
        <a class="hbtn" href="shop.html?wish=1" aria-label="Wishlist">${I.heart}<span class="badge" id="wishCount">0</span></a>
        <button class="hbtn cart" id="openCart" aria-label="Open cart">${I.cart}<span class="lbl"><small>Cart · <span id="badge">0</span></small><span id="cartTot"></span></span></button>
      </div></div>
      <nav class="cats"><div class="wrap">
        <button class="allcat" data-allcat>${ico('menu')} All categories ${ico('down', 'caret')}</button>
        <a href="shop.html" class="${active === 'all' ? 'on' : ''}">Home</a>
        ${Object.entries(DB.DEPTS).map(([k, v]) => `<a href="shop.html?dept=${k}" data-mega="${k}" class="${active === k ? 'on' : ''}">${v.short}</a>`).join('')}
        ${DB.hideAC ? '' : `<a href="index.html" class="${active === 'calc' ? 'on' : ''}">AC calculator</a>`}<a href="shop.html?sale=1">Deals</a><a href="shop.html#faq">FAQ</a>
      </div></nav>
      <div class="mega" id="mega"><div class="wrap mega-in" id="megaIn"></div></div>
    </header>`);
    document.body.insertAdjacentHTML('beforeend', `
    <footer><div class="wrap"><div class="fgrid">
      <div><div class="logo">${FLAKE}<span>${esc(S.name)}<small>${tag}</small></span></div><p style="margin-top:18px;max-width:330px">${DB.hideAC ? 'Electronics, fashion, beauty and toys' : 'Air conditioners, electronics, beauty and toys'} with fast delivery. Demo store with placeholder branding and sample products.</p></div>
      <div><h5>Shop</h5><ul>${Object.entries(DB.DEPTS).map(([k, v]) => `<li><a href="shop.html?dept=${k}">${v.label}</a></li>`).join('')}<li><a href="shop.html?sale=1">Deals</a></li></ul></div>
      <div><h5>Help</h5><ul>${DB.hideAC ? '' : '<li><a href="index.html">AC size calculator</a></li><li><a href="#">Installation</a></li>'}<li><a href="track.html">Track your order</a></li><li><a href="shop.html#faq">FAQ, warranty and returns</a></li><li><a href="admin.html">Admin</a></li></ul></div>
      <div><h5>Get deals first</h5><p>Seasonal offers, once a month.</p><form class="news" onsubmit="event.preventDefault();Store.toast('✓ Subscribed (demo)');this.reset()"><input type="email" required aria-label="Your email" placeholder="Your email"><button>Join</button></form>${realPhone ? `<p style="margin-top:14px">${esc(realPhone)}</p>` : ''}</div>
    </div><div class="copy"><span>© 2026 ${esc(S.name)} (demo)</span><span>Cash on delivery · Bank transfer</span></div></div></footer>
    <div class="fab" id="fab"><div class="fm" id="fabMenu"><button style="--n:3" data-up>${ico('up')}Back to top</button><a style="--n:2" href="shop.html?sale=1">${ico('tag')}Deals</a><a style="--n:1" href="shop.html#faq">${ico('chat')}FAQ</a><button style="--n:0" data-cart>${I.cart}My cart</button></div>
      <button class="plus" id="fabBtn" aria-label="Quick menu" aria-expanded="false" aria-controls="fabMenu"><span>+</span></button>${realPhone ? `<a class="wa" href="https://wa.me/${digits}" target="_blank" rel="noopener" aria-label="Chat on WhatsApp">${ico('chat')}</a><a class="call" href="tel:+${digits}"><i>${ico('phone')}</i><span><small>Call us now</small>${esc(realPhone)}</span></a>` : ''}</div>
    <div class="veil" id="veil"></div>
    <aside class="drawer" id="drawer"><div class="dh"><h3>Your cart</h3><button class="x" data-close aria-label="Close">✕</button></div><div class="lines" id="lines"></div>
      <div class="df"><div class="ship-note" id="shipNote"></div><div class="prog"><i id="shipProg"></i></div>
      <div class="row"><span>Subtotal</span><b id="sub"></b></div><div class="row"><span>Delivery</span><b id="ship"></b></div>
      <div class="row t"><span>Total</span><span id="tot"></span></div><button class="btn pri" style="width:100%;margin-top:12px" id="checkout">Checkout →</button></div></aside>
    <div class="modal" id="modal"></div><div class="toast" id="toast" role="status"></div>
    <nav class="mbar"><a class="${active === 'all' ? 'act' : ''}" href="shop.html">${ico('home')}Home</a><button data-allcat>${ico('menu')}Menu</button><a class="mid" href="shop.html?sale=1"><i>${ico('bolt')}</i>Deals</a><a href="shop.html?wish=1">${I.heart}Wishlist</a><button id="mCart">${I.cart}Cart<b id="mBadge">0</b></button></nav>`);
    // away from the shop page the department picker travels with the search
    $('.search').addEventListener('submit', e => { if (e.defaultPrevented) return; const d = $('#hdept').value; if (d) $('#hdept').name = 'dept'; });
    $('#mCart').onclick = openCart;
    const fab = $('#fab'), fabSet = on => { fab.classList.toggle('open', on); $('#fabBtn').setAttribute('aria-expanded', on); };
    document.addEventListener('click', e => {
      if (e.target.closest('#fabBtn')) return fabSet(!fab.classList.contains('open'));
      if (e.target.closest('[data-up]')) scrollTo({ top: 0, behavior: 'smooth' });
      if (e.target.closest('[data-cart]')) openCart();
      fabSet(false);
    });
    mega();
    if (params.get('q')) $('#hq').value = params.get('q');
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
      const b = e.target.closest('[data-buy]'); if (b) { e.preventDefault(); if (DB.addToCart(b.dataset.buy)) openCart(); else toast('Sorry, this one is out of stock'); return; }
      const v = e.target.closest('[data-quick]'); if (v) { e.preventDefault(); return quick(v.dataset.quick); }
    });
    const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { rootMargin: '0px 0px -8% 0px' });
    $$('.reveal,.stag').forEach(el => io.observe(el)); Store._io = io;
  }

  /* mega menu: hover a department to see its categories and a top pick */
  function mega() {
    const box = $('#mega'), inner = $('#megaIn'); let t;
    const card = (tk, tl, n) => `<a href="shop.html?type=${tk}" class="mc"><span class="mi">${typePic(tk, '100%', { anim: false })}</span><span><b>${tl}</b><small>${n} ${n === 1 ? 'item' : 'items'}</small></span></a>`;
    const all = () => {
      const ps = DB.products();
      inner.innerHTML = `<div class="mega-cats" style="grid-column:1/-1">${Object.values(DB.DEPTS).flatMap(d => Object.entries(d.types)).map(([tk, tl]) => card(tk, tl, ps.filter(p => p.type === tk).length)).join('')}</div>`;
    };
    $$('[data-allcat]').forEach(b => b.onclick = () => {
      clearTimeout(t); if (box.dataset.all && box.classList.contains('show')) return box.classList.remove('show');
      all(); box.dataset.all = 1; box.classList.add('show');
    });
    document.addEventListener('click', e => { if (!e.target.closest('#mega,[data-allcat],[data-mega]')) box.classList.remove('show'); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') box.classList.remove('show'); });
    new MutationObserver(() => $$('[data-allcat]').forEach(b => { const on = !!box.dataset.all && box.classList.contains('show'); b.classList.toggle('open', on); b.setAttribute('aria-expanded', on); })).observe(box, { attributes: true });
    const show = k => {
      delete box.dataset.all;
      const d = DB.DEPTS[k], ps = DB.products().filter(p => DB.dept(p) === k);
      const top = ps.filter(p => p.stock > 0).sort((a, b) => (b.rating || 0) - (a.rating || 0))[0];
      inner.innerHTML = `<div class="mega-cats">${Object.entries(d.types).map(([tk, tl]) => card(tk, tl, ps.filter(p => p.type === tk).length)).join('')}</div>
        ${top ? `<a class="mega-top" href="product.html?id=${top.id}"><span class="mt-art">${productPic(top, '100%')}</span><small>Top pick in ${d.label}</small><b>${esc(top.name)}</b><span>${M(top.price)}</span></a>` : ''}
        <a class="mega-all" href="shop.html?dept=${k}">See all ${d.label} →</a>`;
      box.classList.add('show');
    };
    $$('[data-mega]').forEach(a => a.addEventListener('mouseenter', () => { if (matchMedia('(hover: none)').matches) return; clearTimeout(t); t = setTimeout(() => show(a.dataset.mega), 120); }));
    const hide = () => { clearTimeout(t); t = setTimeout(() => box.classList.remove('show'), 160); };
    $$('[data-mega]').forEach(a => a.addEventListener('mouseleave', hide));
    box.addEventListener('mouseenter', () => clearTimeout(t)); box.addEventListener('mouseleave', hide);
  }

  function counts() {
    const t = DB.cartTotals(); $('#badge').textContent = t.count; $('#cartTot').textContent = M(t.sub); if ($('#mBadge')) $('#mBadge').textContent = t.count; $('#wishCount').textContent = DB.wish().length;
    $('#wishCount').style.display = DB.wish().length ? '' : 'none'; drawCart();
  }
  const stars = r => { const f = Math.round(r); return '★'.repeat(f) + '☆'.repeat(5 - f); };
  const energy = n => `<span class="energy" title="${n} of 5 energy rating">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? 'f' : ''}"></i>`).join('')}&nbsp;${n}★ energy</span>`;
  const reviews = p => 20 + (p.id.charCodeAt(p.id.length - 1) * 7) % 180;

  function card(p, i = 0) {
    const sp = DB.specs(p), off = p.oldPrice > p.price ? Math.round((1 - p.price / p.oldPrice) * 100) : 0, wished = DB.wish().includes(p.id);
    const buy = p.stock > 0;
    return `<article class="pc" style="--i:${Math.min(i, 8)}">
      <div class="flags">${off ? `<span class="flag sale">−${off}%</span>` : ''}${p.inverter ? '<span class="flag">Inverter</span>' : ''}${buy ? '' : '<span class="flag out">Sold out</span>'}</div>
      <div class="acts"><button class="ab ${wished ? 'on' : ''}" data-wish="${p.id}" aria-label="Save">${I.heart}</button><button class="ab qv" data-quick="${p.id}" aria-label="Quick view">${I.eye}</button></div>
      <a class="pic" href="product.html?id=${p.id}">${productPic(p, '100%', { anim: false })}</a>
      <div class="b">
        <div class="cat"><span>${esc(brand(p))}</span><em><i>★</i>${(p.rating || 4).toFixed(1)}</em></div>
        <h3><a href="product.html?id=${p.id}">${esc(p.name)}</a></h3>
        <div class="sub">${(DB.isAC(p) ? sp.chips : [DB.TYPES[p.type] || p.type, ...sp.chips.slice(0, 2)]).map(esc).join(' · ')}</div>
        <div class="pr"><b>${M(p.price)}</b>${off ? `<s>${M(p.oldPrice)}</s>` : ''}</div>
        <div class="emi">or ${M(sp.emi)}/month for 12 months</div>
        ${buy && p.stock < 5 ? `<div class="stocktxt">Only ${p.stock} left</div>` : ''}
        <div class="cta2"><button class="addbtn" data-add="${p.id}" ${buy ? '' : 'disabled'}>${buy ? 'Add to cart' : 'Out of stock'}</button>${buy ? `<button class="buybtn" data-buy="${p.id}">Buy now</button>` : ''}</div>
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

  // where to send a bank transfer; without details in admin settings, say what happens next
  function bankBox(o) {
    if (o.payment !== 'Bank transfer' || o.status !== 'Pending') return '';
    return `<div class="summary" style="text-align:left;margin:0 auto 22px;max-width:440px"><b>Bank transfer</b><p style="white-space:pre-line;overflow-wrap:anywhere;margin-top:6px">${o.bank ? esc(o.bank) : 'We will give you the account details when we call.'}</p>${o.bank ? `<p style="color:var(--muted);font-size:13px;margin-top:6px">Send ${M(o.total)} and write ${o.id} as the reference.</p>` : ''}</div>`;
  }

  function checkout() {
    const t = DB.cartTotals(), L = DB.cartLines(); $('#drawer').classList.remove('show');
    modal(`<form class="form" id="co"><div style="display:flex;justify-content:space-between;align-items:center"><h3>Checkout</h3><button type="button" class="x" data-close>✕</button></div>
      <div class="summary">${L.map(l => `<div class="row"><span>${l.qty} × ${esc(l.p.name)}</span><b>${M(l.p.price * l.qty)}</b></div>`).join('')}<div class="row"><span>Delivery</span><b>${t.ship ? M(t.ship) : 'Free'}</b></div></div>
      <div class="two"><label>Full name<input name="name" required autocomplete="name"></label><label>Phone<input name="phone" required pattern="[0-9\\s+]{7,}" title="Phone number, at least 7 digits" autocomplete="tel"></label></div>
      <div class="two"><label>City<input name="city" required></label><label>Area / block<input name="area"></label></div>
      <label>Full address<textarea name="address" rows="2" required></textarea></label>
      <div><div style="font-size:13px;font-weight:600;margin-bottom:6px">Payment</div><div class="pay"><label><input type="radio" name="pay" value="Cash on delivery" checked> 💵 Cash on delivery</label><label><input type="radio" name="pay" value="Bank transfer"> 🏦 Bank transfer</label></div></div>
      <label>Notes (optional)<input name="notes" placeholder="Best time to ${DB.hideAC ? 'deliver' : 'install'}, floor number, etc."></label>
      <p id="coErr" role="alert" style="color:#b91c1c;font-size:14px;font-weight:600" hidden></p>
      <div class="row t"><span>Total to pay</span><span>${M(t.total)}</span></div><button class="btn pri">Place order</button></form>`);
    $('#co').onsubmit = async e => {
      e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)), btn = e.target.querySelector('button.pri');
      btn.disabled = true; btn.textContent = 'Placing order…'; $('#coErr').hidden = true;
      let o;
      try { o = await DB.placeOrder({ name: d.name, phone: d.phone, city: d.city, address: [d.address, d.area].filter(Boolean).join(', '), notes: d.notes }, d.pay); }
      catch (err) { btn.disabled = false; btn.textContent = 'Place order'; $('#coErr').textContent = err.message; $('#coErr').hidden = false; return; }
      if (!o) return toast('Your cart is empty');
      modal(`<div class="done"><div class="tick">✓</div><h3 style="font-size:24px">Order placed!</h3><p style="color:var(--muted);margin:10px auto 22px;max-width:440px">Order <b>${o.id}</b> for ${M(o.total)} is confirmed. We will call ${esc(o.customer.phone)} to set a delivery${DB.hideAC ? '' : ' and installation'} time.</p>${bankBox(o)}<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><a class="btn pri" href="track.html">Track this order</a><button class="btn out" data-close>Continue shopping</button></div></div>`);
      document.dispatchEvent(new Event('order-placed'));
    };
  }
  function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2000); }

  return { chrome, bankBox, card, add, quick, toast, modal, close, stars, energy, reviews, esc, brand, ico, I, $, $$ };
})();
