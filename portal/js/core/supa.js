// ══ SUPA SCHOOL DEMO LINK ══
// Loaded last. Joins Lwazi Connect to the website (enquiries, orders,
// absences, notices) and to the Flafecon School Assistant.
SUPA.api='../api/school';

// ─── Website data into the CRM ───
const BASE={admissions:D.admissions.slice(),invoices:D.invoices.slice(),announcements:D.announcements.slice(),messages:D.messages.slice()};
D.orders=[];
function nice(iso){return SUPA.day(iso).toLocaleDateString('en-GB',{day:'numeric',month:'short'});}
function pullWebsite(){
 const saved=Object.fromEntries(SUPA.get('decisions').map(d=>[d.id,d.status]));
 D.admissions=SUPA.get('enquiries').concat(BASE.admissions).map(a=>({...a,status:saved[a.id]||a.status}));
 D.orders=SUPA.get('orders');
 D.invoices=D.orders.map(o=>({id:o.id,student:o.learner,cls:o.cls,term:'School store',amount:o.total,paid:o.total,status:'paid',date:o.date,method:'Test payment'})).concat(BASE.invoices);
 D.announcements=SUPA.get('notices').map(n=>({id:n.id,title:n.title,body:SUPA.format(n.body),color:'#1B4332',tag:n.tag,date:nice(n.date),audience:n.audience,sent:0,delivered:0,read:0,wa:false,rsvp:0})).concat(BASE.announcements);
 D.messages=SUPA.get('absences').map((a,i)=>({id:1000+i,from:a.parent,role:`Absence · ${a.child}`,ini:a.parent.split(/\s+/).map(w=>w[0]).slice(0,2).join('').toUpperCase(),bg:'#FFF3CD',fg:'#B45309',time:nice(a.date),unread:true,wa:false,thread:[{dir:'in',text:`${a.child} (${a.cls}) will be away from ${nice(a.from)}. Reason: ${a.reason} Phone: ${a.phone}`,time:nice(a.date),wa:false}]})).concat(BASE.messages);
 const badge=(v,n)=>{const el=document.querySelector(`[data-v="${v}"] .nbadge`);if(el){el.textContent=n;el.style.display=n?'':'none';}};
 badge('admissions',D.admissions.filter(a=>a.status==='pending').length);
 badge('orders',D.orders.filter(o=>o.status==='new').length);
 badge('messages',D.messages.filter(m=>m.unread).length);
}
addEventListener('storage',e=>{if(e.key&&e.key.startsWith('supa:')&&CU_ROLE)pullWebsite();}); // website open in another tab

// ─── Demo login: one click, no details ───
doStaffLogin=function(){completeLogin('superadmin');};
doSignup=function(){completeLogin(document.getElementById('suRole').value);};
const _completeLogin=completeLogin;
completeLogin=function(role){pullWebsite();aiHistory=[];_completeLogin(role);history.replaceState(null,'','#'+role);};
const _doLogout=doLogout;
doLogout=function(){_doLogout();history.replaceState(null,'',location.pathname);};
document.querySelectorAll('#loginScreen form').forEach(f=>f.noValidate=true);

// ─── Views ───
['superadmin','principal','admin'].forEach(r=>ROLE_PROFILES[r].nav.push('orders'));
ROLE_PROFILES.teacher.nav.push('aiassist');
VC.orders={t:'Store Orders',a:'Open Store',i:'ti-external-link'};
const _V=V,_topAction=topAction;
V=function(v){pullWebsite();_V(v);if(v==='orders')rOrders(document.getElementById('CA'));};
topAction=function(){if(CV==='orders')window.open('../primary/page.html?p=store','_blank');else _topAction();};

function rOrders(area){
 const open=D.orders.filter(o=>o.status==='new').length,sum=D.orders.reduce((a,o)=>a+o.total,0);
 area.innerHTML=`
 <div class="g3 mb18">
  <div class="sc"><div class="sc-icon ia"><i class="ti ti-package"></i></div><div class="sc-val">${open}</div><div class="sc-lbl">To pack</div></div>
  <div class="sc"><div class="sc-icon ig"><i class="ti ti-circle-check"></i></div><div class="sc-val">${D.orders.length-open}</div><div class="sc-lbl">Ready to collect</div></div>
  <div class="sc"><div class="sc-icon ib"><i class="ti ti-receipt-2"></i></div><div class="sc-val">${fmt(sum)}</div><div class="sc-lbl">Paid online (test)</div></div>
 </div>
 <div class="card"><div class="card-head"><div class="card-title"><i class="ti ti-shopping-bag"></i>Orders from the website</div></div>
 ${D.orders.length?`<div class="tw-wrap"><table class="dt"><thead><tr><th>Order</th><th>Learner</th><th>Class</th><th>Items</th><th>Paid by</th><th>Total</th><th>Status</th></tr></thead><tbody>
 ${D.orders.map(o=>`<tr><td class="mono">${o.id}</td><td style="font-weight:600">${o.learner}</td><td>${o.cls}</td><td style="white-space:normal">${o.items.join('<br>')}</td><td>${o.parent}</td><td style="font-weight:600">${fmt(o.total)}</td><td>${o.status==='new'?`<button class="btn btn-g" style="height:26px;font-size:10px" onclick="orderReady('${o.id}')">Mark ready</button>`:'<span class="pill pg">Ready to collect</span>'}</td></tr>`).join('')}
 </tbody></table></div>`:'<div class="tsm" style="padding:16px 0">No orders yet. Place one in the school store and it will appear here.</div>'}</div>`;
}
function orderReady(id){SUPA.update('orders',id,{status:'ready'});T(`Order ${id} is ready to collect`,'success');V('orders');}

// ─── Admissions decisions are kept ───
function decide(id,status){const list=SUPA.get('decisions').filter(d=>d.id!==id);list.push({id,status});SUPA.set('decisions',list);T(`${id} ${status}`,status==='approved'?'success':'info');V('admissions');}
appApprove=function(id){decide(id,'approved');};
const _rAdmissions=rAdmissions;
rAdmissions=function(area){
 _rAdmissions(area);
 const n=s=>D.admissions.filter(a=>a.status===s).length,v=area.querySelectorAll('.sc-val');
 v[0].textContent=n('pending');v[1].textContent=n('approved');v[2].textContent=SCHOOL.admissions.intake;
 area.querySelectorAll('.btn-r').forEach(b=>{const id=b.closest('tr').cells[0].textContent.trim();b.onclick=()=>decide(id,'rejected');});
 area.querySelectorAll('tbody tr').forEach(tr=>{const a=D.admissions.find(x=>x.id===tr.cells[0].textContent.trim());if(a&&a.visit)tr.cells[1].insertAdjacentHTML('beforeend','<div class="tsm">Wants a visit</div>');});
};
openPublicForm=function(){window.open('../admissions.html','_blank');};

// ─── Notices: publish to the website and the parent portal ───
mNewAnn=function(title='',body=''){
 OM('New notice',`
 <div class="fg"><div class="fl">Title</div><input class="fi" id="ntT" maxlength="120" placeholder="Notice title"></div>
 <div class="fr"><div class="fg"><div class="fl">Category</div><select class="fs" id="ntC"><option>General</option><option>Urgent</option><option>Academic</option><option>Events</option><option>Finance</option></select></div><div class="fg"><div class="fl">Audience</div><select class="fs" id="ntA"><option>All</option><option>All Parents</option><option>Teachers only</option><option>Students only</option></select></div></div>
 <div class="fg"><div class="fl">Message</div><textarea class="fta" id="ntB" style="height:190px" maxlength="2500"></textarea></div>
 <div class="tsm">Notices for "All" and "All Parents" also appear on the school website.</div>`,
 `<button class="btn btn-s" onclick="CM()">Cancel</button><button class="btn btn-g" onclick="publishNotice()"><i class="ti ti-speakerphone" style="font-size:11px"></i>Approve and publish</button>`);
 document.getElementById('ntT').value=typeof title==='string'?title:'';document.getElementById('ntB').value=body;
};
function publishNotice(){
 const v=id=>document.getElementById(id).value.trim(),title=v('ntT'),body=v('ntB');
 if(!title||!body){T('Add a title and a message','error');return;}
 if(!SUPA.add('notices','NOT',{title:SUPA.clean(title,120),body,tag:v('ntC'),audience:v('ntA')})){T('The notice did not save in this browser','error');return;}
 CM();T('Notice published','success');V('announcements');
}

// ─── Flafecon School Assistant ───
// The code works out every figure. The AI only explains or drafts.
const canPublish=()=>['superadmin','principal','admin'].includes(CU_ROLE);
function seen(){ // teachers only see their own classes and no money
 const t=CU_ROLE==='teacher',cls=t?myTeacherClasses():null;
 return {t,students:t?D.students.filter(s=>cls.includes(s.cls)):D.students,owing:t?[]:D.invoices.filter(i=>i.amount>i.paid)};
}
const avgOf=(l,k)=>l.length?Math.round(l.reduce((a,s)=>a+s[k],0)/l.length):0;
function ranking(list){const b={};list.forEach(s=>(b[s.cls]=b[s.cls]||[]).push(s));return Object.entries(b).map(([c,l])=>({c,avg:avgOf(l,'avg')})).sort((a,b)=>b.avg-a.avg);}
function aiFacts(){
 const {t,students,owing}=seen(),risk=students.filter(s=>s.att<85||s.avg<50);
 const f={today:new Date().toDateString(),note:'Sample of learner records in this demo',learners:students.map(s=>({name:s.name,class:s.cls,average:s.avg,attendance:s.att})),averageAttendance:avgOf(students,'att'),atRisk:risk.map(s=>s.name),classAverages:ranking(students)};
 if(!t){f.owing=owing.map(i=>({learner:i.student,balance:i.amount-i.paid}));f.totalOwing=owing.reduce((a,i)=>a+i.amount-i.paid,0);f.applications=D.admissions.map(a=>({name:a.name,grade:a.grade,status:a.status,wantsVisit:!!a.visit}));f.ordersToPack=D.orders.filter(o=>o.status==='new').map(o=>({id:o.id,learner:o.learner,items:o.items}));f.absencesReported=SUPA.get('absences').map(a=>({learner:a.child,class:a.cls,from:a.from}));}
 return JSON.stringify(f);
}
const isDraft=q=>/\b(draft|write|compose|notice|circular|letter|agenda|invitation)\b/i.test(q);
aiAnswer=function(q){ // written replies when live AI is off
 const l=q.toLowerCase(),{t,students,owing}=seen(),risk=students.filter(s=>s.att<85||s.avg<50);
 if(isDraft(q)){
  const ev=SCHOOL.dates.find(d=>l.includes(d.title.toLowerCase().split(' ')[0])&&!d.title.startsWith('Grade'));
  if(ev)return `${ev.title}: ${SUPA.day(ev.date).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'})}\n\nDear parents and guardians\n\n${ev.title} is on ${SUPA.day(ev.date).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'})}. ${ev.text}\n\nYou can pay for school events in the online store. Questions? Phone the office on ${SCHOOL.phone}.\n\nKind regards\n${SCHOOL.principal}, Principal`;
  if(/fee|owing|payment/.test(l))return `School fees reminder\n\nDear parents and guardians\n\nThis is a friendly reminder that Term 3 fees are due. If you have already paid, thank you. If you need to make an arrangement, please speak to us; we would like to help.\n\nPhone the office on ${SCHOOL.phone}, ${SCHOOL.officeHours}.\n\nKind regards\n${SCHOOL.principal}, Principal`;
  if(/agenda|meeting/.test(l))return `Staff meeting agenda\n\n1. Welcome and apologies\n2. Matters from the last meeting\n3. Attendance and learner support\n4. Upcoming events: ${SCHOOL.dates.slice(0,3).map(d=>d.title).join(', ')}\n5. General\n6. Date of the next meeting`;
  return `Notice from ${SCHOOL.name}\n\nDear parents and guardians\n\n[Add the details here]\n\nQuestions? Phone the office on ${SCHOOL.phone}.\n\nKind regards\n${SCHOOL.principal}, Principal`;
 }
 if(/risk|intervention|support|struggl/.test(l))return risk.length?`Learners who need attention (${risk.length} of ${students.length}):\n${risk.map(s=>`**${s.name}**, ${s.cls}: ${s.att}% attendance, ${s.avg}% average`).join('\n')}\n\nThe class teacher should decide the next step with the parents.`:'No learners are flagged right now.';
 if(/fee|owing|outstanding|default|balance/.test(l))return t?'Fee information is only available to the office and the principal.':`Accounts owing (${owing.length}), **${fmt(owing.reduce((a,i)=>a+i.amount-i.paid,0))}** in total:\n${owing.sort((a,b)=>(b.amount-b.paid)-(a.amount-a.paid)).map(i=>`**${i.student}**: ${fmt(i.amount-i.paid)}`).join('\n')}\n\nI can draft a reminder for you to review.`;
 if(/attendance|absent/.test(l)){const low=students.filter(s=>s.att<85),ab=t?[]:SUPA.get('absences');return `Average attendance is **${avgOf(students,'att')}%** across ${students.length} learner records. ${low.length?`Below 85%: ${low.map(s=>`**${s.name}** (${s.att}%)`).join(', ')}.`:'Nobody is below 85%.'}${ab.length?`\n\nAbsences reported on the website: ${ab.map(a=>`${a.child}, from ${nice(a.from)}`).join('; ')}.`:''}`;}
 if(!t&&/admission|appl|enquir/.test(l)){const p=D.admissions.filter(a=>a.status==='pending');return p.length?`Applications waiting (${p.length}):\n${p.map(a=>`**${a.name}**, ${a.grade}${a.visit?', wants a visit':''}`).join('\n')}`:'No applications are waiting.';}
 if(!t&&/order|store|uniform|pack/.test(l)){const o=D.orders.filter(x=>x.status==='new');return o.length?`Orders to pack (${o.length}):\n${o.map(x=>`**${x.id}**, ${x.learner}: ${x.items.join(', ')}`).join('\n')}`:'There are no store orders to pack.';}
 if(/comment/.test(l))return 'For a strong learner: "Works carefully and keeps a high standard. Well done."\n\nFor a learner who needs support: "Is trying hard and will benefit from regular reading and maths practice at home. Please contact me so we can plan together."\n\nPlease adjust these to the learner before using them.';
 if(/best|top|perform|average|marks/.test(l))return `Class averages, from the ${students.length} learner records in this demo:\n${ranking(students).map(r=>`**${r.c}**: ${r.avg}%`).join('\n')}`;
 return `I can help with attendance, learners who need support${t?'':', fees, applications, store orders'} and class averages. I can also draft notices, letters and agendas.`;
};
const _rAI=rAI;
rAI=function(area){
 if(!aiHistory.length)aiHistory=[{role:'ai',text:`Hello ${ROLE_PROFILES[CU_ROLE].name}. I\u2019m the School Assistant, powered by Flafecon. Ask about the school, or ask me to draft something. You approve every notice before it goes out.`}];
 _rAI(area);
 area.querySelector('[style*="font-weight:700;font-size:14px"]').textContent='School Assistant, powered by Flafecon';
 area.querySelector('.phase-badge').textContent='Staff only';
 const q=CU_ROLE==='teacher'?['Which learners need support?','How is attendance?','Class averages','Write a report comment','Draft a Cultural Day notice']:['Which learners need support?','Who owes fees?','Which applications are waiting?','Any orders to pack?','Draft a Civvies Day notice','Draft a staff meeting agenda'];
 document.getElementById('aiSuggestRow').innerHTML=q.map(x=>`<div class="ai-suggest" onclick="aiAsk('${x}')">${x}</div>`).join('');
};
rAIChat=function(){
 const c=document.getElementById('aiChat');if(!c)return;
 c.innerHTML=aiHistory.map((m,i)=>m.role==='ai'?`<div class="ai-msg-row"><div class="ai-av"><i class="ti ti-sparkles"></i></div><div class="ai-bubble">${SUPA.format(m.text)}${m.draft&&canPublish()?`<div style="margin-top:10px"><button class="btn btn-g" onclick="reviewDraft(${i})">Review and publish</button></div>`:''}</div></div>`:`<div class="ai-msg-row" style="justify-content:flex-end"><div class="ai-bubble user">${SUPA.format(m.text)}</div></div>`).join('');
 c.scrollTop=c.scrollHeight;
};
function reviewDraft(i){const lines=aiHistory[i].text.trim().split('\n');mNewAnn(lines[0].replace(/[*#]/g,'').trim(),lines.slice(1).join('\n').trim());}
let aiBusy=false;
aiSubmit=async function(){
 const inp=document.getElementById('aiInput'),q=inp?.value.trim();if(!q||aiBusy)return;
 aiBusy=true;const chat=aiHistory,history=chat.slice(1).slice(-6).map(m=>({role:m.role==='user'?'user':'assistant',text:m.text}));
 chat.push({role:'user',text:q});inp.value='';
 const wait={role:'ai',text:'Working on it\u2026'};chat.push(wait);rAIChat();
 const live=await SUPA.ask({mode:'staff',question:q,history,facts:aiFacts()});
 wait.text=live||aiAnswer(q);wait.draft=isDraft(q);aiBusy=false;
 if(chat===aiHistory)rAIChat(); // ignore the reply if someone else has logged in
};

// A link or refresh with a role in it (#parent, #teacher …) goes straight in
if(document.querySelector(`#loginForm [data-role="${CSS.escape(location.hash.slice(1))}"]`))completeLogin(location.hash.slice(1));
