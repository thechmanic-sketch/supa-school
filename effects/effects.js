/* Effects test page. One effect per section, in page order. */
gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin);
ScrollTrigger.config({ ignoreMobileResize: true });
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.toggle('calm', calm);
const NS = 'http://www.w3.org/2000/svg';

let lenis;
if (!calm) {
  lenis = new Lenis({ lerp: .09 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
const pinned = (trigger, len, extra) => gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger, start: 'top top', end: () => '+=' + innerHeight * len, pin: true, scrub: .6, anticipatePin: 1, invalidateOnRefresh: true, ...extra } });

/* 1. Hero slides: a slanted wipe, with a slow zoom and pan on every photo */
function hero() {
  const slides = $$('.slide'), tabs = $$('.hero-nav button:not(.pause)'), word = $('.hero-word'), words = tabs.map(t => t.textContent);
  const moves = [[1.14, 1.02, 2, -2], [1.02, 1.16, 0, -3], [1.16, 1.05, -4, 3], [1.04, 1.16, 4, -2]];
  let i = 0, timer, busy, paused = calm, split;
  const drift = n => { const [a, b, x, x2] = moves[n]; if (!calm) gsap.fromTo($('img', slides[n]), { scale: a, xPercent: x / 2 }, { scale: b, xPercent: x2 / 2, duration: 9, ease: 'none', overwrite: true }); };
  const say = t => {
    if (split) split.revert();
    word.textContent = t; if (calm) return;
    split = SplitText.create(word, { type: 'words,chars', mask: 'chars' });
    gsap.from(split.chars, { yPercent: 110, duration: .9, stagger: .035, ease: 'power4.out' });
  };
  const next = () => { clearTimeout(timer); if (!paused) timer = setTimeout(() => go((i + 1) % 4), 5600); };
  function go(n) {
    if (n === i || busy) return;
    const from = slides[i], to = slides[n]; i = n;
    tabs.forEach((t, k) => t.setAttribute('aria-pressed', k === n));
    if (calm) { from.classList.remove('on'); to.classList.add('on'); say(words[n]); return; }
    busy = true; to.classList.add('on'); to.style.zIndex = 2; from.style.zIndex = 1; drift(n); say(words[n]);
    gsap.fromTo(to, { clipPath: 'polygon(118% 0%,118% 0%,100% 100%,100% 100%)' }, { clipPath: 'polygon(-18% 0%,118% 0%,100% 100%,-36% 100%)', duration: 1.25, ease: 'power3.inOut', onComplete() { from.classList.remove('on'); to.style.clipPath = ''; busy = false; next(); } });
  }
  tabs.forEach((t, n) => t.onclick = () => go(n));
  $('.pause').onclick = e => { paused = !paused; e.target.textContent = paused ? 'Play' : 'Pause'; paused ? clearTimeout(timer) : next(); };
  document.addEventListener('visibilitychange', () => document.hidden ? clearTimeout(timer) : next());
  drift(0); say(words[0]); next();
}

/* 2. Text: headline lines rise, then the paragraph inks in as you read */
function text() {
  SplitText.create('.rise', { type: 'lines', mask: 'lines', linesClass: 'ln', autoSplit: true, onSplit: s => gsap.from(s.lines, { yPercent: 105, rotation: 2, transformOrigin: '0 100%', duration: 1.1, stagger: .11, ease: 'power4.out', scrollTrigger: { trigger: '.rise', start: 'top 78%' } }) });
  SplitText.create('.ink', { type: 'words', autoSplit: true, onSplit: s => gsap.fromTo(s.words, { color: '#cfd8d4' }, { color: '#101a16', stagger: .5, ease: 'none', scrollTrigger: { trigger: '.ink', start: 'top 78%', end: 'bottom 48%', scrub: .4 } }) });
}

/* 3. Black and white to colour: each player switches their own colour on */
function colour() {
  const spots = [[1080, 500], [520, 470], [925, 490], [205, 480], [1345, 480], [775, 490], [355, 470], [670, 440]].map(([cx, cy]) => {
    const c = document.createElementNS(NS, 'ellipse'); c.setAttribute('cx', cx); c.setAttribute('cy', cy); c.setAttribute('rx', 0); c.setAttribute('ry', 0); return $('#spots').appendChild(c);
  });
  const tl = pinned('.colour', 2.2);
  spots.forEach((c, n) => tl.to(c, { attr: { rx: 92, ry: 300 }, duration: .5, ease: 'back.out(1.6)' }, .15 + n * .3));
  tl.to(spots, { attr: { rx: 1300, ry: 1300 }, duration: 1.5, ease: 'power2.in' }, 2.7).fromTo('.colour svg', { scale: 1.12 }, { scale: 1, duration: 4.2 }, 0).to({}, { duration: .4 });
}

/* 4. Photo reveal: the picture opens out of the badge */
function badge() {
  const tl = pinned('.badge', 1.8);
  tl.fromTo('#shieldPath', { attr: { transform: 'translate(800 430) scale(1)' } }, { attr: { transform: 'translate(800 430) scale(8.4)' }, duration: 2, ease: 'power2.in' }, .2)
    .fromTo('#shieldImg', { scale: .62, svgOrigin: '860 330' }, { scale: 1, duration: 2.2, ease: 'power1.out' }, 0)
    .to('.b-left', { xPercent: -130, duration: 1.3, ease: 'power2.in' }, .3).to('.b-right', { xPercent: 130, duration: 1.3, ease: 'power2.in' }, .3)
    .from('.badge p', { yPercent: 60, autoAlpha: 0, duration: .5, ease: 'power2.out' }, 2.2).to({}, { duration: .5 });
}

/* 5. Pen: strokes traced from the real photo are drawn, then the photo arrives */
async function pen(data) {
  const cv = $('.pen canvas'), ctx = cv.getContext('2d'), P = { a: 0, b: 0 };
  const prep = L => { let sum = 0; const s = L.map(f => { let len = 0; for (let k = 2; k < f.length; k += 2) len += Math.hypot(f[k] - f[k - 2], f[k + 1] - f[k - 1]); const o = { f, at: sum, len }; sum += len; return o; }); return { s, sum }; };
  const A = prep(data.a), B = prep(data.b); let k = 1;
  const size = () => { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); cv.width = r.width * d; cv.height = r.height * d; k = cv.width / data.w; paint(); };
  function run(set, p, w) {
    const reach = set.sum * p; ctx.lineWidth = w; ctx.beginPath(); let tip;
    for (const { f, at, len } of set.s) {
      if (at > reach) break; let left = reach - at; ctx.moveTo(f[0], f[1]);
      for (let n = 2; n < f.length; n += 2) {
        const dx = f[n] - f[n - 2], dy = f[n + 1] - f[n - 1], d = Math.hypot(dx, dy);
        if (d > left) { tip = [f[n - 2] + dx * left / d, f[n - 1] + dy * left / d]; ctx.lineTo(...tip); break; }
        ctx.lineTo(f[n], f[n + 1]); left -= d;
      }
    }
    ctx.stroke(); return p < 1 && p > 0 ? tip : null;
  }
  function paint() {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.setTransform(k, 0, 0, k, 0, 0);
    ctx.strokeStyle = '#0d3f2e'; ctx.lineCap = ctx.lineJoin = 'round';
    run(A, P.a, 1.3); run(B, P.b, 1.7);
  }
  if (calm) { P.a = P.b = 1; size(); cv.style.display = 'none'; return; }
  size(); ScrollTrigger.addEventListener('refresh', size);
  const st = $$('.pen .stroke'), nt = $$('.pen .note');
  gsap.set(st, { drawSVG: '0%' }); gsap.set(nt, { autoAlpha: 0 });
  const tl = pinned('.pen', 3.4, { onUpdate: null });
  tl.to(P, { b: 1, duration: 2, onUpdate: paint }, 0).to(P, { a: 1, duration: 1.7, onUpdate: paint }, .7)
    .fromTo('.pen img', { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'power1.inOut' }, 2.6)
    .to(cv, { opacity: 0, duration: .5 }, 3.35)
    .to(st[0], { drawSVG: '100%', duration: .5 }, 3.9).to(st[1], { drawSVG: '100%', duration: .25 }, 4.35).to(nt[0], { autoAlpha: 1, duration: .15 }, 4.5)
    .to(st[2], { drawSVG: '100%', duration: .4 }, 4.65).to(nt[1], { autoAlpha: 1, duration: .15 }, 5).to({}, { duration: .5 });
}

/* 6. Zoom through the middle of the first letter I */
function zoom() {
  const c = $('#wordT').getExtentOfChar(2), ox = c.x + c.width / 2, oy = 560 - 118, z = { s: 1 }, g = $('#wordG'), wide = $('#wordT').getComputedTextLength();
  const fit = () => Math.min(1.15, Math.min(1600, 900 * innerWidth / innerHeight) * .92 / wide);
  const draw = () => { const f = fit(), q = Math.min(1, Math.log(z.s / f) / Math.log(8)), x0 = 800 + (ox - 800) * f; g.setAttribute('transform', `translate(${x0 + (800 - x0) * q} ${oy + (450 - oy) * q}) scale(${z.s}) translate(${-ox} ${-oy})`); };
  const tl = pinned('.zoom', 2.4);
  z.s = fit(); draw(); addEventListener('resize', () => { if (!tl.progress()) { z.s = fit(); draw(); } });
  tl.fromTo(z, { s: fit }, { s: 46, duration: 2.4, ease: 'power3.in', onUpdate: draw }, 0).set('#wall', { autoAlpha: 0 }, 2.4)
    .fromTo('.zoom img', { scale: 1.35 }, { scale: 1, duration: 2.6, ease: 'power1.out' }, 0)
    .from('.zoom h2', { autoAlpha: 0, yPercent: 40, duration: .5, ease: 'power2.out' }, 2).to({}, { duration: .4 });
}

/* 7. Pinned story: one school day */
function day() {
  const imgs = $$('.day-photos img'), li = $$('.day li'), t = { m: 450 }, hh = $('.hh'), mm = $('.mm'), times = [450, 495, 660, 780];
  const sky = ['#bdd8e2', '#f5b51b', '#f0a893', '#9fc7a4'], pad = n => String(n).padStart(2, '0');
  gsap.set(imgs.slice(1), { clipPath: 'inset(100% 0% 0% 0%)' }); gsap.set(li.slice(1), { autoAlpha: 0 });
  const tl = pinned('.day', 4);
  const tick = () => { const m = Math.round(t.m / 5) * 5; hh.textContent = pad(m / 60 | 0); mm.textContent = pad(m % 60); };
  for (let n = 1; n < 4; n++) {
    const at = n * 1.2 - .5;
    tl.to(t, { m: times[n], duration: .7, ease: 'power1.inOut', onUpdate: tick }, at)
      .to(imgs[n], { clipPath: 'inset(0% 0% 0% 0%)', duration: .7, ease: 'power2.inOut' }, at)
      .fromTo(imgs[n], { scale: 1.25 }, { scale: 1, duration: 1.1, ease: 'power2.out' }, at)
      .to('.day', { backgroundColor: sky[n], duration: .5 }, at + .1)
      .to(li[n - 1], { autoAlpha: 0, y: -24, duration: .25 }, at).fromTo(li[n], { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: .3 }, at + .4);
  }
  tl.to({}, { duration: .6 });
}

/* 8. Sideways scroll */
function kit() {
  const track = $('.track'), dist = () => track.scrollWidth - innerWidth;
  const slide = gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '.kit', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: .6, invalidateOnRefresh: true, anticipatePin: 1 } });
  $$('.kit figcaption').forEach(f => gsap.from(f, { x: 160, ease: 'none', scrollTrigger: { trigger: f.parentNode, containerAnimation: slide, start: 'left right', end: 'left 20%', scrub: true } }));
}

/* 9. Page turn */
function book() {
  const leaves = $$('.leaf').reverse();
  leaves.forEach((l, n) => gsap.set(l, { z: (leaves.length - n) * 1.5 }));
  const tl = pinned('.book-sec', 3);
  tl.to('.book', { xPercent: 50, duration: 1, ease: 'power1.inOut' }, .2);
  leaves.forEach((l, n) => tl.to(l, { rotationY: -180, duration: 1, ease: 'power1.inOut' }, .2 + n * 1.15).to(l, { z: (n + 1) * 1.5, duration: .02 }, .7 + n * 1.15));
  tl.to({}, { duration: .5 });
}

/* Ratings */
function votes() {
  const secs = $$('[data-fx]'), names = secs.map(s => s.dataset.fx), bar = $('.vote'), btns = $$('.vote button'), label = $('.vote-name'), list = $('.picks ol');
  let picks = {}, cur = 0; try { picks = JSON.parse(localStorage.getItem('supa:effects')) || {}; } catch (e) {}
  const show = () => { label.textContent = `${cur + 1}. ${names[cur]}`; btns.forEach(b => b.setAttribute('aria-pressed', picks[names[cur]] === b.dataset.v)); list.innerHTML = names.map((n, k) => `<li><span>${k + 1}. ${n}</span><b>${picks[n] || 'Not rated'}</b></li>`).join(''); };
  btns.forEach(b => b.onclick = () => { picks[names[cur]] = b.dataset.v; try { localStorage.setItem('supa:effects', JSON.stringify(picks)); } catch (e) {} show(); });
  const find = () => { const y = innerHeight * .5; let n = cur; secs.forEach((s, k) => { if (s.getBoundingClientRect().top <= y) n = k; }); if (n !== cur) { cur = n; show(); } bar.style.visibility = $('#picks').getBoundingClientRect().top < y ? 'hidden' : ''; };
  addEventListener('scroll', find, { passive: true });
  $('.copy').onclick = async e => { const t = names.map((n, k) => `${k + 1}. ${n}: ${picks[n] || 'Not rated'}`).join('\n'); try { await navigator.clipboard.writeText(t); e.target.textContent = 'Copied'; } catch (x) { e.target.textContent = 'Select the list to copy it'; } };
  show(); find();
}

(async () => {
  const [lines] = await Promise.all([fetch('gate-lines.json').then(r => r.json()).catch(() => null), Promise.race([Promise.all([document.fonts.load('900 100px "Roboto Serif"', 'SPIRIT'), document.fonts.load('40px "Reenie Beanie"')]), new Promise(r => setTimeout(r, 3000))])]);
  hero();
  if (!calm) { text(); colour(); badge(); if (lines) pen(lines); zoom(); day(); kit(); book(); }
  else { $('.pen canvas').remove(); $('#spots').innerHTML = '<rect width="1600" height="900"/>'; $('.zoom svg').remove(); $('#shieldPath').setAttribute('transform', 'translate(800 430) scale(1.9)'); }
  votes(); ScrollTrigger.refresh();
})();
