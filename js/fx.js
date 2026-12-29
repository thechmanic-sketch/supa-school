/* The nine scroll effects. Each runs only if its section is on the page, in page order. */
(function () {
  gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin);
  ScrollTrigger.config({ ignoreMobileResize: true });
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, NS = 'http://www.w3.org/2000/svg';
  document.documentElement.classList.toggle('calm', calm);
  let lenis;
  if (!calm) {
    lenis = window.lenis = new Lenis({ lerp: .1, anchors: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
  }
  const pinned = (trigger, len, extra) => gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger, start: 'top top', end: () => '+=' + innerHeight * len, pin: true, scrub: .6, anticipatePin: 1, invalidateOnRefresh: true, ...extra } });

  const FX = {
    hero(sec) {
      const slides = $$('.slide', sec), tabs = $$('.hero-nav button:not(.pause)', sec), word = $('.hero-word', sec), words = tabs.map(t => t.textContent), N = slides.length;
      const moves = [[1.14, 1.02, 1, -1], [1.02, 1.14, 0, -1.5], [1.15, 1.05, -2, 1.5], [1.04, 1.15, 2, -1]];
      const from = sec.dataset.wipe === 'up' ? ['inset(100% 0% 0% 0%)', 'inset(0% 0% 0% 0%)'] : ['polygon(118% 0%,118% 0%,100% 100%,100% 100%)', 'polygon(-18% 0%,118% 0%,100% 100%,-36% 100%)'];
      let i = 0, timer, busy, paused = calm, split;
      const drift = n => { const m = moves[n % 4]; if (!calm) gsap.fromTo($('img', slides[n]), { scale: m[0], xPercent: m[2] }, { scale: m[1], xPercent: m[3], duration: 9, ease: 'none', overwrite: true }); };
      const say = t => { if (split) split.revert(); word.textContent = t; if (calm) return; split = SplitText.create(word, { type: 'words,chars', mask: 'chars', charsClass: 'ch' }); gsap.from(split.chars, { yPercent: 115, duration: .9, stagger: .03, ease: 'power4.out' }); };
      const next = () => { clearTimeout(timer); if (!paused) timer = setTimeout(() => go((i + 1) % N), 5600); };
      function go(n) {
        if (n === i || busy) return; const a = slides[i], b = slides[n]; i = n;
        tabs.forEach((t, k) => t.setAttribute('aria-pressed', k === n));
        if (calm) { a.classList.remove('on'); b.classList.add('on'); say(words[n]); return; }
        busy = true; b.classList.add('on'); b.style.zIndex = 2; a.style.zIndex = 1; drift(n); say(words[n]);
        gsap.fromTo(b, { clipPath: from[0] }, { clipPath: from[1], duration: 1.25, ease: 'power3.inOut', onComplete() { a.classList.remove('on'); b.style.clipPath = ''; busy = false; next(); } });
      }
      tabs.forEach((t, n) => t.onclick = () => go(n));
      const p = $('.pause', sec); if (calm) p.hidden = true;
      p.onclick = () => { paused = !paused; p.textContent = paused ? 'Play' : 'Pause'; paused ? clearTimeout(timer) : next(); };
      document.addEventListener('visibilitychange', () => document.hidden ? clearTimeout(timer) : next());
      drift(0); say(words[0]); next();
    },
    text(sec) {
      if (calm) return;
      $$('.rise', sec).forEach(h => SplitText.create(h, { type: 'lines', mask: 'lines', linesClass: 'ln', autoSplit: true, onSplit: s => gsap.from(s.lines, { yPercent: 115, duration: 1.1, stagger: .1, ease: 'power4.out', scrollTrigger: { trigger: h, start: 'top 82%' } }) }));
      $$('.ink', sec).forEach(p => SplitText.create(p, { type: 'words', autoSplit: true, onSplit: s => gsap.fromTo(s.words, { opacity: .22 }, { opacity: 1, stagger: .5, ease: 'none', scrollTrigger: { trigger: p, start: 'top 80%', end: 'bottom 50%', scrub: .4 } }) }));
    },
    colour(sec) {
      const clip = $('clipPath', sec);
      if (calm) { clip.innerHTML = '<rect width="1600" height="900"/>'; return; }
      const spots = JSON.parse(sec.dataset.spots).map(([cx, cy, rx, ry]) => { const c = document.createElementNS(NS, 'ellipse'); Object.entries({ cx, cy, rx: 0, ry: 0 }).forEach(([k, v]) => c.setAttribute(k, v)); c._r = [rx || 92, ry || 300]; return clip.appendChild(c); });
      const tl = pinned(sec, 1.9);
      spots.forEach((c, n) => tl.to(c, { attr: { rx: c._r[0], ry: c._r[1] }, duration: .5, ease: 'back.out(1.6)' }, .1 + n * .3));
      const end = .3 + spots.length * .3;
      tl.to(spots, { attr: { rx: 1700, ry: 1700 }, duration: 1.4, ease: 'power2.in' }, end).fromTo($('svg', sec), { scale: 1.12 }, { scale: 1, duration: end + 1.4 }, 0).to({}, { duration: .4 });
    },
    badge(sec) {
      const path = $('clipPath path', sec), T = s => ({ attr: { transform: `translate(800 430) scale(${s})` } }), big = +sec.dataset.scale || 8.4;
      if (calm) { path.setAttribute('transform', 'translate(800 430) scale(1.9)'); return; }
      const tl = pinned(sec, 1.7);
      tl.fromTo(path, T(1), { ...T(big), duration: 2, ease: 'power2.in' }, .2).fromTo($('image', sec), { scale: .62, svgOrigin: sec.dataset.origin || '800 330' }, { scale: 1, duration: 2.2, ease: 'power1.out' }, 0)
        .to($('.b-left', sec), { xPercent: -150, duration: 1.3, ease: 'power2.in' }, .3).to($('.b-right', sec), { xPercent: 150, duration: 1.3, ease: 'power2.in' }, .3)
        .from($('.b-card', sec), { yPercent: 40, autoAlpha: 0, duration: .5, ease: 'power2.out' }, 2.1).to({}, { duration: .6 });
    },
    row(sec) {
      /* One photo cut into eight children, so each can jump on their own */
      const box = $('.row-kids', sec), cuts = JSON.parse(box.dataset.cuts), src = getComputedStyle(box).getPropertyValue('--img');
      const kids = cuts.slice(1).map((c, n) => { const k = document.createElement('i'), l = cuts[n]; k.style.cssText = `left:${l * 100}%;width:${(c - l) * 100}%;background-image:${src};background-size:${100 / (c - l)}% 100%;background-position:${l / (1 - (c - l)) * 100}% 0`; return box.appendChild(k); });
      if (calm) return;
      const jump = k => { if (!gsap.isTweening(k)) gsap.timeline().to(k, { yPercent: -13, duration: .24, ease: 'power2.out' }).to(k, { yPercent: 0, duration: .5, ease: 'bounce.out' }); };
      kids.forEach(k => { k.onpointerenter = k.onpointerdown = () => jump(k); });
      gsap.fromTo(box, { x: () => innerWidth * .22 }, { x: () => Math.min(0, innerWidth - box.offsetWidth), ease: 'none', scrollTrigger: { trigger: sec, start: 'top 85%', end: 'bottom 30%', scrub: .6, invalidateOnRefresh: true } });
      ScrollTrigger.create({ trigger: box, start: 'top 65%', onEnter: () => kids.forEach((k, n) => gsap.delayedCall(n * .09, jump, [k])) });
    },
    /* Design 2: name and looping motto; on scroll they lift away while the small photo opens to full screen */
    open(sec) {
      const words = $$('.motto i', sec), view = $('.view', sec), img = $('img', view), card = $('.open-card', sec), btn = $('.pause', sec);
      if (calm) { btn.remove(); return; }
      const loop = gsap.timeline({ repeat: -1, repeatDelay: .5 })
        .fromTo(words, { yPercent: 115 }, { yPercent: 0, duration: 1, stagger: .28, ease: 'power3.out' })
        .to(words, { yPercent: -115, duration: .8, stagger: .12, ease: 'power3.in' }, '+=3.2');
      let held = false; btn.onclick = () => { held = !held; loop.paused(held); btn.textContent = held ? 'Play' : 'Pause'; };
      const phone = matchMedia('(max-width:860px)').matches, from = phone ? 'inset(57% 12% 9% 12%)' : 'inset(60% 35% 5% 35%)';
      pinned(sec, 1.6, { onToggle: s => { if (!held) loop.paused(!s.isActive && s.progress === 1); } })
        .fromTo(view, { clipPath: from }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'power2.inOut' }, 0)
        .fromTo(img, { scale: phone ? .8 : .37, yPercent: phone ? 24 : 27.5 }, { scale: 1, yPercent: 0, duration: 1.2, ease: 'power2.inOut' }, 0)
        .to($('.name', sec), { y: () => -innerHeight * .75, duration: .95, ease: 'power1.in' }, 0)
        .to($('.motto-wrap', sec), { y: () => -innerHeight * .95, duration: .95, ease: 'power1.in' }, .06)
        .from(card, { yPercent: 105, duration: .45, ease: 'power2.out' }, 1.15).to({}, { duration: .4 });
      gsap.from($('.name', sec), { autoAlpha: 0, duration: .9, ease: 'power2.out' });
    },
    /* Panels stack like cards; the one underneath steps back */
    stack(sec) {
      if (calm) return;
      const ps = $$('.panel-full', sec);
      ps.forEach((p, n) => { gsap.fromTo($('img', p), { scale: 1.2 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: p, start: 'top bottom', end: 'top top', scrub: true } }); if (ps[n + 1]) gsap.to($('.inner-full', p), { scale: .9, opacity: .35, ease: 'none', scrollTrigger: { trigger: ps[n + 1], start: 'top bottom', end: 'top top', scrub: true } }); });
    },
    /* Lines draw themselves once, when they come into view */
    draw(sec) {
      if (calm) return;
      const s = $$('.stroke', sec), n = $$('.note', sec); gsap.set(s, { drawSVG: '0%' }); gsap.set(n, { autoAlpha: 0 });
      gsap.timeline({ scrollTrigger: { trigger: $('svg.draw', sec), start: 'top 62%' } }).to(s, { drawSVG: '100%', duration: +sec.dataset.speed || .8, stagger: .25, ease: 'power2.inOut' }).to(n, { autoAlpha: 1, stagger: .15, duration: .3 }, .5);
      FX.text(sec);
    },
    /* A photo follows the pointer along a list */
    peek(sec) {
      FX.text(sec); const pic = $('.peek-pic', sec); if (calm || !matchMedia('(hover:hover)').matches) return;
      const img = $('img', pic), x = gsap.quickTo(pic, 'x', { duration: .5, ease: 'power3' }), y = gsap.quickTo(pic, 'y', { duration: .5, ease: 'power3' });
      gsap.set(pic, { autoAlpha: 0, scale: .8 });
      $$('[data-pic]', sec).forEach(r => { r.onpointerenter = () => { img.src = r.dataset.pic; gsap.to(pic, { autoAlpha: 1, scale: 1, duration: .35 }); }; });
      sec.addEventListener('pointermove', e => { const b = sec.getBoundingClientRect(); x(e.clientX - b.left + 30); y(e.clientY - b.top - 120); });
      $('.peek-list', sec).addEventListener('pointerleave', () => gsap.to(pic, { autoAlpha: 0, scale: .8, duration: .3 }));
    },
    /* Design 3: one quiet entrance per section */
    soft(sec) {
      if (calm) return;
      $$('.soft', sec).forEach(e => gsap.from(e, { clipPath: 'inset(0% 0% 100% 0%)', duration: 1, ease: 'power3.inOut', scrollTrigger: { trigger: e, start: 'top 85%' } }));
    },
    pen(sec, data) {
      const cv = $('canvas', sec); if (calm || !data) { cv.remove(); return; }
      const ctx = cv.getContext('2d'), P = { a: 0, b: 0 }, ink = sec.dataset.ink || '#0d3f2e';
      const prep = L => { let sum = 0; const s = L.map(f => { let len = 0; for (let k = 2; k < f.length; k += 2) len += Math.hypot(f[k] - f[k - 2], f[k + 1] - f[k - 1]); const o = { f, at: sum, len }; sum += len; return o; }); return { s, sum }; };
      const A = prep(data.a), B = prep(data.b); let k = 1;
      const run = (set, p, w) => {
        const reach = set.sum * p; ctx.lineWidth = w; ctx.beginPath();
        for (const { f, at } of set.s) { if (at > reach) break; let left = reach - at; ctx.moveTo(f[0], f[1]); for (let n = 2; n < f.length; n += 2) { const dx = f[n] - f[n - 2], dy = f[n + 1] - f[n - 1], d = Math.hypot(dx, dy); if (d > left) { ctx.lineTo(f[n - 2] + dx * left / d, f[n - 1] + dy * left / d); break; } ctx.lineTo(f[n], f[n + 1]); left -= d; } }
        ctx.stroke();
      };
      const paint = () => { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.setTransform(k, 0, 0, k, 0, 0); ctx.strokeStyle = ink; ctx.lineCap = ctx.lineJoin = 'round'; run(A, P.a, 1.3); run(B, P.b, 1.7); };
      const size = () => { const d = Math.min(devicePixelRatio || 1, 2); cv.width = cv.offsetWidth * d; cv.height = cv.offsetHeight * d; k = cv.width / data.w; paint(); };
      size(); ScrollTrigger.addEventListener('refresh', size);
      const st = $$('.stroke', sec), nt = $$('.note', sec), tl = pinned(sec, 3.1);
      gsap.set(st, { drawSVG: '0%' }); gsap.set(nt, { autoAlpha: 0 });
      tl.to(P, { b: 1, duration: 2, onUpdate: paint }, 0).to(P, { a: 1, duration: 1.7, onUpdate: paint }, .7)
        .fromTo($('.sheet img', sec), { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'power1.inOut' }, 2.6).to(cv, { opacity: 0, duration: .5 }, 3.35);
      st.forEach((s, n) => { tl.to(s, { drawSVG: '100%', duration: .4 }, 3.8 + n * .3); }); nt.forEach((t, n) => tl.to(t, { autoAlpha: 1, duration: .15 }, 4.4 + n * .35));
      tl.to({}, { duration: .5 });
    },
    zoom(sec) {
      const svg = $('svg', sec); if (calm) { svg.remove(); return; }
      const t = $('text', sec), g = $('mask g', sec), wall = $('.wall', sec), y = +t.getAttribute('y'), c = t.getExtentOfChar(+sec.dataset.letter), ox = c.x + c.width / 2, oy = y - (+sec.dataset.lift || 118), wide = t.getComputedTextLength(), z = { s: 1 };
      const fit = () => Math.min(1.15, Math.min(1600, 900 * innerWidth / innerHeight) * .92 / wide);
      const draw = () => { const f = fit(), q = Math.min(1, Math.log(z.s / f) / Math.log(8)), x0 = 800 + (ox - 800) * f; g.setAttribute('transform', `translate(${x0 + (800 - x0) * q} ${oy + (450 - oy) * q}) scale(${z.s}) translate(${-ox} ${-oy})`); };
      z.s = fit(); draw(); const tl = pinned(sec, 2.2); addEventListener('resize', () => { if (!tl.progress()) { z.s = fit(); draw(); } });
      tl.fromTo(z, { s: fit }, { s: 46, duration: 2.4, ease: 'power3.in', onUpdate: draw }, 0).set(wall, { autoAlpha: 0 }, 2.4)
        .fromTo($(':scope > img', sec), { scale: 1.3 }, { scale: 1, duration: 2.6, ease: 'power1.out' }, 0).from($('.z-card', sec), { autoAlpha: 0, y: 50, duration: .5, ease: 'power2.out' }, 2).to({}, { duration: .5 });
    },
    day(sec) {
      if (calm) return;
      const imgs = $$('.day-photos img', sec), li = $$('.day-text li', sec), hh = $('.hh', sec), mm = $('.mm', sec), times = li.map(l => { const [h, m] = l.dataset.time.split(':'); return h * 60 + +m; }), t = { m: times[0] }, pad = n => String(n).padStart(2, '0');
      gsap.set(imgs.slice(1), { clipPath: 'inset(100% 0% 0% 0%)' }); gsap.set(li.slice(1), { autoAlpha: 0 }); gsap.set(sec, { backgroundColor: li[0].dataset.sky });
      const tick = () => { const m = Math.round(t.m / 5) * 5; hh.textContent = pad(m / 60 | 0); mm.textContent = pad(m % 60); }; tick();
      const tl = pinned(sec, li.length * .9);
      for (let n = 1; n < li.length; n++) {
        const at = n * 1.2 - .5;
        tl.to(t, { m: times[n], duration: .7, ease: 'power1.inOut', onUpdate: tick }, at).to(imgs[n], { clipPath: 'inset(0% 0% 0% 0%)', duration: .7, ease: 'power2.inOut' }, at)
          .fromTo(imgs[n], { scale: 1.25 }, { scale: 1, duration: 1.1, ease: 'power2.out' }, at).to(sec, { backgroundColor: li[n].dataset.sky, duration: .5 }, at + .1)
          .to(li[n - 1], { autoAlpha: 0, y: -24, duration: .25 }, at).fromTo(li[n], { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: .3 }, at + .35);
      }
      tl.to({}, { duration: .6 });
    },
    kit(sec) {
      if (calm) return;
      const track = $('.track', sec), dist = () => track.scrollWidth - innerWidth;
      const slide = gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: sec, start: 'top top', end: () => '+=' + dist() * .85, pin: true, scrub: .6, invalidateOnRefresh: true, anticipatePin: 1 } });
      $$('figcaption', sec).forEach(f => gsap.from(f, { x: 140, ease: 'none', scrollTrigger: { trigger: f.parentNode, containerAnimation: slide, start: 'left right', end: 'left 25%', scrub: true } }));
      sec.addEventListener('focusin', e => { const f = e.target.closest('figure'); if (f && e.target.matches(':focus-visible')) { const s = slide.scrollTrigger; lenis.scrollTo(s.start + Math.min(1, f.offsetLeft / dist()) * (s.end - s.start), { immediate: true }); } });
    },
    book(sec) {
      const leaves = $$('.leaf', sec).reverse(), bk = $('.book', sec);
      if (calm) { gsap.set(bk, { xPercent: 50 }); gsap.set(leaves[0], { rotationY: -180 }); return; }
      leaves.forEach((l, n) => gsap.set(l, { z: (leaves.length - n) * 1.5 }));
      const tl = pinned(sec, leaves.length * .8 + .3);
      tl.to(bk, { xPercent: 50, duration: 1, ease: 'power1.inOut' }, .2);
      leaves.forEach((l, n) => tl.to(l, { rotationY: -180, duration: 1, ease: 'power1.inOut' }, .2 + n * 1.25).to(l, { z: (n + 1) * 1.5, duration: .02 }, .7 + n * 1.25));
      tl.to({}, { duration: .5 });
    }
  };

  (async () => {
    const pen = $('[data-fx=pen]');
    const [lines] = await Promise.all([pen ? fetch(pen.dataset.lines).then(r => r.json()).catch(() => null) : null, Promise.race([document.fonts.ready.then(() => Promise.all([...document.querySelectorAll('[data-fx=zoom] text')].map(t => { const c = getComputedStyle(t); return document.fonts.load(`${c.fontWeight} 100px ${c.fontFamily}`, t.textContent).catch(() => {}); }))), new Promise(r => setTimeout(r, 3000))])]);
    $$('[data-fx]').forEach(s => { try { FX[s.dataset.fx](s, lines); } catch (e) { console.error(s.dataset.fx, e); } });
    ScrollTrigger.refresh();
    if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t) lenis ? lenis.scrollTo(t, { immediate: true }) : t.scrollIntoView(); }
  })();
})();
