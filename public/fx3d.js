/* Shared 3D effects for every page: pointer tilt, parallax, back-to-top and a scroll progress line. */
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, touch = matchMedia('(hover: none)').matches;
  // cards that get the 3D tilt (product cards have their own tilt in store.js)
  // the shop and product pages use flat lift motion instead, so there only [data-tilt] leans
  const TILT = typeof Store !== 'undefined' ? '[data-tilt]' : '[data-tilt], .kpi, .tr, .ct, .card.result, .promo, .ft, .key, .perk, .slide .inner, .tip, .stat, .rv-card';

  function prepTilt(root = document) {
    root.querySelectorAll(TILT).forEach(el => {
      if (el.classList.contains('fx-tilt')) return;
      el.classList.add('fx-tilt');
      if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
      const g = document.createElement('i'); g.className = 'fx-glare'; el.appendChild(g);
    });
  }

  let cur = null;
  if (!still && !touch) {
    document.addEventListener('pointermove', e => {
      const el = e.target.closest && e.target.closest('.fx-tilt');
      if (cur && cur !== el) { cur.classList.remove('fx-on'); }
      cur = el; if (!el) return;
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      const k = Math.min(1, 320 / Math.max(r.width, r.height)); // big panels tilt less
      el.classList.add('fx-on');
      el.style.setProperty('--rx', ((0.5 - y) * 12 * k).toFixed(2) + 'deg');
      el.style.setProperty('--ry', ((x - 0.5) * 14 * k).toFixed(2) + 'deg');
      el.style.setProperty('--gx', (x * 100).toFixed(1) + '%'); el.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
    }, { passive: true });

    // parallax: [data-depth="0.3"] moves with the pointer inside its nearest [data-scene] (or the page)
    document.addEventListener('pointermove', e => {
      document.querySelectorAll('[data-depth]').forEach(el => {
        const scene = el.closest('[data-scene]'); const r = (scene || document.documentElement).getBoundingClientRect();
        if (scene && (e.clientY < r.top || e.clientY > r.bottom)) return;
        const d = +el.dataset.depth || .2, x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        el.style.transform = `translate3d(${(-x * 40 * d).toFixed(1)}px,${(-y * 30 * d).toFixed(1)}px,0) rotateY(${(x * 16 * d).toFixed(1)}deg) rotateX(${(-y * 12 * d).toFixed(1)}deg)`;
      });
    }, { passive: true });
  }

  function ui() {
    const top = document.createElement('button'); top.className = 'fx-top'; top.setAttribute('aria-label', 'Back to top'); top.textContent = '↑';
    top.onclick = () => scrollTo({ top: 0, behavior: 'smooth' });
    const bar = document.createElement('div'); bar.className = 'fx-progress';
    document.body.append(top, bar);
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - innerHeight;
      bar.style.width = (h > 0 ? scrollY / h * 100 : 0) + '%';
      top.classList.toggle('show', scrollY > 700);
    };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
    prepTilt();
    // pages draw parts of themselves later, so pick up new cards as they appear
    new MutationObserver(() => prepTilt()).observe(document.body, { childList: true, subtree: true });
  }
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', ui) : ui();
  window.FX = { prepTilt };
})();
