/* Words, language, scrolling. This file is small and comes first; the scene comes after the first paint. */
import WORDS from './words.js';

const root = document.documentElement, all = q => [...document.querySelectorAll(q)];
const places = all('main > section'), inner = places.map(p => p.querySelector('.at')), LAST = places.length - 1;
const live = root.classList.contains('live'), store = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); } catch { return null; } };

/* ---- language: same page, same place. The first language is the one index.html is written in (<html lang>), the second one comes from words.js ---- */
const short = l => (l || '').slice(0, 2).toLowerCase(), FIRST = short(root.lang), SECOND = Object.keys(WORDS)[0], button = document.querySelector('.lang');
const first = { lang: root.lang, title: document.title }; all('[data-w]').forEach(e => { first[e.dataset.w] = e.textContent; });
let lang = FIRST, heard = () => {};
function speak(l) {
  const w = l === FIRST ? first : WORDS[l], i = live ? -1 : places.findIndex(p => p.getBoundingClientRect().bottom > innerHeight * .4), y = scrollY;
  lang = l; root.lang = w.lang; document.title = w.title; all('[data-w]').forEach(e => { e.textContent = w[e.dataset.w] ?? first[e.dataset.w]; });
  button.lang = l === FIRST ? WORDS[SECOND].lang : first.lang; store('lang', l); scrollTo(0, i < 0 ? y : places[i].offsetTop); heard();
}
button.hidden = !SECOND;                                                                                // one language only: no button
button.onclick = () => {
  const q = new URLSearchParams(location.search); q.delete('lang');                                    // from now on the saved choice counts, not the address
  history.replaceState(null, '', location.pathname + (String(q) && '?' + q) + location.hash); speak(lang === FIRST ? SECOND : FIRST);
};
const wish = short(new URLSearchParams(location.search).get('lang') || store('lang') || navigator.language);
if (WORDS[wish]) speak(wish); root.classList.remove('wait');

if (live) run();

function run() {
  /* ---- scroll position <-> place ---- */
  let rest = [], boxes = [], y = scrollY, scene = null;
  const measure = () => {
    const h = innerHeight; rest = places.map((p, i) => i === 0 ? 0 : i === LAST ? root.scrollHeight - h : p.offsetTop + (p.offsetHeight - h) / 2);
    boxes = inner.map(a => {                                                    // where the words really stand: the scene is laid out around them
      const A = a.getBoundingClientRect(), b = a.querySelector('.say').getBoundingClientRect();
      return { left: b.left / A.width, right: b.right / A.width, top: (b.top - A.top) / A.height };
    });
  };
  const where = at => {
    let i = 0; while (i < LAST - 1 && at > rest[i + 1]) i++;
    return Math.min(LAST, Math.max(0, i + (at - rest[i]) / (rest[i + 1] - rest[i])));
  };
  const smooth = (x, a, b) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const show = s => {                                                           // the words of a place are there while one is near it
    inner.forEach((e, i) => { const o = 1 - smooth(Math.abs(s - i), .19, .34); e.style.opacity = o.toFixed(3); places[i].toggleAttribute('data-off', o < .5); });
    root.dataset.at = Math.round(s);
  };
  heard = () => { measure(); scene?.again(); };
  measure(); document.fonts.ready.then(heard); show(where(y));

  /* ---- fly to a place. A hand on the wheel, the screen or the keys always wins ---- */
  let flight = 0, aim = null, home = 0, held = false, dir = 1, timer = 0;
  const stop = () => { if (aim !== null && Math.abs(where(scrollY) - aim) < .3) home = aim; flight++; aim = null; };
  function fly(i, ms) {
    const me = ++flight, a = scrollY, b = rest[i], T = ms || Math.min(5200, 900 + 620 * Math.abs(where(a) - i)); let t0 = 0; aim = i;
    requestAnimationFrame(function step(t) {
      if (me !== flight) return; t0 = t0 || t; const u = Math.min(1, (t - t0) / T); scrollTo(0, a + (b - a) * (u < .5 ? 4 * u ** 3 : 1 - (2 - 2 * u) ** 3 / 2));
      if (u < 1) requestAnimationFrame(step); else { aim = null; home = i; }
    });
  }
  /* Left between two places, the page settles. Whoever leaves a place is taken on in that direction, never pulled back.
     home is the place this movement began at */
  function settle() {
    clearTimeout(timer); if (held || aim !== null) return;
    timer = setTimeout(() => {
      const s = where(scrollY), near = Math.round(s); if (Math.abs(s - near) <= .1) { home = near; return; }
      const f = Math.floor(s), r = s - f, i = dir > 0 ? (f === home || r > .3 ? f + 1 : f) : (f + 1 === home || r < .7 ? f : f + 1);
      fly(i, 1000 + 600 * Math.abs(s - i));
    }, 650);
  }
  const on = (type, f) => addEventListener(type, f, { passive: true }), lift = () => { held = false; settle(); };
  on('scroll', () => { if (scrollY !== y) dir = scrollY > y ? 1 : -1; y = scrollY; const s = where(y); scene ? scene.go(s) : show(s); settle(); });
  on('wheel', stop); on('touchstart', () => { held = true; stop(); }); on('touchend', lift); on('touchcancel', lift);
  on('keydown', e => { if (!/^(Tab|Shift|Meta|Control|Alt|Enter)$/.test(e.key)) stop(); });

  let ww = innerWidth, hh = innerHeight;
  on('resize', () => {
    if (innerWidth === ww && Math.abs(innerHeight - hh) < 140 && 'ontouchstart' in window) return;   // only the bars of a phone's browser
    const s = where(y), i = Math.min(LAST - 1, Math.floor(s)); ww = innerWidth; hh = innerHeight;
    measure(); scrollTo(0, rest[i] + (s - i) * (rest[i + 1] - rest[i]));                             // same place in the new window
  });
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'), i = a ? places.findIndex(p => '#' + p.id === a.getAttribute('href')) : -1; if (i < 0) return;
    e.preventDefault(); fly(i); const h = places[i].querySelector('h1, h2'); h.tabIndex = -1; h.focus({ preventScroll: true });
  });
  document.addEventListener('focusin', e => {                                                         // the Tab key went to another place: follow it
    const i = places.indexOf(e.target.closest('main > section'));
    if (i >= 0 && e.target.matches(':focus-visible') && aim !== i && Math.abs(where(scrollY) - i) > .2) fly(i, 1400);
  });
  const from = places.findIndex(p => '#' + p.id === location.hash); if (from > 0) { home = from; scrollTo(0, y = rest[from]); show(from); }

  /* ---- the scene. If it cannot come, or the machine takes it away: the still page, same language, same place ---- */
  const still = e => { console.warn('no scene', e); location.replace(`?still&lang=${lang}#${places[Math.round(where(scrollY))].id}`); };
  const canvas = document.getElementById('stage'); canvas.addEventListener('webglcontextlost', still);
  const late = setTimeout(() => still('three.js did not arrive in 20 seconds'), 20000);              // a line that hangs gives no error: do not leave the visitor in the dark
  import('./scene.js')
    .then(m => m.start({ canvas, view: () => inner[0].clientHeight, words: i => boxes[i], onFrame: s => { show(s); root.classList.add('lit'); } }))
    .then(s => { clearTimeout(late); scene = s; scene.go(where(scrollY), true); }).catch(still);
}
