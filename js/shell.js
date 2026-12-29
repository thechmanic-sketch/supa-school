/* Design switcher, header, full menu, footer and every inner page.
   Runs before pages.js, which fills the lists, forms and store. */
(function () {
  var e = SUPA.esc, S = SCHOOL, D = window.DESIGN, q = new URLSearchParams(location.search), id = q.get('p'), $ = function (s) { return document.querySelector(s); };
  SUPA.api = '../api/school';
  S.products.forEach(function (p) { if (p.image) p.image = (D.goods && D.goods[p.id]) || '../primary/img/' + p.id + '.jpg'; });
  var here = location.pathname.split('/').pop() || 'index.html';
  var url = function (p) { return p === 'portal' ? '../portal/index.html' : 'page.html?p=' + p; };
  var designs = [['primary', 'Design 1', 'The Exercise Book'], ['formal', 'Design 2', 'The Formal School'], ['classic', 'Design 3', 'The Classic School']];
  var bar = document.createElement('nav'); bar.className = 'designs'; bar.setAttribute('aria-label', 'Choose a design');
  bar.innerHTML = designs.map(function (d) { return '<a href="../' + d[0] + '/' + here + e(location.search) + '"' + (d[0] === D.key ? ' aria-current="true"' : '') + '><b>' + d[1] + '</b> <span>' + d[2] + '</span></a>'; }).join('') ;
  document.body.prepend(bar);

  var groups = MENU.map(function (g) { return '<div><h2>' + e(g[0]) + '</h2><ul>' + g[1].map(function (p) { return '<li><a href="' + url(p[0]) + '"' + (p[0] === id ? ' aria-current="page"' : '') + '>' + e(p[1]) + '</a></li>'; }).join('') + '</ul></div>'; }).join('');
  var quick = [['term-dates', 'Term dates'], ['store', 'Store'], ['contact', 'Contact']];
  var top = $('#top'), brand = '<a class="brand" href="index.html">' + D.logo + '<span>' + D.name + '</span></a>', login = '<a href="../portal/index.html">Parent and staff login</a>';
  var quickNav = '<nav class="quick" aria-label="Quick links">' + quick.map(function (l) { return '<a href="' + url(l[0]) + '">' + l[1] + '</a>'; }).join('') + login + '</nav>';
  var apply = '<a class="apply" href="' + url('enquire') + '">Apply</a>', menuBtn = '<button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu">Menu</button>';
  /* Each design puts its menu somewhere different */
  if (D.nav === 'bar') {
    top.innerHTML = '<div class="crest-row">' + quickNav + brand + '<div class="right">' + apply + menuBtn + '</div></div><nav class="bar" aria-label="Main">' + MENU.map(function (g) { return '<div class="drop"><button type="button" aria-expanded="false">' + e(g[0]) + '</button><ul>' + g[1].map(function (p) { return '<li><a href="' + url(p[0]) + '">' + e(p[1]) + '</a></li>'; }).join('') + '</ul></div>'; }).join('') + '</nav>';
    var drops = [].slice.call(top.querySelectorAll('.drop')), shut = function (not) { drops.forEach(function (d) { if (d !== not) { d.classList.remove('open'); d.firstChild.setAttribute('aria-expanded', 'false'); } }); };
    drops.forEach(function (d) {
      var set = function (o) { shut(d); d.classList.toggle('open', o); d.firstChild.setAttribute('aria-expanded', o); };
      d.firstChild.onclick = function () { set(!d.classList.contains('open') || d.dataset.hover === '1'); d.dataset.hover = ''; };
      d.onpointerenter = function (ev) { if (ev.pointerType === 'mouse') { set(true); d.dataset.hover = '1'; } }; d.onpointerleave = function (ev) { if (ev.pointerType === 'mouse') set(false); };
    });
    addEventListener('keydown', function (ev) { if (ev.key === 'Escape') { var o = top.querySelector('.drop.open button'); shut(); if (o) o.focus(); } });
    document.addEventListener('click', function (ev) { if (!ev.target.closest('.drop')) shut(); });
  } else if (D.nav === 'side') {
    top.innerHTML = brand + '<nav class="side" aria-label="Main" data-lenis-prevent>' + MENU.map(function (g) { var open = g[1].some(function (p) { return p[0] === id; }); return '<details name="side"' + (open ? ' open' : '') + '><summary>' + e(g[0]) + '</summary><ul>' + g[1].map(function (p) { return '<li><a href="' + url(p[0]) + '"' + (p[0] === id ? ' aria-current="page"' : '') + '>' + e(p[1]) + '</a></li>'; }).join('') + '</ul></details>'; }).join('') + '</nav>' + quickNav + apply;
    var tabs = document.createElement('nav'); tabs.className = 'tabs'; tabs.setAttribute('aria-label', 'Phone menu');
    tabs.innerHTML = '<a href="index.html">Home</a><a href="' + url('term-dates') + '">Dates</a><a href="' + url('store') + '">Store</a><a href="' + url('enquire') + '">Apply</a>' + menuBtn; document.body.appendChild(tabs);
  } else top.innerHTML = brand + quickNav + apply + menuBtn;
  var menu = document.createElement('div'); menu.id = 'menu'; menu.className = 'bigmenu'; menu.hidden = true; menu.setAttribute('data-lenis-prevent', '');
  menu.innerHTML = '<nav aria-label="All pages">' + groups + '<div><h2>Quick links</h2><ul><li><a href="' + url('store') + '">Online store</a></li><li><a href="' + url('contact') + '">Contact us</a></li><li>' + login + '</li></ul></div></nav>';
  top.after(menu);
  var btn = $('.menu-btn');
  function toggle(o) { menu.hidden = !o; btn.setAttribute('aria-expanded', o); btn.textContent = o ? 'Close' : 'Menu'; document.body.classList.toggle('menu-open', o); if (window.lenis) o ? lenis.stop() : lenis.start(); if (o && window.gsap && !matchMedia('(prefers-reduced-motion: reduce)').matches) { gsap.fromTo(menu, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: .6, ease: 'power3.inOut' }); gsap.from(menu.querySelectorAll('nav>div'), { y: 34, opacity: 0, duration: .5, stagger: .035, delay: .2, ease: 'power3.out' }); } }
  btn.onclick = function () { toggle(menu.hidden); };
  addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && !menu.hidden) { toggle(false); btn.focus(); } });

  $('#foot').innerHTML = '<div class="foot-top"><p class="foot-name">' + D.name + '</p><p>' + e(S.phone) + '<br>' + e(S.email) + '<br>' + e(S.address) + '<br>' + e(S.officeHours) + '</p></div><nav aria-label="Footer">' + groups + '</nav><p class="small">Demonstration website by Techmanic and Stoneface Communications. The school, people, dates and fees are fictional, and the photos are AI-generated. No real payments are taken.</p>';

  /* Inner pages */
  var main = $('#page'); if (!main) return;
  var F = function (l, n, more) { return '<div class="field"><label for="f-' + n + '">' + l + '</label><input id="f-' + n + '" name="' + n + '" required maxlength="60" ' + (more || '') + '></div>'; };
  var row = function (a, b) { return '<div class="pair">' + a + b + '</div>'; };
  var special = {
    enquire: ['Admissions', 'Apply for ' + S.admissions.intake, 'Send this form and the office will phone you to arrange a visit.', '<form class="panel" data-form="enquiry">' + F('Child’s name and surname', 'child') + row('<div class="field"><label for="f-grade">Grade in ' + S.admissions.intake + '</label><select id="f-grade" name="grade">' + ['R', 1, 2, 3, 4, 5, 6, 7].map(function (g) { return '<option>Grade ' + g + '</option>'; }).join('') + '</select></div>', F('Date of birth', 'dob', 'type="date"')) + row(F('Your name', 'parent', 'autocomplete="name"'), F('Phone number', 'phone', 'type="tel" maxlength="20" autocomplete="tel"')) + '<label class="check"><input type="checkbox" name="visit"> I would like to visit the school</label><label class="check"><input type="checkbox" required> The school may use these details to contact me about this enquiry</label><button class="btn">Send enquiry</button></form>'],
    absence: ['Parents', 'Report an absence', 'Tell us before 08:00 if your child will be away.', '<form class="panel" data-form="absence">' + F('Learner’s name and surname', 'child') + row(F('Class', 'cls', 'placeholder="Grade 7A"'), F('First day away', 'from', 'type="date"')) + '<div class="field"><label for="f-reason">Reason</label><textarea id="f-reason" name="reason" required maxlength="300"></textarea></div>' + row(F('Your name', 'parent', 'autocomplete="name"'), F('Phone number', 'phone', 'type="tel" maxlength="20" autocomplete="tel"')) + '<button class="btn">Send to the office</button></form>'],
    store: ['Parents', 'School store', 'Order uniform and pay for events here. The office packs orders for collection.', '<div class="shop"><div><h2>Uniform and stationery</h2><div class="goods" data-goods="uniform"></div><h2 id="events">Events and gifts</h2><div data-goods="events"></div></div><aside id="cart" class="panel"></aside></div>'],
    contact: ['Community', 'Contact us', 'The office is open ' + S.officeHours + '.', '<dl class="table"><div><dt>Phone</dt><dd>' + e(S.phone) + '</dd></div><div><dt>Email</dt><dd>' + e(S.email) + '</dd></div><div><dt>Address</dt><dd>' + e(S.address) + '</dd></div></dl><p class="actions"><a class="btn" href="' + url('absence') + '">Report an absence</a> <button type="button" class="btn alt" data-chat>Ask the school assistant</button></p>']
  };
  var group, page; MENU.forEach(function (g) { g[1].forEach(function (p) { if (p[0] === id) { group = g; page = p; } }); });
  var lists = {
    staff: '<dl class="table" data-staff></dl>', dates: '<ul class="list" data-dates="9"></ul>', notices: '<ul class="list" data-notices="9"></ul>', policies: '<div class="folds" data-policies></div>', documents: '<ul class="ticks" data-documents></ul>',
    subjects: '<ul class="ticks">' + S.subjects.replace(' and ', ', ').split(', ').map(function (x) { return '<li>' + e(x) + '</li>'; }).join('') + '</ul>',
    gallery: '<div class="gallery">' + D.gallery.map(function (g) { return '<img src="' + g[0] + '" alt="' + e(g[1]) + '" loading="lazy">'; }).join('') + '</div>'
  };
  var act = { visit: ['Book a visit', url('enquire') + '&visit=1'], enquire: ['Send an enquiry', url('enquire')], portal: ['Open the parent portal', url('portal')], store: ['Go to the store', url('store')], absence: ['Report an absence', url('absence')] };
  var name, title, lead, body = '';
  if (special[id]) { name = special[id][0]; title = special[id][1]; lead = special[id][2]; body = special[id][3]; }
  else if (page) {
    name = group[0]; title = page[1]; lead = page[2]; var L = page[3];
    if (typeof L === 'string') body = lists[L]; else if (L && Array.isArray(L[0])) body = '<dl class="table">' + L.map(function (r) { return '<div><dt>' + e(r[0]) + '</dt><dd>' + e(r[1]) + '</dd></div>'; }).join('') + '</dl>'; else if (L) body = '<ul class="ticks">' + L.map(function (x) { return '<li>' + e(x) + '</li>'; }).join('') + '</ul>';
    if (page[4]) body += '<p class="actions"><a class="btn" href="' + act[page[4]][1] + '">' + act[page[4]][0] + '</a></p>';
  } else { name = 'Our school'; title = 'We can’t find that page'; lead = 'Open the menu to see every page, or ask the school assistant.'; }
  var sib = MENU.filter(function (g) { return g[0] === name; })[0], own = D.pics && D.pics[id], pic = own || (PHOTOS[id] && ['../pages-img/' + id + '.jpg', PHOTOS[id]]);
  document.title = title + ' | ' + D.name.replace(/<[^>]+>/g, '');
  main.innerHTML = '<header class="page-head">' + (pic ? '<img src="' + pic[0] + '" alt="' + e(pic[1]) + '" fetchpriority="high" onerror="this.remove()">' : '') + '<div class="plate"><p class="where">' + e(name) + '</p><h1>' + e(title) + '</h1></div></header><div class="page-body' + (id === 'store' ? ' wide' : '') + '">' + (id === 'store' ? '' : '<nav class="sib" aria-label="' + e(name) + '"><ul>' + sib[1].map(function (p) { return '<li><a href="' + url(p[0]) + '"' + (p[0] === id ? ' aria-current="page"' : '') + '>' + e(p[1]) + '</a></li>'; }).join('') + '</ul></nav>') + '<article>' + lead.split('\n\n').map(function (t, n) { return '<p class="' + (n ? '' : 'lead') + '">' + e(t) + '</p>'; }).join('') + body + '</article></div>';
})();
