// ══ DATA FOR THE SCHOOL APP ══
// Reads and writes Supabase for office, teacher, parent and learner. Nothing here is made up:
// if a mark, register or payment is not in the database, the screens say so.
window.LC = {};
(() => {
const SUBJECTS = ['Mathematics', 'Mathematical Literacy', 'English', 'Afrikaans', 'IsiZulu', 'IsiXhosa', 'Sesotho', 'Setswana', 'Sepedi', 'Natural Sciences', 'Social Sciences', 'Technology', 'Creative Arts', 'Life Skills', 'Life Orientation', 'Economic and Management Sciences', 'Accounting', 'Business Studies', 'Economics', 'Physical Sciences', 'Life Sciences', 'Geography', 'History', 'Agricultural Sciences', 'Computer Applications Technology', 'Information Technology', 'Engineering Graphics and Design', 'Consumer Studies', 'Tourism', 'Visual Arts'];
const TERMS = ['Term 1', 'Term 2', 'Term 3', 'Term 4'];
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const D = {}; // one array per table
const S = { role: '', view: 'today', tab: '', cls: '', q: '', fcls: '', left: false, money: 'owing', open: '', thread: '', kid: 0, sub: '', dirty: false, dayAtt: {}, reg: {} };

const iso = d => d.toLocaleDateString('en-CA');
const today = () => iso(new Date());
const dateOf = s => new Date(s.length > 10 ? s : s + 'T12:00');
const nice = (s, opt = { day: 'numeric', month: 'long' }) => dateOf(s).toLocaleDateString('en-ZA', opt);
S.term = TERMS[Math.floor(new Date().getMonth() / 3)];
S.month = new Date().getMonth(); S.year = new Date().getFullYear();
const termStart = t => `${new Date().getFullYear()}-${String(TERMS.indexOf(t) * 3 + 1).padStart(2, '0')}-01`;
const termEnd = t => iso(new Date(new Date().getFullYear(), TERMS.indexOf(t) * 3 + 3, 0));

// ---- talking to Supabase ----
const must = async q => { const { data, error } = await q; if (error) throw error; return data; };
// Supabase returns at most 1 000 rows at a time, so larger schools need several requests.
const all = async make => { const out = []; for (let i = 0; ; i += 1000) { const rows = await must(make().order('id').range(i, i + 999)); out.push(...rows); if (rows.length < 1000) return out; } };
const mine = t => () => sb.from(t).select('*').eq('school_id', S.school.id);
const plain = t => () => sb.from(t).select('*');
const LOAD = {
  classes: mine('classes'), learners: mine('students'), profiles: mine('profiles'), teaches: plain('teacher_classes'), family: plain('parent_students'),
  invoices: mine('invoices'), homework: mine('homework'), notices: mine('announcements'), events: mine('calendar_events'), marks: mine('marks'), slots: mine('timetable_slots'),
  files: mine('documents'), apps: mine('admissions'), health: mine('health_records'), discipline: mine('discipline_records'),
  groups: mine('groups'), leaders: plain('group_leaders'), members: plain('group_members'), abilities: plain('capabilities'), granted: plain('profile_capabilities'),
  register: () => mine('attendance_records')().eq('date', today())
};
const FAMILY_SKIPS = ['apps', 'health', 'discipline', 'abilities', 'granted', 'leaders'];
async function load(...names) {
  await Promise.all(names.map(async n => { D[n] = n === 'threads' ? await loadThreads() : await all(LOAD[n]); }));
  index();
}
const loadAll = () => load(...Object.keys(LOAD).filter(n => { if (isFamily() && FAMILY_SKIPS.includes(n)) { D[n] = []; return false; } return true; }), 'threads');
async function loadThreads() {
  const me = S.me.id, part = await all(() => sb.from('thread_participants').select('*').eq('profile_id', me)), ids = part.map(p => p.thread_id);
  if (!ids.length) return [];
  const chunk = async (t, col) => { const out = []; for (let i = 0; i < ids.length; i += 100) out.push(...await all(() => sb.from(t).select('*').in(col, ids.slice(i, i + 100)))); return out; };
  const [people, msgs] = await Promise.all([chunk('thread_participants', 'thread_id'), chunk('messages', 'thread_id')]);
  return ids.map(id => ({ id, other: people.find(p => p.thread_id === id && p.profile_id !== me)?.profile_id, msgs: msgs.filter(m => m.thread_id === id).sort((a, b) => a.sent_at < b.sent_at ? -1 : 1) }))
    .filter(t => t.msgs.length).sort((a, b) => a.msgs.at(-1).sent_at < b.msgs.at(-1).sent_at ? 1 : -1);
}

// ---- quick lookups ----
let byLearner = {}, byClass = {}, byProfile = {}, marksOf = {}, regOf = {};
const byName = (a, b) => a.name.localeCompare(b.name, 'en', { numeric: true });
function index() {
  (D.learners || []).forEach(l => l.name = l.first_name + ' ' + l.last_name); (D.learners || []).sort(byName); (D.classes || []).sort(byName);
  byLearner = Object.fromEntries((D.learners || []).map(l => [l.id, l])); byClass = Object.fromEntries((D.classes || []).map(c => [c.id, c])); byProfile = Object.fromEntries((D.profiles || []).map(p => [p.id, p]));
  marksOf = {}; (D.marks || []).forEach(m => (marksOf[m.student_id] ??= []).push(m));
  regOf = {}; (D.register || []).forEach(r => regOf[r.student_id] = r.status);
}
const isOffice = () => S.role === 'office', isTeacher = () => S.role === 'teacher', isFamily = () => S.role === 'parent' || S.role === 'learner';
const learner = id => byLearner[id], cls = id => byClass[id], person = id => byProfile[id]?.full_name || 'Someone who has left';
const here = () => D.learners.filter(l => l.status !== 'inactive');
const inClass = id => here().filter(l => l.class_id === id);
const myClasses = () => isOffice() ? D.classes : D.classes.filter(c => D.teaches.some(t => t.teacher_id === S.me.id && t.class_id === c.id));
const parentsOf = id => D.family.filter(f => f.student_id === id).map(f => byProfile[f.parent_id]).filter(Boolean);
const childrenOf = id => D.family.filter(f => f.parent_id === id).map(f => byLearner[f.student_id]).filter(Boolean).sort(byName);
const kids = () => S.role === 'learner' ? D.learners.filter(l => l.profile_id === S.me.id) : childrenOf(S.me.id);
const kid = () => kids()[S.kid] || kids()[0];
const status = l => regOf[l.id] || '';
const taken = id => inClass(id).some(l => regOf[l.id]);
const letter = s => s === 'late' ? 'L' : s === 'present' ? 'P' : s ? 'A' : 'N';
const pct = m => Math.round(m.mark / m.out_of * 100);
const level = p => p >= 80 ? 7 : p >= 70 ? 6 : p >= 60 ? 5 : p >= 50 ? 4 : p >= 40 ? 3 : p >= 30 ? 2 : 1;
const mark = (id, sub, term) => (marksOf[id] || []).find(m => m.subject === sub && m.term === term);
const marksFor = (id, term) => (marksOf[id] || []).filter(m => m.term === term).sort((a, b) => a.subject.localeCompare(b.subject));
// Subjects a class must have marks for: its timetable, or, without one, what has been captured.
const classSubjects = (id, term) => { const t = new Set(D.slots.filter(s => s.class_id === id && s.subject).map(s => s.subject)); if (!t.size) inClass(id).forEach(l => marksFor(l.id, term).forEach(m => t.add(m.subject))); return [...t].sort(); };
const needs = (l, term) => classSubjects(l.class_id, term).filter(s => !mark(l.id, s, term));
const reportReady = (l, term) => marksFor(l.id, term).length > 0 && !needs(l, term).length;
const owing = i => Math.max(0, i.amount - i.paid);
const noSchool = () => { const h = D.events.find(e => e.event_date === today() && e.type === 'holiday' && !e.class_id); return h ? h.title : [0, 6].includes(new Date().getDay()) ? 'The weekend' : ''; };
const can = key => D.granted.some(g => g.profile_id === S.me.id && D.abilities.find(a => a.id === g.capability_id)?.key === key);
const noticesFor = l => D.notices.filter(n => {
  if (isOffice() || n.author_id === S.me.id) return true;
  if (n.audience_type === 'class') return isTeacher() ? myClasses().some(c => c.id === n.audience_class_id) : (l ? [l] : kids()).some(k => k.class_id === n.audience_class_id);
  if (n.audience_type === 'group') return D.groups.some(g => g.id === n.audience_group_id);
  return n.audience_type === 'all' || n.audience_type === { teacher: 'teachers', parent: 'parents', learner: 'students' }[S.role];
}).sort((a, b) => a.created_at < b.created_at ? 1 : -1);
const eventsFor = () => D.events.filter(e => !e.class_id || isOffice() || (isTeacher() ? myClasses().some(c => c.id === e.class_id) : kids().some(k => k.class_id === e.class_id)));

// ---- unread messages: remembered on this device ----
const seenKey = () => 'lc-seen-' + S.me.id;
const seen = () => { try { return JSON.parse(localStorage.getItem(seenKey())) || {}; } catch { return {}; } };
const isUnread = t => t.msgs.at(-1).sender_id !== S.me.id && t.msgs.at(-1).sent_at > (seen()[t.id] || '');
const markSeen = t => { if (t) try { localStorage.setItem(seenKey(), JSON.stringify({ ...seen(), [t.id]: t.msgs.at(-1).sent_at })); } catch {} };

// ---- sending: one conversation per pair of people ----
async function send(list) {
  const threads = [], people = [], msgs = [], open = {};
  for (const { to, body } of list) {
    let id = D.threads.find(t => t.other === to)?.id || open[to];
    if (!id) { id = open[to] = crypto.randomUUID(); threads.push({ id, school_id: S.school.id, created_by: S.me.id }); people.push({ thread_id: id, profile_id: S.me.id }, { thread_id: id, profile_id: to }); }
    msgs.push({ thread_id: id, sender_id: S.me.id, body, channel: 'app' });
  }
  if (threads.length) { await must(sb.from('message_threads').insert(threads)); await must(sb.from('thread_participants').insert(people)); }
  await must(sb.from('messages').insert(msgs)); await load('threads');
}
Object.assign(LC, { D, S, SUBJECTS, TERMS, DAYS, iso, today, nice, termStart, termEnd, must, all, load, loadAll, learner, cls, person, here, inClass, myClasses, parentsOf, childrenOf, kids, kid, status, taken, letter, pct, level, mark, marksFor, classSubjects, needs, reportReady, owing, noSchool, can, noticesFor, eventsFor, isUnread, markSeen, send, isOffice, isTeacher, isFamily, byName });
})();
