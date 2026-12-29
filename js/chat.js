/* The Flafecon School Assistant chat bubble. Used by every design. */
(function () {
  var S = SCHOOL;

  /* Written replies, used until live AI is switched on. They read the same approved facts. */
  function written(q) {
    q = q.toLowerCase();
    var has = function (r) { return r.test(q); }, i, d;
    if (has(/\b(my (child|son|daughter)|marks?|report card|results|balance|owe)\b/)) return 'I can\u2019t see learner records. Use **Parent and staff login** at the top of the page, or phone the office on ' + S.phone + '.';
    for (i = 0; i < S.dates.length; i++) { d = S.dates[i]; if (q.indexOf(d.title.toLowerCase().split(' ')[0]) > -1 && !has(/grade 1\b.*(apply|place)/) && d.title.indexOf('Grade') !== 0) return '**' + d.title + '** is on ' + SUPA.day(d.date).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) + '. ' + d.text; }
    if (has(/appl|admission|enrol|register|place|join/)) return S.admissions.text + '\n\nHave these ready: ' + S.admissions.documents.join('; ') + '.';
    if (has(/uniform|blazer|\bhats?\b|tracksuit|stationery|buy|shop|store|price|cost/)) return S.products.filter(function (p) { return p.group !== 'Events'; }).map(function (p) { return p.name + ': ' + SUPA.rand(p.price); }).join('\n') + '\n\nYou can order these on the Store page.';
    if (has(/date|when|calendar|event|term|coming up/)) return S.dates.map(function (x) { return '**' + SUPA.day(x.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }) + '** ' + x.title; }).join('\n');
    if (has(/phone number|contact|email|address|where|office|call/)) return 'Phone ' + S.phone + ' or email ' + S.email + '.\n' + S.address + '.\nOffice hours: ' + S.officeHours + '.';
    if (has(/time|hours|open|start|finish|aftercare/)) return S.schoolDay;
    if (has(/absen|sick|late/)) return S.policies[1].text;
    if (has(/cell|phone/)) return S.policies[3].text;
    if (has(/conduct|rules|discipline/)) return S.policies[2].text;
    if (has(/privacy|popia|data/)) return S.policies[4].text;
    if (has(/subject|teach|\blearn|language|zulu/)) return 'We teach ' + S.subjects + '.';
    if (has(/sport|music|choir|activit|swim/)) return 'After school we offer ' + S.activities.charAt(0).toLowerCase() + S.activities.slice(1) + '.';
    if (has(/principal/)) return 'Our principal is ' + S.principal + '.';
    if (has(/^(hi|hello|hey|sawubona|good)/)) return 'Hello! Ask me about admissions, dates, uniform or school policies.';
    return 'I don\u2019t have that information. The office can help: ' + S.phone + ', ' + S.officeHours + '.';
  }

  var box = document.createElement('div');
  box.className = 'chat';
  box.innerHTML = '<section class="chat-panel" hidden aria-label="School Assistant, powered by Flafecon"><header><div><strong>School Assistant</strong><span>Powered by Flafecon</span></div><button type="button" class="chat-x" aria-label="Close chat">Close</button></header><div class="chat-log" aria-live="polite"></div><div class="chat-quick"></div><form><label class="sr" for="cq">Your question</label><input id="cq" maxlength="500" autocomplete="off" placeholder="Ask about the school"><button class="btn">Ask</button></form></section><button type="button" class="chat-open" aria-expanded="false">Ask a question<small>Powered by Flafecon</small></button>';
  document.body.appendChild(box);
  var panel = box.querySelector('.chat-panel'), log = box.querySelector('.chat-log'), opener = box.querySelector('.chat-open'), input = box.querySelector('input'), quick = box.querySelector('.chat-quick');
  var history = [], busy = false;
  function say(role, text) { var p = document.createElement('p'); p.className = role; p.innerHTML = SUPA.format(text); log.appendChild(p); log.scrollTop = log.scrollHeight; return p; }
  function show(o) { panel.hidden = !o; opener.hidden = o; opener.setAttribute('aria-expanded', o); if (o) { if (!log.children.length) say('bot', 'Hello! What would you like to know about ' + S.name + '?'); input.focus(); } else opener.focus(); }
  opener.onclick = function () { show(true); };
  box.querySelector('.chat-x').onclick = function () { show(false); };
  if (location.hash === '#ask') show(true); /* links such as page.html?p=apply#ask open the assistant */
  ['How do I apply for 2028?', 'When is Civvies Day?', 'What does the uniform cost?'].forEach(function (q) { var b = document.createElement('button'); b.type = 'button'; b.textContent = q; b.onclick = function () { send(q); }; quick.appendChild(b); });
  async function send(q) {
    q = q.trim(); if (!q || busy) return;
    busy = true; quick.hidden = true; input.value = ''; say('me', q);
    var wait = say('bot', 'Looking that up\u2026');
    var reply = await SUPA.ask({ mode: 'public', question: q, history: history }) || written(q);
    wait.remove(); say('bot', reply);
    history.push({ role: 'user', text: q }, { role: 'assistant', text: reply });
    busy = false;
  }
  box.querySelector('form').onsubmit = function (ev) { ev.preventDefault(); send(input.value); };
  document.querySelectorAll('[data-chat]').forEach(function (b) { b.onclick = function () { show(true); }; });
  addEventListener('keydown', function (ev) { if (ev.key !== 'Escape') return; if (!panel.hidden) show(false); });
})();
