/* CoolNest shop assistant. Runs in the browser with no outside AI service: it reads the
   store's own products and settings, so prices and stock in its answers are always current.
   Understands English, Arabic and Roman Urdu. */
(() => {
  if (typeof Store === 'undefined' || !document.getElementById('drawer')) return;
  const { esc, ico, I } = Store, S = DB.settings(), M = n => DB.money(n), $ = s => document.querySelector(s);
  const phone = /[1-9]/.test(S.phone || '') ? S.phone : '', digits = phone.replace(/\D/g, '');
  const mem = { get: k => { try { return JSON.parse(sessionStorage.getItem(k)); } catch { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch {} } };
  const pick = (l, en, ar, ur) => ({ en, ar, ur }[l]);

  /* ---------- what it can say ---------- */
  const SAY = {
    hi: l => pick(l, `Hi! I'm the ${S.name} assistant. Ask me about products, prices, delivery or payment.`, `مرحباً! أنا مساعد ${S.name}. اسألني عن المنتجات أو الأسعار أو التوصيل أو الدفع.`, `Salam! Main ${S.name} ka assistant hoon. Products, prices, delivery ya payment ke baare mein poochein.`),
    delivery: l => pick(l, `Delivery takes 1 to 3 days in most cities. It is free over ${M(S.freeShipOver)}; below that it costs ${M(S.shipping)}.`, `يستغرق التوصيل من يوم إلى 3 أيام في معظم المدن. التوصيل مجاني للطلبات فوق ${M(S.freeShipOver)}، وأقل من ذلك بتكلفة ${M(S.shipping)}.`, `Zyada tar shehron mein delivery 1 se 3 din mein hoti hai. ${M(S.freeShipOver)} se upar delivery free hai, us se kam par ${M(S.shipping)} lagte hain.`),
    payment: l => pick(l, 'You can pay in cash when your order arrives, or by bank transfer. You choose at checkout.', 'يمكنك الدفع نقداً عند الاستلام أو بالتحويل البنكي. تختار الطريقة عند إتمام الطلب.', 'Aap delivery par cash de sakte hain ya bank transfer kar sakte hain. Checkout par chun lein.'),
    emi: l => pick(l, 'The monthly figure on each product is its price split over 12 months. Checkout currently takes cash on delivery or bank transfer.', 'المبلغ الشهري المعروض هو سعر المنتج مقسوماً على 12 شهراً. الدفع حالياً نقداً عند الاستلام أو بتحويل بنكي.', 'Product par likhi monthly raqam price ko 12 mahino mein taqseem karke hai. Checkout par abhi cash on delivery ya bank transfer hai.'),
    returns: l => pick(l, 'If your item arrives damaged or faulty, you can return it within 7 days.', 'إذا وصل المنتج تالفاً أو معيباً يمكنك إرجاعه خلال 7 أيام.', 'Agar cheez kharab ya tooti hui aaye to 7 din ke andar wapas kar sakte hain.'),
    warranty: l => pick(l, "Electronics and men's products carry a 1 year warranty. Each product page lists its own warranty under Specifications.", 'الإلكترونيات ومنتجات الرجال عليها ضمان سنة. تجد ضمان كل منتج في صفحته تحت المواصفات.', 'Electronics aur men ke products par 1 saal ki warranty hai. Har product ke page par Specifications mein uski warranty likhi hai.'),
    order: l => pick(l, "To order, add products to the cart and press Checkout. We then call you to agree a delivery time. To follow an order you have placed, open the tracking page with your order number and phone.", 'للطلب، أضف المنتجات إلى السلة ثم اضغط Checkout. بعدها نتصل بك لتحديد موعد التوصيل. لمتابعة طلب سابق، افتح صفحة التتبع وأدخل رقم الطلب ورقم الجوال.', 'Order ke liye product cart mein daalein aur Checkout dabayein. Phir hum call karke delivery ka waqt tay karte hain. Diya hua order dekhne ke liye tracking page kholein aur order number aur phone likhein.'),
    human: l => phone ? pick(l, `You can reach us on ${phone}.`, `يمكنك التواصل معنا على ${phone}.`, `Aap hum se ${phone} par baat kar sakte hain.`) : pick(l, 'No contact number is listed yet. Once you place an order, we call you on the number you enter.', 'لا يوجد رقم تواصل معروض حالياً. بعد إتمام الطلب نتصل بك على الرقم الذي تدخله.', 'Abhi contact number darj nahi hai. Order dene ke baad hum aap ke diye hue number par call karte hain.'),
    thanks: l => pick(l, "You're welcome. Anything else?", 'على الرحب والسعة. هل من شيء آخر؟', 'Khushi hui. Aur kuch poochna hai?'),
    cats: l => pick(l, 'Here is what we sell. Pick a department:', 'هذه أقسام المتجر، اختر قسماً:', 'Yeh hamare departments hain, ek chunein:'),
    deals: l => pick(l, 'These have the biggest discounts right now:', 'هذه أكبر الخصومات حالياً:', 'Abhi sab se zyada discount in par hai:'),
    noac: l => pick(l, 'Air conditioners are not on sale in the store right now.', 'المكيفات غير متوفرة في المتجر حالياً.', 'AC abhi store mein dastyab nahi hain.'),
    found: l => pick(l, 'Here is what I found:', 'هذا ما وجدته:', 'Yeh mila hai:'),
    cheap: l => pick(l, 'Lowest prices first:', 'الأرخص أولاً:', 'Sab se sasta pehle:'),
    none: (l, max) => pick(l, `Nothing in stock matches that${max ? ` under ${M(max)}` : ''}. The closest are:`, `لا يوجد منتج متوفر يطابق ذلك${max ? ` بأقل من ${M(max)}` : ''}. الأقرب:`, `Is ke mutabiq${max ? ` ${M(max)} tak` : ''} kuch stock mein nahi hai. Sab se qareeb yeh hain:`),
    lost: l => pick(l, "Sorry, I didn't get that. Try a product name like “iPhone”, a budget like “TV under 2000”, or a topic below.", 'عذراً، لم أفهم. جرّب اسم منتج مثل “iPhone” أو ميزانية مثل “تلفزيون أقل من 2000”.', 'Maaf kijiye, samajh nahi aaya. Product ka naam likhein jaise “iPhone”, ya budget jaise “TV 2000 se kam”.'),
  };
  const CHIPS = { en: [['Shop products', 'cats'], ['Deals', 'deals'], ['Delivery', 'delivery'], ['Payment', 'payment'], ['Returns', 'returns']], ar: [['المنتجات', 'cats'], ['العروض', 'deals'], ['التوصيل', 'delivery'], ['الدفع', 'payment'], ['الإرجاع', 'returns']] };

  /* ---------- how it understands ---------- */
  const TYPE_WORDS = {
    phone: 'phone phones mobile mobiles smartphone smartphones جوال جوالات هاتف موبايل', laptop: 'laptop laptops notebook لابتوب', tv: 'tv tvs television led تلفزيون تلفاز شاشه', headphones: 'headphone headphones earphone earphones earbuds سماعه سماعات',
    smartwatch: 'smartwatch watch watches ghari ghadi ساعه ساعات', menwatch: 'smartwatch watch watches ghari ghadi ساعه ساعات', tablet: 'tablet tablets tab تابلت ايباد', console: 'console gaming game games ps5 playstation بلايستيشن العاب',
    trimmer: 'trimmer trimmers shaver shavers beard grooming razor shave حلاقه ماكينه', hairdryer: 'dryer dryers straightener straighteners curler hair baal شعر استشوار مجفف', skincare: 'epilator epilators removal ازاله',
    blocks: 'lego toy toys blocks khilona khilone khilonay ليغو لعبه العاب', schoolbag: 'bag bags backpack backpacks school schoolbag basta حقيبه شنطه مدرسه',
    split: 'split', floor: 'standing', window: 'window', cassette: 'cassette', portable: 'portable',
  };
  const DEPT_WORDS = { electronics: 'electronics electronic الكترونيات', men: 'men man mens mard رجال رجالي', women: 'women woman womens ladies beauty makeup khawateen larki نساء نسائي', kids: 'kids kid children child baby bachon bachay bachy اطفال', ac: 'ac acs conditioner conditioners مكيف مكيفات' };
  const has = (list, w) => list.split(' ').includes(w);
  const STOP = new Set('the a an is are do does you your have has of for to in on with and or i me my want need show find buy price prices cost much how what which any some please under below less than max upto within budget sar riyal riyals cheap cheapest best good new hai hain ka ki ke ko mujhe chahiye dikhao dikhaye kya kitna kitne kitni ye yeh wala wali se kam tak sasta saste sasti ريال كم سعر اريد ابي عندكم هل من اقل في'.split(' '));
  const norm = t => t.toLowerCase().normalize('NFKC').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[\u064B-\u0652]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/(\d),(?=\d{3})/g, '$1').replace(/[^\p{L}\p{N}.]+/gu, ' ').trim();
  // brand names written in Arabic
  const ARN = { 'سامسونج': 'samsung', 'سامسونغ': 'samsung', 'ايفون': 'iphone', 'ابل': 'apple', 'هواوي': 'huawei', 'شاومي': 'xiaomi', 'سوني': 'sony', 'فيليبس': 'philips', 'براون': 'braun', 'باناسونيك': 'panasonic', 'لينوفو': 'lenovo', 'اديداس': 'adidas' };
  const UR = /\b(hai|hain|kya|kitn[aei]|chahiye|chaiye|mujhe|dikhao|dikhaen|kaise|kese|kab|kahan|sast[aei]|kam|karo|kro|aap|nahi|nhi|wapas|paisa|paise|salam|shukriya|ghari|khilon[ae]y?)\b/;
  const langOf = (raw, t, ui) => /[ٹڈڑںےگچپ]/.test(raw) ? 'ur' : /[\u0600-\u06FF]/.test(raw) ? 'ar' : UR.test(t) ? 'ur' : /[a-z]/.test(t) ? 'en' : ui;
  const INTENTS = [
    ['emi', /\b(emi|install?ments?|monthly|qist|qiston|kist)\b|تقسيط|اقساط/], ['returns', /\b(returns?|refund|exchange|wapas|wapsi|damaged|faulty|broken|toot\w*|kharab)\b|ارجاع|استرجاع|استبدال/],
    ['warranty', /\b(warranty|guarantee|garanti|genuine|original|asli)\b|ضمان|اصلي/], ['payment', /\b(pay|payment|cash|cod|bank|card|visa|mada|paise|paisa)\b|دفع|كاش|تحويل|بطاقه/],
    ['delivery', /\b(deliver\w*|shipping|ship|kab tak|pohanch\w*|kitne din)\b|توصيل|شحن/], ['order', /\b(order|orders|track|tracking|checkout)\b|طلب|طلبي/],
    ['human', /\b(human|agent|call|contact|whatsapp|number|email|address|location|timings?|hours|baat)\b|تواصل|اتصال|رقم|واتساب|عنوان/],
    ['deals', /\b(deals?|offers?|sale|discounts?|promo)\b|عروض|عرض|خصم|تخفيض/], ['cats', /\b(categor\w+|departments?|products|catalog|sell|sab kuch)\b|منتجات|اقسام|قسم/],
    ['thanks', /\b(thanks?|thank you|shukriya|ok|okay|bye)\b|شكرا/], ['hi', /^(hi|hii+|hello|hey|salam|salaam|assalam\w*|aoa)\b|^(مرحبا|السلام|سلام|اهلا)/],
  ];
  const off = p => p.oldPrice > p.price ? 1 - p.price / p.oldPrice : 0, inStock = () => DB.products().filter(p => p.stock > 0);

  // products that match the words, best match first; [] when no word points at a product
  function search(t, max) {
    const words = t.split(' ').map(w => ARN[w] || w).filter(w => w && !STOP.has(w) && +w !== max);
    const scored = inStock().map(p => {
      const name = norm(p.name).split(' '), dept = DB.dept(p); let s = 0;
      for (const w of words) {
        if (name.includes(w)) s += 3; else if (w.length > 3 && /\D/.test(w) && name.some(n => n.startsWith(w) || (n.length > 3 && w === n + 's'))) s += 2;
        if (has(TYPE_WORDS[p.type] || '', w)) s += 4;
        if (has(DEPT_WORDS[dept] || '', w)) s += 2;
      }
      return { p, s };
    }).filter(x => x.s > 0);
    const top = Math.max(0, ...scored.map(x => x.s));
    // a bare number or a small word on its own is not enough to call it a match
    return top < 2 || !words.some(w => /\D/.test(w)) ? [] : scored.filter(x => x.s >= top * .7).sort((a, b) => b.s - a.s || (b.p.rating || 0) - (a.p.rating || 0)).map(x => x.p);
  }
  function budget(t) {
    const m = t.match(/(?:under|below|less than|max|upto|up to|within|budget|اقل من|تحت|حتي)\s*(?:sar\s*)?(\d+)/) || t.match(/(\d+)\s*(?:sar|riyals?|ريال)?\s*(?:se kam|se neeche|tak|budget)\b/) || t.match(/(\d+)\s*(?:sar|riyals?|ريال)/);
    return m ? +m[1] : 0;
  }
  function answer(raw, ui) {
    const t = norm(raw), l = langOf(raw, t, ui), max = budget(t), cheap = /\b(cheap\w*|lowest|sast[aei])\b|ارخص|رخيص/.test(t);
    const sorted = ps => cheap ? ps.slice().sort((a, b) => a.price - b.price) : ps, ids = ps => ps.slice(0, 4).map(p => p.id);
    if (DB.hideAC && /\b(ac|acs|air conditioner\w*)\b|مكيف/.test(t)) return { text: SAY.noac(l), l };
    const topic = INTENTS.find(([, re]) => re.test(t)), hits = search(t, max);
    // "is delivery free for the iPhone" is about delivery; "iPhone deals" is about products
    if (topic && !['deals', 'cats', 'hi', 'thanks'].includes(topic[0]) && !max && !cheap) return byTopic(topic[0], l);
    if (hits.length) {
      let ps = hits; if (topic && topic[0] === 'deals') ps = ps.filter(off).length ? ps.filter(off).sort((a, b) => off(b) - off(a)) : ps;
      const fit = max ? ps.filter(p => p.price <= max) : ps;
      return fit.length ? { text: (cheap ? SAY.cheap : SAY.found)(l), ids: ids(sorted(fit)), l } : { text: SAY.none(l, max), ids: ids(hits.slice().sort((a, b) => a.price - b.price)), l };
    }
    if (max || cheap) {
      const ps = inStock().filter(p => !max || p.price <= max).sort((a, b) => cheap ? a.price - b.price : (b.rating || 0) - (a.rating || 0));
      return ps.length ? { text: (cheap ? SAY.cheap : SAY.found)(l), ids: ids(ps), l } : { text: SAY.none(l, max), ids: ids(inStock().sort((a, b) => a.price - b.price)), l };
    }
    return topic ? byTopic(topic[0], l) : { text: SAY.lost(l), l };
  }
  function byTopic(k, l) {
    if (k === 'deals') return { text: SAY.deals(l), ids: inStock().filter(off).sort((a, b) => off(b) - off(a)).slice(0, 4).map(p => p.id), l };
    return { text: SAY[k](l), depts: k === 'cats', track: k === 'order', l };
  }

  /* ---------- the window ---------- */
  let ui = mem.get('cn_chat_lang') || 'en', log = mem.get('cn_chat') || [], timer = 0;
  document.body.insertAdjacentHTML('beforeend', `
  <div class="cb-tip" id="cbTip" hidden><span></span><button aria-label="Dismiss">✕</button></div>
  <button class="cb-btn" id="cbBtn" aria-label="Open chat" aria-expanded="false" aria-controls="cbox">${ico('chat')}<i aria-hidden="true">✕</i></button>
  <section class="cbox" id="cbox" role="dialog" aria-label="Shop assistant" inert>
    <div class="cb-h"><span class="cb-av">${ico('chat')}</span><div><b>${esc(S.name)}</b><small id="cbSub"></small></div>
      <button id="cbLang"></button>${phone ? `<a href="tel:+${digits}" aria-label="Call">${ico('phone')}</a>` : ''}<button id="cbNew" aria-label="Start again">${ico('back')}</button><button id="cbX" aria-label="Close chat">✕</button></div>
    <div class="cb-log" id="cbLog" role="log" aria-live="polite"></div>
    <div class="cb-chips" id="cbChips"></div>
    <form class="cb-f" id="cbF"><input id="cbIn" maxlength="200" autocomplete="off"><button aria-label="Send">${ico('right')}</button></form>
  </section>`);
  const box = $('#cbox'), list = $('#cbLog'), btn = $('#cbBtn'), tip = $('#cbTip');

  const card = p => `<div class="cb-p"><a href="product.html?id=${encodeURIComponent(p.id)}"><span>${productPic(p, '100%', { anim: false })}</span><span><b>${esc(p.name)}</b><em>${M(p.price)}${off(p) ? ` <s>${M(p.oldPrice)}</s>` : ''}</em></span></a><button data-add="${esc(p.id)}" aria-label="Add to cart">${I.cart}</button></div>`;
  const bubble = m => `<div class="cb-m ${m.me ? 'me' : ''}" dir="auto">${esc(m.text)}</div>`
    + (m.ids ? `<div class="cb-ps">${m.ids.map(DB.product, DB).filter(Boolean).map(card).join('')}</div>` : '')
    + (m.depts ? `<div class="cb-ds">${Object.entries(DB.DEPTS).map(([k, v]) => `<a href="shop.html?dept=${k}">${v.label}</a>`).join('')}</div>` : '')
    + (m.track ? `<div class="cb-ds"><a href="track.html">${pick(m.l, 'Track order', 'تتبع الطلب', 'Order track karein')}</a></div>` : '');
  function draw() {
    list.innerHTML = bubble({ text: SAY.hi(ui) }) + log.map(bubble).join('') + (timer ? '<div class="cb-m cb-dots"><i></i><i></i><i></i></div>' : '');
    // long product lists start at the question, so the first result stays in view
    const me = list.querySelectorAll('.cb-m.me'), last = me[me.length - 1];
    list.scrollTop = last ? last.offsetTop - 14 : 0;
  }
  function words() {
    const ar = ui === 'ar'; box.dir = ar ? 'rtl' : 'ltr';
    $('#cbSub').textContent = ar ? 'مساعد آلي' : 'Automatic assistant';
    $('#cbLang').textContent = ar ? 'EN' : 'ع'; $('#cbLang').setAttribute('aria-label', ar ? 'English' : 'العربية');
    const i = $('#cbIn'); i.placeholder = ar ? 'اكتب سؤالك…' : 'Type your question…'; i.setAttribute('aria-label', i.placeholder);
    $('#cbChips').innerHTML = CHIPS[ui].map(([t, k]) => `<button data-k="${k}">${t}</button>`).join('');
    draw();
  }
  function ask(text, reply) {
    clearTimeout(timer); log.push({ me: 1, text }); log = log.slice(-30);
    timer = setTimeout(() => { timer = 0; log.push(reply()); mem.set('cn_chat', log); draw(); }, 550); draw();
  }
  function toggle(on) {
    box.classList.toggle('show', on); box.inert = !on; btn.classList.toggle('on', on); btn.setAttribute('aria-expanded', on); btn.setAttribute('aria-label', on ? 'Close chat' : 'Open chat');
    if (on) { hideTip(); draw(); if (matchMedia('(hover: hover)').matches) $('#cbIn').focus({ preventScroll: true }); } else if (box.contains(document.activeElement)) btn.focus();
  }
  const hideTip = () => { tip.hidden = true; mem.set('cn_chat_tip', 1); };
  btn.onclick = () => toggle(!box.classList.contains('show')); $('#cbX').onclick = () => toggle(false);
  document.addEventListener('keydown', e => e.key === 'Escape' && box.classList.contains('show') && toggle(false));
  $('#cbF').onsubmit = e => { e.preventDefault(); const i = $('#cbIn'), v = i.value.trim(); if (!v) return; i.value = ''; ask(v, () => answer(v, ui)); };
  $('#cbChips').onclick = e => { const b = e.target.closest('[data-k]'); if (b) ask(b.textContent, () => byTopic(b.dataset.k, ui)); };
  $('#cbLang').onclick = () => { ui = ui === 'ar' ? 'en' : 'ar'; mem.set('cn_chat_lang', ui); words(); };
  $('#cbNew').onclick = () => { clearTimeout(timer); timer = 0; log = []; mem.set('cn_chat', log); draw(); };
  tip.querySelector('span').textContent = 'Questions about products or delivery? Ask here.';
  tip.querySelector('span').onclick = () => toggle(true); tip.querySelector('button').onclick = hideTip;
  if (!mem.get('cn_chat_tip')) setTimeout(() => { if (!box.classList.contains('show')) tip.hidden = false; }, 2500);
  words();
  window.CoolChat = { answer: (q, l = 'en') => answer(q, l), open: () => toggle(true) };
})();
