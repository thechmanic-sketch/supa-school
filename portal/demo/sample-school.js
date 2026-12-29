/* A made-up school that lives in this browser. It stands in for Supabase, so the demo needs
   no server and no login. Changes are kept until the next day, then the school starts fresh.
   It follows the same "who may see what" rules as the real database, but it is not security. */

// The demo school is always at 08:40 on a school day, so the pages are never empty at night, on a weekend
// or in the summer holidays (5 December to 20 January shows early February instead).
const DEMO_CLOCK = (() => { const Real = Date, now = new Real(), at = new Real(), md = (at.getMonth() + 1) * 100 + at.getDate();
  if (md >= 1205 || md <= 120) at.setFullYear(at.getFullYear() + (md >= 1205 ? 1 : 0), 1, 2);
  const wd = at.getDay(); at.setDate(at.getDate() - (wd === 6 ? 1 : wd === 0 ? 2 : 0)); at.setHours(8, 40, 0, 0); const shift = at - now;
  window.Date = class extends Real { constructor(...a) { a.length ? super(...a) : super(Real.now() + shift); } static now() { return Real.now() + shift; } };
  return { shift, realDay: new Real().toLocaleDateString('en-CA') }; })();

const TT_PERIODS = [['Period 1', '07:30'], ['Period 2', '08:30'], ['Period 3', '09:30'], ['Break', '10:00'], ['Period 4', '11:00'], ['Period 5', '12:00'], ['Period 6', '13:00']].map(([l, t]) => ({ l, t }));

const DEMO = (() => {
const KEY = 'supa:crm', SID = 'supa';
const day = d => d.toLocaleDateString('en-CA'), plus = n => { const d = new Date(); d.setDate(d.getDate() + n); return day(d); };
const FIRST = 'Sipho Lerato Thabo Naledi Kagiso Zanele Bongani Ayanda Tshepo Nomvula Lwandle Palesa Mandla Refilwe Siyabonga Aisha Thandeka Kabelo Nosipho Johan Busisiwe Mpho Priya Andile Lindiwe Tumelo Khanyi Sibusiso Dineo Ethan Nandi Vusi Keabetswe Hlengiwe Themba Zinhle Lindokuhle'.split(' ');
const LAST = 'Nkosi Mokoena Zulu Naidoo Khumalo Molefe Ndlovu Sithole Botha Mahlangu Cele Mthembu Pillay Radebe Shabangu Maseko Jacobs Ngcobo Tshabalala Venter Buthelezi Moloi Gumede Phiri Zwane Mabaso Hadebe Mkhize Dube'.split(' ');

function seed() {
  const db = {}, add = (t, r) => { (db[t] ??= []).push(r); return r.id; }, id = (p => k => k + (p[k] = (p[k] || 0) + 1))({});
  const ago = h => new Date(Date.now() - h * 36e5).toISOString(), s = { school_id: SID };
  add('schools', { id: SID, name: SCHOOL.name, plan: 'Professional', status: 'active', phone: SCHOOL.phone, email: SCHOOL.email, address: SCHOOL.address, province: 'KwaZulu-Natal', school_type: 'Primary School' });
  const person = (pid, role, full_name, phone = '071 000 0100') => add('profiles', { id: pid, ...s, role, full_name, phone });
  person('principal', 'principal', 'Dr S. Nkosi'); person('admin', 'admin', 'N. Khumalo'); person('teacher', 'teacher', 'Mr T. Zulu');
  person('parent', 'parent', 'Mrs L. Dlamini', '072 000 0148'); person('dad', 'parent', 'Mr K. Mokoena', '073 000 0177'); person('learner', 'student', 'Amahle Dlamini');
  for (const [k, n] of [['radebe', 'Mrs T. Radebe'], ['naidoo', 'Ms L. Naidoo'], ['botha', 'Mrs A. Botha'], ['cele', 'Ms Z. Cele'], ['gumede', 'Ms B. Gumede'], ['mthethwa', 'Mr S. Mthethwa'], ['ndlovu', 'Mrs P. Ndlovu'], ['sithole', 'Mrs R. Sithole'], ['zungu', 'Ms F. Zungu']]) person(k, 'teacher', n);
  const term = 'Term ' + (Math.floor(new Date().getMonth() / 3) + 1), days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], year = new Date().getFullYear();
  const names = ['RA', '1A', '2A', '3A', '4A', '5A', '6A', '7A'], home = ['radebe', 'naidoo', 'botha', 'cele', 'gumede', 'mthethwa', 'ndlovu', 'teacher'];
  names.forEach((name, ci) => {
    const c = add('classes', { id: 'c' + ci, ...s, name, room: 'Room ' + (ci + 1), capacity: 30, homeroom_teacher_id: home[ci] }), small = ci < 4;
    const T = small ? ['Mathematics', 'English', 'IsiZulu', 'Life Skills'].map(x => [x, home[ci]])
      : [['Mathematics', ci === 6 ? 'zungu' : 'teacher'], ['English', 'sithole'], ['IsiZulu', 'gumede'], ['Natural Sciences', ci === 7 ? 'teacher' : 'ndlovu'], ['Social Sciences', 'mthethwa'], ['Technology', 'zungu']];
    for (const [subject, t] of T) add('teacher_classes', { id: id('t'), teacher_id: t, class_id: c, subject });
    days.forEach((d, di) => { for (let p = 0; p < 6; p++) { const [subject, t] = T[(p + di + ci) % T.length]; add('timetable_slots', { id: id('tt'), ...s, class_id: c, day: d, period: 'Period ' + (p + 1), subject, teacher_id: t }); } });
    for (let k = 0; k < 22; k++) {
      const n = ci * 22 + k, me = ci === 7 && k === 2, bro = ci === 3 && k === 9, by = year - 5 - ci;
      const l = add('students', { id: 's' + String(n).padStart(3, '0'), ...s, class_id: c, first_name: me ? 'Amahle' : bro ? 'Sanele' : FIRST[(n * 7 + ci) % FIRST.length], last_name: me || bro ? 'Dlamini' : LAST[(n * 11 + ci * 3) % LAST.length], gender: n % 2 && !me ? 'Male' : 'Female', dob: `${by}-0${n % 9 + 1}-1${n % 10}`, id_number: n % 41 === 7 ? null : '00000000' + String(10000 + n), profile_id: me ? 'learner' : null, status: 'active' });
      if (me || bro) add('parent_students', { id: id('ps'), parent_id: 'parent', student_id: l });
      if (n === 1) add('parent_students', { id: id('ps'), parent_id: 'dad', student_id: l });
      const paid = me ? 1600 : bro ? 3200 : n % 5 === 0 ? 0 : n % 7 === 0 ? 1600 : 3200;
      add('invoices', { id: 'i' + n, ...s, student_id: l, term, amount: 3200, paid, status: paid === 3200 ? 'paid' : paid ? 'partial' : 'pending', due_date: plus(12) });
      T.forEach(([subject, t], ti) => { if (!(ti === 0 && n % 17 === 5) && !(ti === 3 && n % 9 === 4)) add('marks', { id: `m${n}-${ti}`, ...s, student_id: l, class_id: c, subject, term, mark: me ? [78, 87, 92, 74, 69, 81][ti] : (n % 23 === 6 ? 28 : 41) + (n * 13 + ti * 17) % (n % 23 === 6 ? 24 : 54), out_of: 100, teacher_id: t }); });
      for (let back = 0; back < 12; back++) { const d = new Date(); d.setDate(d.getDate() - back); if ([0, 6].includes(d.getDay()) || (!back && (ci === 7 || ci === 4))) continue; const h = (n * 31 + back * 7) % 47; add('attendance_records', { id: `a${n}-${back}`, ...s, student_id: l, class_id: c, date: day(d), status: bro ? 'present' : h === 3 ? 'absent' : h === 5 ? 'late' : 'present', marked_by: home[ci] }); }
      if (n % 9 === 2) add('health_records', { id: id('h'), ...s, student_id: l, medical_condition: 'Asthma', allergy: 'Peanuts', emergency_contact: '072 000 0148' });
      if (n % 23 === 4) add('discipline_records', { id: id('d'), ...s, student_id: l, type: 'Late to class', description: 'Late three times this week.', incident_date: plus(-5), reported_by: home[ci], action_taken: 'Spoke to parent', status: 'resolved' });
    }
  });
  const hw = (class_id, teacher_id, subject, title, n) => add('homework', { id: id('hw'), ...s, class_id, teacher_id, subject, title, due_date: plus(n) });
  hw('c7', 'teacher', 'Mathematics', 'Exercise 4.2, questions 1 to 8', 2); hw('c7', 'sithole', 'English', 'Read chapter 6 and write one paragraph', 3); hw('c3', 'cele', 'Life Skills', 'Draw your family and name each person', 2);
  const notice = (author_id, title, body, audience_type, h, audience_class_id = null) => add('announcements', { id: id('n'), ...s, author_id, title, body, audience_type, audience_class_id, created_at: ago(h) });
  notice('admin', 'Class photos next week', 'Photos are on Wednesday from 08:00. Please send your child in full uniform.', 'all', 20); notice('teacher', 'Maths support', 'Extra lessons run on Thursdays at 14:15 in Room 8.', 'class', 44, 'c7'); notice('admin', 'Staff meeting', 'Friday at 14:15 in the staff room.', 'teachers', 30);
  const chat = (tid, who, msgs) => { add('message_threads', { id: tid, ...s, created_by: who[0] }); who.forEach(p => add('thread_participants', { id: id('tp'), thread_id: tid, profile_id: p })); msgs.forEach(([sender_id, body, h]) => add('messages', { id: id('msg'), thread_id: tid, sender_id, body, channel: 'app', sent_at: ago(h) })); };
  chat('th1', ['parent', 'admin'], [['parent', 'Good morning. Can I pay the rest of the fees at month end?', 20]]);
  chat('th2', ['teacher', 'parent'], [['teacher', 'Amahle did well in the maths investigation. Please remind her about the test on Friday.', 26]]);
  for (const [applicant_name, grade_applying, parent_name, phone, status, h] of [['Lesedi Mokoena', 'Grade R', 'Mr K. Mokoena', '073 000 0177', 'pending', 28], ['Yusuf Khan', 'Grade 4', 'Mrs F. Khan', '074 000 0112', 'pending', 50], ['Liam Venter', 'Grade 1', 'Mr D. Venter', '074 000 0113', 'approved', 90]]) add('admissions', { id: id('ap'), ...s, applicant_name, grade_applying, parent_name, phone, status, submitted_at: ago(h) });
  for (const [title, n, type] of [['Assembly in the hall', 1, 'event'], ['Grade 7 maths test', 3, 'exam'], ['Governing body meeting', 8, 'event'], ['Sports day', 12, 'event']]) add('calendar_events', { id: id('e'), ...s, title, event_date: plus(n), type, class_id: null });
  SCHOOL.dates.forEach(d => add('calendar_events', { id: id('e'), ...s, title: d.title, event_date: d.date, type: 'event', class_id: null }));
  add('groups', { id: 'g1', ...s, name: 'Chess club', type: 'club', created_by: 'admin' }); add('group_leaders', { id: 'gl1', group_id: 'g1', teacher_id: 'teacher' });
  for (let k = 0; k < 8; k++) add('group_members', { id: 'gm' + k, group_id: 'g1', student_id: 's' + (154 + k) });
  add('capabilities', { id: 'cap1', key: 'create-group', label: 'May start groups and clubs' }); db.profile_capabilities = [];
  add('documents', { id: 'f1', ...s, name: 'Code of conduct.txt', category: 'Policies', access_level: 'all', uploaded_by: 'admin', storage_path: 'conduct', created_at: ago(200) });
  return db;
}

let db;
const read = () => { let was; try { was = JSON.parse(localStorage.getItem(KEY)); } catch {} if (was?.day === DEMO_CLOCK.realDay && was.v === 2) db = was.db; else { db = seed(); keep(); } };
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify({ v: 2, day: DEMO_CLOCK.realDay, db })); } catch {} };
read();

// ---- who may see what ----
let uid = null;
const T = t => db[t] ??= [], me = () => T('profiles').find(p => p.id === uid), role = () => me()?.role;
const child = sid => T('parent_students').some(p => p.parent_id === uid && p.student_id === sid) || T('students').some(x => x.id === sid && x.profile_id === uid);
const teach = cid => T('teacher_classes').some(t => t.teacher_id === uid && t.class_id === cid), classOf = sid => T('students').find(x => x.id === sid)?.class_id;
const inThread = tid => T('thread_participants').some(p => p.thread_id === tid && p.profile_id === uid), leads = g => T('group_leaders').some(l => l.group_id === g && l.teacher_id === uid);
const about = r => (role() === 'teacher' && teach(classOf(r.student_id))) || child(r.student_id);
const SEE = {
  students: r => teach(r.class_id) || child(r.id), parent_students: r => r.parent_id === uid || about(r), marks: about, attendance_records: about, invoices: r => child(r.student_id),
  profiles: r => r.id === uid || role() === 'teacher' || ['admin', 'principal', 'teacher'].includes(r.role), admissions: () => false, health_records: () => false, discipline_records: () => false,
  homework: r => teach(r.class_id) || T('students').some(x => x.class_id === r.class_id && child(x.id)), profile_capabilities: r => r.profile_id === uid,
  groups: r => leads(r.id) || r.created_by === uid || T('group_members').some(m => m.group_id === r.id && child(m.student_id)), group_leaders: r => leads(r.group_id), group_members: r => leads(r.group_id) || child(r.student_id),
  documents: r => r.access_level === 'all' || r.access_level === (role() === 'teacher' ? 'staff' : role() === 'parent' ? 'parents' : '')
};
const PRIVATE = { message_threads: r => inThread(r.id), thread_participants: r => inThread(r.thread_id), messages: r => inThread(r.thread_id) };
const sees = (t, r) => PRIVATE[t] ? PRIVATE[t](r) : ['admin', 'principal'].includes(role()) || !SEE[t] || SEE[t](r);

// ---- the small part of the Supabase library that Lwazi Connect uses ----
const START = { students: { status: 'active' }, admissions: { status: 'pending' } };
const CASCADE = { groups: ['group_id', 'group_members', 'group_leaders'] };
const OPS = { eq: (a, b) => a === b, neq: (a, b) => a !== b, in: (a, b) => b.includes(a), is: a => a == null, gte: (a, b) => a >= b, lte: (a, b) => a <= b, gt: (a, b) => a > b, lt: (a, b) => a < b };
const listeners = [];
function insert(t, v) {
  const now = new Date().toISOString(), r = { id: crypto.randomUUID(), created_at: now, ...START[t], ...v };
  if (t === 'admissions') r.submitted_at ??= now;
  if (t === 'messages' && !r.sent_at) { const last = T(t).reduce((a, m) => m.thread_id === r.thread_id && m.sent_at > a ? m.sent_at : a, ''); r.sent_at = last >= now ? new Date(+new Date(last) + 1000).toISOString() : now; }
  T(t).push(r); listeners.forEach(f => f('insert', t, r)); return r;
}
function run(q) {
  const hit = r => sees(q.t, r) && q.where.every(([op, c, x]) => OPS[op](r[c], x)); let out;
  if (q.op === 'select') { out = T(q.t).filter(hit); for (const [c, up] of q.order.reverse()) out.sort((a, b) => (a[c] < b[c] ? -1 : a[c] > b[c] ? 1 : 0) * (up ? 1 : -1)); if (q.range) out = out.slice(q.range[0], q.range[1] + 1); }
  else {
    if (q.op === 'insert') out = [].concat(q.v).map(v => insert(q.t, v));
    if (q.op === 'update') { out = T(q.t).filter(hit); out.forEach(r => Object.assign(r, q.v)); }
    if (q.op === 'upsert') out = [].concat(q.v).map(v => { const k = q.key.split(','), was = T(q.t).find(r => k.every(c => r[c] === v[c])); return was ? Object.assign(was, v) : insert(q.t, v); });
    if (q.op === 'delete') { out = T(q.t).filter(hit); db[q.t] = T(q.t).filter(r => !out.includes(r)); const [col, ...more] = CASCADE[q.t] || []; more.forEach(m => db[m] = T(m).filter(r => !out.some(o => o.id === r[col]))); out.forEach(r => listeners.forEach(f => f('delete', q.t, r))); }
    keep();
  }
  out = out.map(r => ({ ...r }));
  return q.one ? { data: out[0] || null, error: out[0] || q.one === 'maybe' ? null : { message: 'Not found' } } : { data: out, error: null };
}
const from = t => { const q = { t, op: 'select', where: [], order: [] }, b = { then: (a, z) => new Promise(ok => ok(run(q))).then(a, z) };
  for (const op in OPS) b[op] = (c, x) => (q.where.push([op, c, x]), b);
  b.select = () => b; b.insert = v => (q.op = 'insert', q.v = v, b); b.update = v => (q.op = 'update', q.v = v, b); b.delete = () => (q.op = 'delete', b); b.upsert = (v, o) => (q.op = 'upsert', q.v = v, q.key = o.onConflict, b);
  b.order = (c, o) => (q.order.push([c, o?.ascending !== false]), b); b.range = (a, z) => (q.range = [a, z], b); b.single = () => (q.one = 'one', b); b.maybeSingle = () => (q.one = 'maybe', b); return b; };
const files = {};
window.sb = { from,
  auth: { signOut: async () => { try { sessionStorage.removeItem('supa-role'); } catch {} return { error: null }; }, updateUser: async () => ({ error: { message: 'This is a demo, so there is no password to change.' } }) },
  storage: { from: () => ({ upload: async (p, f) => (files[p] = f, { data: {}, error: null }), remove: async () => ({ data: [], error: null }),
    createSignedUrl: async p => ({ data: { signedUrl: URL.createObjectURL(files[p] || new Blob([p === 'conduct' ? SCHOOL.policies[2].text : 'Sample file from the Supa School demo.'], { type: 'text/plain;charset=utf-8' })) }, error: null }) }) } };
return { read, keep, insert, T, SID, onChange: f => listeners.push(f), as: id => { uid = id; return { ...me() }; }, school: () => ({ ...T('schools')[0] }) };
})();
