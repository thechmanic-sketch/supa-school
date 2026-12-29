/* Header and footer on every website page. */
(function () {
  var e = SUPA.esc, S = SCHOOL, page = document.body.dataset.page;
  var links = [['about', 'About'], ['academics', 'Academics'], ['news', 'News and dates'], ['admissions', 'Admissions'], ['store', 'Store'], ['contact', 'Contact']];
  document.getElementById('top').innerHTML =
    '<div class="wrap"><a class="brand" href="index.html"><svg viewBox="0 0 38 44" aria-hidden="true"><defs><clipPath id="sh"><path d="M2 2h34v21c0 10-8 16-17 19C10 39 2 33 2 23z"/></clipPath></defs><g clip-path="url(#sh)"><path fill="#0f4a35" d="M0 0h38v44H0z"/><path fill="#f2b632" d="M-4 34 34-4h9L-4 43zM12 46 46 12v5L17 46z"/></g></svg>' + e(S.name) + '</a>' +
    '<button class="toggle" type="button" aria-expanded="false" aria-controls="menu">Menu</button><nav class="menu" id="menu" aria-label="Main">' +
    links.map(function (l) { return '<a href="' + l[0] + '.html"' + (page === l[0] ? ' aria-current="page"' : '') + '>' + l[1] + '</a>'; }).join('') +
    '<a class="login" href="portal/index.html">Parent and staff login</a></nav></div>';
  document.getElementById('foot').innerHTML = '<div class="wrap"><p>' + e(S.phone) + '<br>' + e(S.email) + '<br>' + e(S.address) + '</p><p>Demonstration website by Techmanic and Stoneface Communications. The school, people and dates are fictional, and the photos are AI-generated. No real payments are taken.</p></div>';

  var t = document.querySelector('.toggle'), m = document.getElementById('menu');
  function menu(o) { m.classList.toggle('open', o); t.setAttribute('aria-expanded', o); t.textContent = o ? 'Close' : 'Menu'; }
  t.onclick = function () { menu(!m.classList.contains('open')); };
  addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && m.classList.contains('open')) { menu(false); t.focus(); } });
})();
