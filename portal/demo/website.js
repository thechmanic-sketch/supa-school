/* Joins Lwazi Connect to the school website and the School Assistant.
   Website to CRM: enquiries, absences and store orders. CRM to website: notices. */
(() => {
const { D, S, V, A, F, NAV, esc, R, btn, link, plural, nice, person, learner, cls, here, inClass, myClasses, marksFor, pct, owing, kids, isOffice, status, taken } = LC;
SUPA.api = '../api/school';

// ---- website to CRM ----
function pull() {
  const T = DEMO.T, has = (t, id) => T(t).some(r => r.id === id), s = { school_id: DEMO.SID }, when = iso => new Date(+new Date(iso + 'T08:00') + DEMO_CLOCK.shift).toISOString(); let n = 0;
  const put = (t, r) => { if (!has(t, r.id)) { T(t).push(r); n++; } };
  SUPA.get('enquiries').forEach(e => put('admissions', { id: e.id, ...s, applicant_name: e.name, grade_applying: e.grade, dob: e.dob || null, parent_name: e.parent + (e.visit ? ', wants to visit' : ''), phone: e.phone, status: 'pending', submitted_at: when(e.date) }));
  SUPA.get('absences').forEach(a => { if (has('message_threads', a.id)) return; const who = 'web-' + a.id;
    put('profiles', { id: who, ...s, role: 'student', full_name: a.parent + ', website' }); // not staff and not a portal account
    put('message_threads', { id: a.id, ...s, created_by: who }); [who, 'admin', 'principal'].forEach((p, i) => put('thread_participants', { id: a.id + '-' + i, thread_id: a.id, profile_id: p }));
    put('messages', { id: 'm' + a.id, thread_id: a.id, sender_id: who, body: `${a.child} (${a.cls}) will be away from ${nice(a.from)}.\nReason: ${a.reason}\nPhone: ${a.phone}`, sent_at: when(a.date) }); });
  SUPA.get('notices').forEach(x => put('announcements', { id: x.id, ...s, author_id: 'admin', title: x.title, body: x.body, audience_type: x.audience === 'All' ? 'all' : 'parents', audience_class_id: null, created_at: when(x.date) }));
  if (n) DEMO.keep();
}
// ---- CRM to website: notices for everyone or for parents ----
DEMO.onChange((what, t, r) => {
  if (t !== 'announcements') return;
  if (what === 'delete') return SUPA.set('notices', SUPA.get('notices').filter(n => n.id !== r.id));
  if (!['all', 'parents'].includes(r.audience_type)) return;
  const item = SUPA.add('notices', 'NOT', { title: SUPA.clean(r.title, 120), body: r.body, tag: 'General', audience: r.audience_type === 'all' ? 'All' : 'All Parents' });
  if (item) r.id = item.id = 'NOT-' + Date.now(), item.date = DEMO_CLOCK.realDay, SUPA.set('notices', SUPA.get('notices').map((n, i) => i ? n : item));
});

// ---- store orders ----
const waiting = () => SUPA.get('orders').filter(o => o.status === 'new');
NAV.office.splice(6, 0, ['orders', 'Store orders']);
V.orders = () => { const O = SUPA.get('orders'), w = waiting().length;
  return `<header class="top"><div><h1>${O.length ? (w ? `${plural(w, 'order', 'orders')} to pack` : 'Every order is ready') : 'No store orders yet'}</h1><p class="soft">${O.length ? `${R(O.reduce((a, o) => a + o.total, 0))} paid online. Test payments only.` : 'Orders from the school website show here straight away.'}</p></div><div class="row"><a class="btn alt" href="../primary/page.html?p=store" target="_blank" rel="noopener">Open the store</a></div></header>`
  + (O.length ? `<table><thead><tr><th>Learner</th><th>Items</th><th class="num hide">Paid</th><th></th></tr></thead><tbody>${O.map(o => `<tr><td><b>${esc(o.learner)}</b><br><small class="soft">${esc(o.cls)}, ${esc(o.id)}</small></td><td>${o.items.map(esc).join('<br>')}</td><td class="num hide">${R(o.total)}</td><td class="num">${o.status === 'new' ? btn('orderReady', 'Mark ready', 'sm', o.id) : 'Ready to collect'}</td></tr>`).join('')}</tbody></table>` : ''); };
A.orderReady = id => { SUPA.update('orders', id, { status: 'ready' }); LC.draw(); LC.toast('Marked ready to collect'); };
const office = V.office_today;
V.office_today = () => { const w = waiting(), h = office(); if (!w.length) return h;
  const li = `<li><h3>${plural(w.length, 'store order', 'store orders')} to pack</h3><p>For ${esc(w.slice(0, 2).map(o => o.learner).join(' and '))}${w.length > 2 ? ' and others' : ''}</p>${btn('go', 'Open orders', 'alt sm', 'orders')}</li>`, at = '<h2>Needs you</h2>';
  return h.includes(at + '<ul class="todo">') ? h.replace(at + '<ul class="todo">', m => m + li) : h.replace(/<h2>Needs you<\/h2><p[^>]*>.*?<\/p>/, () => at + `<ul class="todo">${li}</ul>`); };
const pay = V.pay;
V.pay = () => { const names = kids().map(k => k.name.toLowerCase()), O = SUPA.get('orders').filter(o => names.includes(o.learner.trim().toLowerCase()));
  return pay() + (O.length ? `<section style="margin-top:40px"><h2>School store</h2><ul class="todo">${O.map(o => `<li><h3>${o.items.map(esc).join(', ')}</h3><p>For ${esc(o.learner)}, ${R(o.total)} paid. ${o.status === 'new' ? 'The office is packing it.' : '<b>Ready to collect.</b>'}</p></li>`).join('')}</ul></section>` : ''); };

// ---- School Assistant. The code works out every figure; the AI only explains or drafts. ----
NAV.office.splice(8, 0, ['assistant', 'School Assistant']); NAV.teacher.push(['assistant', 'School Assistant']);
let talk = [];
const avg = l => { const m = marksFor(l.id, S.term); return m.length ? Math.round(m.reduce((a, x) => a + pct(x), 0) / m.length) : null; };
const mean = L => { const a = L.map(avg).filter(x => x !== null); return a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : 0; };
const low = () => here().map(l => ({ l, a: avg(l) })).filter(x => x.a !== null && x.a < 50).sort((x, y) => x.a - y.a);
const owe = () => D.invoices.filter(i => i.term === S.term && owing(i) > 0 && learner(i.student_id)).sort((a, b) => owing(b) - owing(a));
const away = () => here().filter(l => ['absent', 'sick', 'excused'].includes(status(l)));
const facts = () => JSON.stringify({ today: new Date().toDateString(), term: S.term, learners: here().length, awayToday: away().map(l => `${l.name} ${cls(l.class_id)?.name}`), registersOut: myClasses().filter(c => !taken(c.id)).map(c => c.name), averageBelow50: low().slice(0, 40).map(x => ({ name: x.l.name, class: cls(x.l.class_id)?.name, average: x.a })), classAverages: myClasses().map(c => ({ class: c.name, average: mean(inClass(c.id)) })),
  ...(isOffice() ? { totalOwing: owe().reduce((a, i) => a + owing(i), 0), accountsOwing: owe().length, applications: D.apps.map(a => ({ name: a.applicant_name, grade: a.grade_applying, status: a.status })), ordersToPack: waiting().map(o => ({ learner: o.learner, items: o.items })) } : {}) });
const isDraft = q => /\b(draft|write|compose|notice|circular|letter|agenda|invitation)\b/i.test(q);
const list = (L, f) => L.slice(0, 10).map(f).join('\n') + (L.length > 10 ? `\nand ${L.length - 10} more.` : '');
function written(q) { // used while live AI is off
  const l = q.toLowerCase(), sign = `Kind regards\n${SCHOOL.principal}, Principal`;
  if (/comment/.test(l)) return 'For a strong learner: "Works carefully and keeps a high standard. Well done."\n\nFor a learner who needs support: "Is trying hard and will benefit from regular reading and maths practice at home. Please contact me so we can plan together."\n\nChange these to suit the learner before you use them.';
  if (isDraft(q)) {
    const ev = SCHOOL.dates.find(d => l.includes(d.title.toLowerCase().split(' ')[0]) && !d.title.startsWith('Grade'));
    if (ev) { const d = SUPA.day(ev.date).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }); return `${ev.title}, ${d}\n\nDear parents and guardians\n\n${ev.title} is on ${d}. ${ev.text}\n\nYou can pay for school events in the online store. Questions? Phone the office on ${SCHOOL.phone}.\n\n${sign}`; }
    if (/fee|owing|payment/.test(l)) return `School fees reminder\n\nDear parents and guardians\n\n${S.term} fees are due. If you have already paid, thank you. If you need to make an arrangement, please speak to us. We would like to help.\n\nPhone the office on ${SCHOOL.phone}.\n\n${sign}`;
    if (/agenda|meeting/.test(l)) return `Staff meeting agenda\n\n1. Welcome and apologies\n2. Matters from the last meeting\n3. Attendance and learner support\n4. Coming up: ${SCHOOL.dates.slice(0, 3).map(d => d.title).join(', ')}\n5. General\n6. Date of the next meeting`;
    return `Notice from ${SCHOOL.name}\n\nDear parents and guardians\n\n[Add the details here]\n\nQuestions? Phone the office on ${SCHOOL.phone}.\n\n${sign}`;
  }
  if (/risk|support|struggl|intervention/.test(l)) { const x = low(); return x.length ? `${plural(x.length, 'learner has', 'learners have')} an average below 50% in ${S.term}:\n${list(x, y => `**${y.l.name}**, ${cls(y.l.class_id)?.name}: ${y.a}%`)}\n\nThe class teacher should decide the next step with the parents.` : `Nobody is below 50% in ${S.term}.`; }
  if (/fee|owe|owing|outstanding|balance/.test(l)) { if (!isOffice()) return 'Only the office and the principal can see fees.'; const x = owe(); return x.length ? `${plural(x.length, 'account owes', 'accounts owe')} **${R(x.reduce((a, i) => a + owing(i), 0))}** for ${S.term}:\n${list(x, i => `**${learner(i.student_id).name}**: ${R(owing(i))}`)}\n\nI can draft a reminder for you to check.` : 'Nobody owes fees this term.'; }
  if (/attendance|absent|away|register/.test(l)) { const x = away(), out = myClasses().filter(c => !taken(c.id)); return `${x.length ? `${plural(x.length, 'learner is', 'learners are')} away today:\n${list(x, y => `**${y.name}**, ${cls(y.class_id)?.name}`)}` : 'Nobody is marked away today.'}${out.length ? `\n\nRegisters still out: ${out.map(c => c.name).join(', ')}.` : ''}`; }
  if (isOffice() && /admission|appl|enquir/.test(l)) { const x = D.apps.filter(a => a.status === 'pending'); return x.length ? `${plural(x.length, 'application is', 'applications are')} waiting:\n${list(x, a => `**${a.applicant_name}**, ${a.grade_applying}`)}` : 'No applications are waiting.'; }
  if (isOffice() && /order|store|uniform|pack/.test(l)) { const x = waiting(); return x.length ? `${plural(x.length, 'order', 'orders')} to pack:\n${list(x, o => `**${o.learner}**: ${o.items.join(', ')}`)}` : 'There are no store orders to pack.'; }
  if (/best|top|average|marks|perform/.test(l)) return `Class averages for ${S.term}:\n${myClasses().map(c => `**${c.name}**: ${mean(inClass(c.id))}%`).join('\n')}`;
  return `I can help with registers, learners who need support${isOffice() ? ', fees, applications, store orders' : ''} and class averages. I can also draft notices, letters and agendas.`;
}
V.assistant = () => { const tries = isOffice() ? ['Which learners need support?', 'Who owes fees?', 'Who is away today?', 'Which applications are waiting?', 'Draft a Civvies Day notice'] : ['Which learners need support?', 'Who is away today?', 'Class averages', 'Write a report comment'];
  return `<header class="top"><div><h1>Ask about your school</h1><p class="soft">School Assistant, powered by Flafecon. It drafts, you decide. Nothing is sent until you send it.</p></div></header><div class="ask"><div id="talk" aria-live="polite">${talk.map((m, i) => `<div class="msg ${m.me ? 'mine' : ''}">${SUPA.format(m.text)}${m.draft && isOffice() ? `<p style="margin-top:12px">${btn('useDraft', 'Use as a notice', 'sm', i)}</p>` : ''}</div>`).join('')}</div>${talk.length ? '' : `<div class="row try">${tries.map(t => btn('ask', t, 'alt sm', t)).join('')}</div>`}<form class="row" data-form="ask" style="margin-top:18px"><input name="q" required maxlength="800" autocomplete="off" aria-label="Your question" placeholder="Ask a question" style="flex:1 1 220px;width:auto">${btn('', 'Ask')}</form></div>`; };
A.ask = async q => { const history = talk.slice(-6).map(m => ({ role: m.me ? 'user' : 'assistant', text: m.text })), mine = talk; talk.push({ me: 1, text: q }); LC.draw();
  const text = await SUPA.ask({ mode: 'staff', question: q, history, facts: facts() }) || written(q); mine.push({ text, draft: isDraft(q) && !/comment/i.test(q) }); if (S.view !== 'assistant') return; LC.draw(); const f = document.querySelector('[data-form=ask] input'); f?.focus({ preventScroll: true }); f?.scrollIntoView({ block: 'nearest' }); };
F.ask = d => A.ask(d.q.trim());
A.useDraft = async i => { const [title, ...body] = talk[i].text.trim().split('\n'); await LC.go('messages', 'new'); const f = document.querySelector('[data-form=notice]'); f.title.value = ''; f.elements.title.value = title.replace(/[*#]/g, '').slice(0, 90); f.elements.body.value = body.join('\n').trim(); };

// ---- signing in: one click. The role is remembered for this tab only, so two tabs can show two people. ----
const ROLES = ['parent', 'teacher', 'principal', 'admin', 'learner'], alias = { student: 'learner', office: 'admin' };
const enter = who => { try { sessionStorage.setItem('supa-role', who); } catch {} pull(); return LC.start(DEMO.as(who), DEMO.school()); };
const fromLink = () => { const h = location.hash.slice(1), r = alias[h] || h; return ROLES.includes(r) ? r : ''; };
document.querySelectorAll('[data-role]').forEach(b => b.onclick = () => enter(b.dataset.role));
addEventListener('hashchange', () => { const r = fromLink(); if (r) { try { sessionStorage.setItem('supa-role', r); } catch {} location.reload(); } });
let was = fromLink(); if (!was) try { was = sessionStorage.getItem('supa-role'); } catch {}
if (ROLES.includes(was)) enter(was);

// ---- something changed in another tab, on the website or in Lwazi Connect ----
let soon; addEventListener('storage', e => { if (!S.me || !(e.key || '').startsWith('supa:') || e.key === 'supa:cart') return; clearTimeout(soon);
  soon = setTimeout(async () => { DEMO.read(); pull(); await LC.loadAll(); const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName); if (!S.dirty && !typing && !document.querySelector('#dlg').open) LC.draw(); }, 150); });
})();
