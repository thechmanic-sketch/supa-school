/* Fills lists from the school facts, runs the forms and the store. */
(function () {
  var S = SCHOOL, e = SUPA.esc, all = function (q) { return Array.prototype.slice.call(document.querySelectorAll(q)); };

  /* Photo reveals */
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }); }, { threshold: 0.15 });
    var watch = function () { all('.pic:not(.in)').forEach(function (p) { io.observe(p); }); };
    document.documentElement.classList.add('ready');
  } else var watch = function () {};

  var starters = [
    { title: 'Welcome back: Term 1 information', body: 'Gates open at 07:00 on the first day. Please label blazers, hats and lunch boxes.', when: 'For all parents' },
    { title: 'Aftercare bookings are open', body: 'Aftercare runs until 17:00. Phone the office to book a place for Term 1.', when: 'For all parents' }
  ];
  all('[data-notices]').forEach(function (ul) {
    var mine = SUPA.get('notices').filter(function (n) { return n.audience === 'All' || n.audience === 'All Parents'; })
      .map(function (n) { return { title: n.title, body: n.body, when: 'Published ' + SUPA.day(n.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }) }; });
    ul.innerHTML = mine.concat(starters).slice(0, +ul.dataset.notices).map(function (n) { return '<li><h3>' + e(n.title) + '</h3><p>' + SUPA.format(n.body) + '</p><small>' + e(n.when) + '</small></li>'; }).join('');
  });
  all('[data-dates]').forEach(function (ul) {
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var next = S.dates.filter(function (d) { return SUPA.day(d.date) >= today; });
    ul.innerHTML = (next.length ? next : S.dates).slice(0, +ul.dataset.dates).map(function (d) { var t = SUPA.day(d.date); return '<li class="when"><time class="big" datetime="' + d.date + '">' + t.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + '<span>' + t.toLocaleDateString('en-GB', { weekday: 'long' }) + '</span></time><div><h3>' + e(d.title) + '</h3><p>' + e(d.text) + '</p></div></li>'; }).join('');
  });
  all('[data-staff]').forEach(function (d) { d.innerHTML = S.staff.map(function (p) { return '<div><dt>' + e(p.name) + '</dt><dd>' + e(p.role) + '</dd></div>'; }).join(''); });
  all('[data-policies]').forEach(function (d) { d.innerHTML = S.policies.map(function (p) { return '<details><summary>' + e(p.title) + '</summary><p>' + e(p.text) + '</p></details>'; }).join(''); });
  all('[data-documents]').forEach(function (u) { u.innerHTML = S.admissions.documents.map(function (x) { return '<li>' + e(x) + '</li>'; }).join(''); });

  /* Forms: saved in this browser, then picked up by Lwazi Connect */
  if (/visit=1/.test(location.search)) all('[name=visit]').forEach(function (c) { c.checked = true; });
  all('form[data-form]').forEach(function (f) {
    f.onsubmit = function (ev) {
      ev.preventDefault();
      var v = {}; new FormData(f).forEach(function (val, k) { v[k] = SUPA.clean(val, 300); });
      var saved, html;
      if (f.dataset.form === 'enquiry') {
        saved = SUPA.add('enquiries', 'WEB', { name: v.child, grade: v.grade, dob: v.dob, parent: v.parent, phone: v.phone, visit: !!v.visit, status: 'pending' });
        html = saved && '<h2>Enquiry sent</h2><p>Your reference is <strong>' + saved.id + '</strong>. The office will phone ' + e(v.phone) + (v.visit ? ' to arrange your visit.' : '.') + '</p>';
      } else {
        saved = SUPA.add('absences', 'ABS', { child: v.child, cls: v.cls, from: v.from, reason: v.reason, parent: v.parent, phone: v.phone });
        html = saved && '<h2>Absence reported</h2><p>The office has your message about ' + e(v.child) + '. If your child is away for more than three days, please bring a doctor\u2019s note.</p>';
      }
      var d = document.createElement('div'); d.className = 'done'; d.tabIndex = -1;
      d.innerHTML = html || '<h2>That did not save</h2><p>Your browser is blocking storage for this page. Phone the office on ' + e(S.phone) + ' instead.</p>';
      if (saved) f.replaceWith(d); else f.prepend(d);
      d.focus();
    };
  });

  /* Store */
  var cartBox = document.getElementById('cart');
  if (cartBox) {
    var find = function (id) { return S.products.filter(function (p) { return p.id === id; })[0]; };
    var cart = SUPA.get('cart').filter(function (l) { return find(l.id); });
    all('[data-goods]').forEach(function (g) {
      var ev = g.dataset.goods === 'events';
      g.innerHTML = S.products.filter(function (p) { return (p.group === 'Events') === ev; }).map(function (p) {
        return ev ? '<div class="ticket"><h3>' + e(p.name) + '</h3><p>' + e(p.when) + '</p><p class="price">' + SUPA.rand(p.price) + '</p><button class="btn gold" data-add="' + p.id + '">Add<span class="sr"> ' + e(p.name) + '</span></button></div>'
          : '<div><div class="pic"><img src="' + p.image + '" alt="' + e(p.name) + '" loading="lazy"></div><h3>' + e(p.name) + '</h3><p class="price">' + SUPA.rand(p.price) + '</p><div class="buy"><select aria-label="Size for ' + e(p.name) + '">' + p.sizes.map(function (s) { return '<option>' + e(s) + '</option>'; }).join('') + '</select><button class="btn" data-add="' + p.id + '">Add<span class="sr"> ' + e(p.name) + '</span></button></div></div>';
      }).join('');
    });
    var total = function () { return cart.reduce(function (a, l) { return a + find(l.id).price * l.qty; }, 0); };
    var draw = function () {
      SUPA.set('cart', cart);
      if (!cart.length) { cartBox.innerHTML = '<h2 style="font-size:1.6rem;margin-bottom:12px">Your order</h2><p class="note">Nothing here yet. Add an item to start.</p>'; return; }
      cartBox.innerHTML = '<h2 style="font-size:1.6rem;margin-bottom:0">Your order</h2><ul>' + cart.map(function (l, i) { var p = find(l.id); return '<li><span>' + l.qty + ' x ' + e(p.name) + (l.size ? ', ' + e(l.size) : '') + '</span><span>' + SUPA.rand(p.price * l.qty) + '</span><button data-remove="' + i + '">Remove<span class="sr"> ' + e(p.name) + '</span></button></li>'; }).join('') + '</ul><div class="total"><span>Total</span><span>' + SUPA.rand(total()) + '</span></div>' +
        '<form><div class="field"><label for="s1">Learner\u2019s name and surname</label><input id="s1" name="learner" required maxlength="60" placeholder="Amahle Dlamini"></div><div class="field"><label for="s2">Class</label><input id="s2" name="cls" required maxlength="20" placeholder="Grade 7A"></div><div class="field"><label for="s3">Your name</label><input id="s3" name="parent" required maxlength="60" autocomplete="name"></div><button class="btn gold" style="width:100%">Pay ' + SUPA.rand(total()) + ' (test payment)</button><p class="note" style="margin-top:10px">Demo checkout. No card is needed and no money moves.</p></form>';
      cartBox.querySelector('form').onsubmit = function (ev) {
        ev.preventDefault(); var d = new FormData(ev.target);
        var o = SUPA.add('orders', 'ORD', { learner: SUPA.clean(d.get('learner'), 60), cls: SUPA.clean(d.get('cls'), 20), parent: SUPA.clean(d.get('parent'), 60), total: total(), items: cart.map(function (l) { return l.qty + ' x ' + find(l.id).name + (l.size ? ' (' + l.size + ')' : ''); }), status: 'new' });
        if (!o) { alert('Your browser is blocking storage, so the order did not save.'); return; }
        cart = []; draw();
        cartBox.innerHTML = '<div class="done" tabindex="-1"><h2 style="font-size:1.6rem">Order paid</h2><p>Order <strong>' + o.id + '</strong> for ' + o.learner + ', ' + SUPA.rand(o.total) + '.</p><p>The school has it now. We will tell you when it is ready to collect.</p></div>';
        cartBox.firstChild.focus();
      };
    };
    document.addEventListener('click', function (ev) {
      var a = ev.target.closest('[data-add]'), r = ev.target.closest('[data-remove]');
      if (a) {
        var sel = a.parentNode.querySelector('select'), size = sel ? sel.value : '';
        var line = cart.filter(function (l) { return l.id === a.dataset.add && l.size === size; })[0];
        if (line) line.qty++; else cart.push({ id: a.dataset.add, size: size, qty: 1 });
        draw(); cartBox.classList.remove('bump'); void cartBox.offsetWidth; cartBox.classList.add('bump');
      }
      if (r) { cart.splice(+r.dataset.remove, 1); draw(); }
    });
    draw();
  }
  watch();
})();
