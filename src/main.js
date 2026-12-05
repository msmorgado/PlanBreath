import './styles.css';
/* ---------- Home: sample data, calendar, attendance ---------- */

const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const K={A:'var(--a)',B:'var(--b)',C:'var(--c)'};
const DAYS=[['Mon',30],['Tue',1],['Wed',2],['Thu',3],['Fri',4]]; // Nov 30 – Dec 4
const TODAY=4;
let TERM_START=0,TERM_END=18;const BLOCKED={8:'Holiday'},wdOf=n=>((n%7)+7)%7,WDN=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const CL={A:'8-A Math',B:'8-B Math',C:'8-C Math'};
const CLS={A:{days:[0,2],time:'07:30'},B:{days:[1,3,4],time:'09:00'},C:{days:[0,2,4],time:'13:00'}};
let LID=100;
const TITLES=['Variables','Expressions','One-step equations','Two-step equations','Linear equations','Graphing lines','Slope','Systems of equations','Unit review','Unit test'];
const MASTER=TITLES.map(t=>({id:LID++,title:t}));
const mkView=m=>({id:m.id,get title(){return m.title},set title(v){m.title=v},taught:false,date:null});
const LES={};Object.keys(CLS).forEach(c=>LES[c]=MASTER.map(mkView));
[['A',[[0,1,0],[1,1,2]]],['B',[[0,1,1],[1,0,3],[2,0,4],[3,0,4]]],['C',[[0,1,0],[1,1,2],[2,0,4],[3,0,4],[4,0,4]]]].forEach(([c,a])=>a.forEach(([i,t,d])=>{LES[c][i].taught=!!t;LES[c][i].date=d}));
const fmt=t=>{const [h,m]=t.split(':').map(Number);return ((h+11)%12+1)+':'+String(m).padStart(2,'0')};
const isBlk=n=>BLOCKED[n]!==undefined;
const meets=(c,from=TERM_START)=>{const r=[];for(let n=from;n<=TERM_END;n++)if(CLS[c].days.includes(wdOf(n)))r.push(n);return r};
const lessOn=(c,n)=>LES[c].filter(l=>l.date===n);
const topic=(c,n)=>lessOn(c,n).map(l=>'L'+(LES[c].indexOf(l)+1)+': '+l.title).join(' + ');
const tOf=(c,d)=>(CLS[c].times&&CLS[c].times[d])||CLS[c].time;
const schedStr=c=>CLS[c].days.map(d=>WDN[d]+' '+fmt(tOf(c,d))).join(' · ');
function slots(n){if(!(n>=TERM_START&&n<=TERM_END))return[];const w=wdOf(n);return Object.keys(CLS).filter(c=>CLS[c].days.includes(w)&&!isBlk(n)).sort((a,b)=>tOf(a,w).localeCompare(tOf(b,w))).map(c=>[c,fmt(tOf(c,w)),CL[c],topic(c,n)])}
const TT=new Proxy({},{get:(_,d)=>typeof d==='string'?slots(+d):undefined});
const sessTaught=(c,n)=>{const l=lessOn(c,n);return l.length>0&&l.every(x=>x.taught)};
let names=['Ana','Ben','Cruz','Dela','Eva','Gus','Hana','Ian','Joy','Kai','Lia','Marc'];
const STATES=['present','absent','late','excused'],EMO={present:'😊',absent:'❌',late:'⏰',excused:'📄'};
let view='day',sel=TODAY,wo=0,mo=0,streak=6,cur=null;
const done={},AT={}; // key `${day}-${i}` -> true
for(let d=0;d<TODAY;d++)TT[d].forEach(x=>done[x[0]+'|'+d]=true);
Object.assign(AT,{'A|0':{Cruz:'absent'},'A|2':{Cruz:'absent',Dela:'late'},'B|1':{Cruz:'absent',Kai:'excused'},'B|3':{Cruz:'absent',Ian:'late'},'C|0':{Eva:'absent'},'C|2':{Gus:'absent'}});
let marks={};

function toast(m){save();const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('show'),2200)}
function show(id){$$('.screen').forEach(s=>s.classList.toggle('on',s.id===id));const M={home:'home',cview:'home',att:'att',arec:'att',work:'work',plan:'plan',setup:'setup'};$$('nav button').forEach(b=>{if(b.dataset.t===M[id])b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')})}

const dN=i=>wo*7+i;
const dNum=n=>new Date(Date.UTC(2026,10,30+n)).getUTCDate();
function wkNav(){
  return `<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:12px"><button class="btn" data-wk="-1" aria-label="Previous week">← Prev</button><div style="text-align:center;line-height:1.25"><b>${wo===0?'This week':'Week of '+lbl(wo*7)}</b><br><span class="hint">${lbl(wo*7)} to ${lbl(wo*7+4)}</span>${wo!==0?'<br><button class="btn" data-wk="0" style="padding:2px 10px;font-size:12px;margin-top:4px">Back to this week</button>':''}</div><button class="btn" data-wk="1" aria-label="Next week">Next →</button></div>`;
}
const MFULL=['January','February','March','April','May','June','July','August','September','October','November','December'];
function monthHTML(){
  const y=2026+Math.floor((11+mo)/12),m=((11+mo)%12+12)%12,first=Date.UTC(y,m,1),dim=new Date(Date.UTC(y,m+1,0)).getUTCDate();
  const n1=Math.round((first-Date.UTC(2026,10,30))/864e5),lead=wdOf(n1);
  let h=`<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:12px"><button class="btn" data-mo="-1" aria-label="Previous month">← Prev</button><div style="text-align:center;line-height:1.25"><b>${MFULL[m]} ${y}</b>${mo!==0?'<br><button class="btn" data-mo="0" style="padding:2px 10px;font-size:12px;margin-top:4px">Back to this month</button>':''}</div><button class="btn" data-mo="1" aria-label="Next month">Next →</button></div>`;
  h+='<div class="mgrid">'+['M','T','W','T','F','S','S'].map(x=>`<div class="mh">${x}</div>`).join('');
  for(let i=0;i<lead;i++)h+='<div></div>';
  for(let d=1;d<=dim;d++){
    const n=n1+d-1,w=wdOf(n),inT=n>=TERM_START&&n<=TERM_END,bl=isBlk(n),sch=inT&&!bl?Object.keys(CLS).filter(c=>CLS[c].days.includes(w)):[];
    h+=`<button class="mc ${n===TD?'today':''} ${w>4?'wk':''} ${inT?'':'out'}" data-md="${n}" aria-label="${lbl(n)}${bl?', no class: '+esc(BLOCKED[n]):''}">${d}${bl?'<span class="off">off</span>':'<div style="line-height:0;min-height:8px">'+sch.map(c=>`<span class="md" style="background:${K[c]}"></span>`).join('')+'</div>'}</button>`;
  }
  return h+'</div><p class="hint" style="margin-top:10px">Tap a day to open its week. Dots show which classes meet. “Off” days are blocked dates, and faded days are outside the term. Set both in Setup.</p>';
}
function render(){
  $$('#home .seg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===view));
  $('#crow').innerHTML='<div class="crow" role="group" aria-label="Your classes">'+Object.keys(CLS).map(c=>`<button class="cbtn" style="--k:${K[c]}" data-cv="${c}">${CN[c]}${actWarn(c)?' ⚠️':''}</button>`).join('')+'</div>';
  const v=$('#view');
  if(view==='day'){
    const n=dN(sel),S=slots(n);
    let h=wkNav()+'<div class="days">'+[0,1,2,3,4].map(i=>{const m=dN(i);return `<button class="day" data-d="${i}" aria-pressed="${i===sel}">${WDN[i]}<b>${dNum(m)}</b>${slots(m).map(x=>`<span class="dot" style="background:${K[x[0]]}"></span>`).join('')}</button>`}).join('')+'</div>';
    h+=`<p class="hint" style="margin:0 0 8px">${n===TD?'Today, '+lbl(n):lbl(n)}</p>`;
    if(!S.length)h+=`<p class="hint">${isBlk(n)?'No classes: '+esc(BLOCKED[n]):(n<TERM_START||n>TERM_END)?'This date is outside the term.':'No classes scheduled.'}</p>`;
    S.forEach((s,i)=>{
      const dn=done[s[0]+'|'+n],isT=n===TD,tg=sessTaught(s[0],n),lo=lessOn(s[0],n);
      const chips=(lo.length?`<span class="chip ${tg?'ok':''}">📘 ${lo.filter(l=>l.taught).length} of ${lo.length} taught</span>`:'')+(dn?'<span class="chip ok">✅ Attendance done</span>':isT?'<span class="chip">⬜ Attendance pending</span>':'<span class="chip">Planned</span>')+(isT&&pend(s[0]).length?`<span class="chip warn">📤 ${pend(s[0]).length} to give</span>`:'')+(isT&&cnt(s[0],1)?`<span class="chip warn">📥 ${cnt(s[0],1)} to check</span>`:'')+(isT&&cnt(s[0],0)?`<span class="chip">📝 ${cnt(s[0],0)} out, not collected</span>`:'')+(s[0]==='B'&&isT?'<span class="chip warn">🔁 Reteach flag</span>':'');
      h+=`<article class="card" style="--k:${K[s[0]]}"><div class="t">${s[1]}</div><h3>${s[2]}</h3>${lessList(s[0],n)}${isT?giveList(s[0]):''}<div class="chips">${chips}</div><div class="acts">${isT&&!dn?`<button class="btn pri" data-att="${i}">Take attendance</button>`:isT&&dn?`<button class="btn" data-att="${i}">Edit attendance</button>`:''}${isT&&lo.some(l=>!l.taught)?`<button class="btn" data-fin="${s[0]}">Done teaching: return the rest</button>`:''}<button class="btn" data-gocal="${s[0]}">Open in Plan</button><button class="btn" data-cv="${s[0]}">Class overview</button>${isT?`<button class="btn" data-addas="${s[0]}">Assign work</button>`:''}</div></article>`;
    });
    v.innerHTML=h;
  }else if(view==='week'){
    v.innerHTML=wkNav()+'<div class="week">'+[0,1,2,3,4].map(i=>{const n=dN(i);return `<div class="wcol"><div class="wh">${WDN[i]}<b>${dNum(n)}</b></div>${isBlk(n)?'<div class="wb" style="--k:var(--line);opacity:.7">Off</div>':slots(n).map(s=>`<button class="wb ${n===TD?'today':''}" style="--k:${K[s[0]]}" data-wd="${i}"><b>${CN[s[0]]}</b>${s[1]}<br>${esc((s[3]||'Not planned').slice(0,24))}</button>`).join('')}</div>`}).join('')+'</div><p class="hint">Tap a block to open that day. Use the arrows to see other weeks.</p>';
  }else v.innerHTML=monthHTML();
}

document.addEventListener('click',e=>{
  const t=e.target.closest('button');if(!t)return;
  if(t.dataset.v){view=t.dataset.v;render()}
  else if(t.dataset.d){sel=+t.dataset.d;render()}
  else if(t.dataset.wd){sel=+t.dataset.wd;view='day';render()}
  else if(t.dataset.att!==undefined)openAtt(+t.dataset.att);
  else if(t.dataset.open)toast('Lesson card: '+t.dataset.open);
  else if(t.dataset.t){show(t.dataset.t==='att'?'arec':t.dataset.t)}
  else if(t.classList.contains('stu')){const n=t.dataset.n;const i=(STATES.indexOf(marks[n]||'present')+1)%4;marks[n]=STATES[i];drawGrid()}
});

function openAttFor(c,n,from){
  const S=slots(n),s=S.find(x=>x[0]===c)||[c,fmt(tOf(c,wdOf(n))),CL[c],topic(c,n)];
  attC=c;attN=n;attFrom=from||'home';names=ROSTER[c];marks={...(AT[c+'|'+n]||{})};
  $('#atitle').textContent=s[2]+' · '+lbl(n)+' · '+s[1];$('#asub').textContent=s[3]||'No lesson planned. Everyone starts as present. Tap a name to change it.';
  drawGrid();show('att');
}
function openAtt(i){const s=TT[TODAY][i];openAttFor(s[0],TODAY,'home')}
function drawGrid(){
  $('#grid').innerHTML=names.map(n=>{const st=marks[n]||'present';return `<button class="stu ${st}" data-n="${n}" aria-label="${n}, ${st}"><span class="e">${EMO[st]}</span>${n}<small>${st}</small></button>`}).join('');
  const c=s=>names.filter(n=>(marks[n]||'present')===s).length;
  $('#sum').innerHTML=`<span>${c('present')} present</span><span style="color:var(--bad)">${c('absent')} absent</span><span style="color:var(--late)">${c('late')} late</span><span style="color:var(--a)">${c('excused')} excused</span>`;
  const fl=names.filter(n=>marks[n]==='absent').map(n=>[n,absCount(attC,n,attN)+1]).filter(x=>x[1]>=3);
  $('#flag').hidden=!fl.length;if(fl.length)$('#flag').innerHTML='🔔 '+fl.map(x=>'<b>'+esc(x[0])+'</b> has now missed '+x[1]+' classes').join(', ');
}
$('#back').onclick=()=>{show(attFrom)};
$('#notify').onclick=()=>{
  const ab=names.filter(n=>['absent','late'].includes(marks[n]));
  if(!ab.length){toast('No absences or late arrivals to message');return}
  $('#mwho').textContent='To parents of: '+ab.join(', ');
  $('#mtxt').value='Hello, this is Ms. Reyes. Your child was marked absent or late in Math today. Please let me know if you have any questions, and I can share the work they missed.';
  $('#modal').classList.add('on');
};
$('#mclose').onclick=()=>$('#modal').classList.remove('on');
$('#msend').onclick=()=>{$('#modal').classList.remove('on');toast('Message approved and queued')};
$('#save').onclick=()=>{
  const key=attC+'|'+attN,first=!done[key];done[key]=true;AT[key]={...marks};
  const allDone=attN===TODAY&&slots(TODAY).every(x=>done[x[0]+'|'+TODAY]);
  if(first&&allDone){streak=7;$('#streak').textContent='🔥 7-day streak';$('#streak').classList.add('pop')}
  show(attFrom);render();
  toast(first?(allDone?'Attendance saved. All lessons done: streak is now 7 days 🔥':'Attendance saved ✓ 10 seconds well spent'):'Attendance updated ✓');
};
/* ---------- Assignment tracker ---------- */
const TD=4,WD=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],ST=['Assigned','Collected','Checked'],CN={A:'8-A',B:'8-B',C:'8-C'};
const MN=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const lbl=n=>{const d=new Date(Date.UTC(2026,10,30+n));return WD[wdOf(n)]+' '+MN[d.getUTCMonth()]+' '+d.getUTCDate()};
const toN=v=>{const [y,m,d]=v.split('-').map(Number);return Math.round((Date.UTC(y,m-1,d)-Date.UTC(2026,10,30))/864e5)};
const nToDate=n=>new Date(Date.UTC(2026,10,30+n)).toISOString().slice(0,10);
const ASG=[
{id:1,col:'A',title:'Quiz 3: Equations',type:'Quiz',given:0,due:3,stage:1,miss:['Cruz','Dela'],late:[]},
{id:2,col:'A',title:'Homework 6',type:'Homework',given:1,due:2,stage:0,miss:[],late:[]},
{id:3,col:'B',title:'Homework 7',type:'Homework',given:2,due:7,stage:0,miss:[],late:[]},
{id:4,col:'C',title:'Seatwork: Solving',type:'Seatwork',given:1,due:1,stage:2,miss:['Ian'],late:[]},
{id:5,col:'A',title:'Homework 5',type:'Homework',given:0,due:1,stage:2,miss:['Cruz'],late:['Gus']}];
const N=names.length;
const ROSTER={A:names.slice(),B:names.slice(),C:names.slice()};
const ACT=[{id:1,lessonId:MASTER[2].id,title:'Quiz: One-step equations',type:'Quiz'},{id:2,lessonId:MASTER[3].id,title:'Worksheet 4',type:'Homework'}];let AID=3;
let tab='give',nid=6,saved=3.5;
function syncActs(){
  Object.keys(LES).forEach(c=>LES[c].forEach(l=>ACT.filter(t=>t.lessonId===l.id).forEach(t=>{
    const ex=ASG.find(a=>a.actId===t.id&&a.col===c);
    if(!ex){if(l.date!==null&&!l.taught)ASG.push({id:nid++,col:c,title:t.title,type:t.type,given:null,due:null,stage:-1,miss:[],late:[],actId:t.id,lid:l.id,plan:l.date})}
    else if(ex.stage===-1){if(l.date===null&&!l.taught)ASG.splice(ASG.indexOf(ex),1);else if(l.date!==null)ex.plan=l.date}
  })));
  for(let i=ASG.length-1;i>=0;i--){const a=ASG[i];if(a.actId&&a.stage===-1&&!ACT.some(t=>t.id===a.actId))ASG.splice(i,1)}
}
const pend=c=>ASG.filter(a=>a.col===c&&a.stage===-1&&a.plan<=TD);
function giveInfo(a){const li=MASTER.findIndex(m=>m.id===a.lid);return (li>=0?'L'+(li+1)+': '+MASTER[li].title+' · ':'')+(a.plan<TD?'Carried over from '+lbl(a.plan):a.plan===TD?'Planned for today':'Planned for '+lbl(a.plan))}
function cnt(c,s){return ASG.filter(a=>a.col===c&&a.stage===s).length}
function renderTracker(){
  syncActs();
  const n=s=>ASG.filter(a=>a.stage===s).length,late=ASG.filter(a=>a.stage===0&&a.due<TD).length,pct=ASG.length?n(2)/ASG.length*100:0;
  {const g=n(-1),L=[];if(g)L.push('📤 '+g+' activit'+(g>1?'ies':'y')+' not given yet');if(n(1))L.push(n(1)+' collected, not checked yet');if(late)L.push(late+' past due, not collected yet');$('#rem').innerHTML=L.length?'🔔 <b>Reminders</b><br>'+L.join('<br>'):'🌿 <b>All caught up.</b> Take a breath. Nothing is waiting for you.'}
  $('#wbar').style.width=pct+'%';$('#hb').style.width=pct+'%';
  $('#hg').textContent=n(1)?'To check: '+n(1)+' assignment'+(n(1)>1?'s':''):'Nothing to check. Breathe 🌿';
  $('#hd').textContent=late?late+' past due to collect':'';
  const T=[['give','Give',-1],['collect','Collect',0],['check','Check',1],['done','Done',2],['missing','Missing',-9]];
  $('#tabs').innerHTML=T.map(t=>`<button data-tab="${t[0]}" aria-pressed="${tab===t[0]}">${t[1]} (${t[2]===-9?missTotal():n(t[2])})</button>`).join('');
  const st=T.find(t=>t[0]===tab)[2],list=ASG.filter(a=>a.stage===st).sort((x,y)=>(x.due??x.plan)-(y.due??y.plan)),lab=['Mark collected','Mark checked',null];
  $('#wlistc').innerHTML=list.length?list.map(a=>{
    const chip=a.stage<0?(a.plan<TD?'📤 Carried over: still required':'📤 Not given yet'):a.stage===0?(a.due<TD?'⚠️ Past due, not collected':a.due===TD?'📅 Due today':''):a.stage===1?'Not checked yet':'';
    return `<article class="card" style="--k:${K[a.col]}"><div class="t">${CN[a.col]} · ${a.type}</div><h3>${a.title}</h3><p>${a.stage<0?giveInfo(a):'Given '+lbl(a.given)+' · Due '+lbl(a.due)}</p><div class="steps">${ST.map((x,i)=>`<span class="${i<=a.stage?'on':''}">${x}</span>`).join('')}</div>${cx(a,chip)}<div class="acts">${a.stage<0?`<button class="btn pri" data-give="${a.id}">Give now</button><button class="btn" data-skip="${a.id}">Skip</button>`:''}${lab[a.stage]?`<button class="btn pri" data-adv="${a.id}">${lab[a.stage]}</button>`:''}${a.stage>0?`<button class="btn" data-er="${a.id}">Edit submissions</button><button class="btn" data-bk="${a.id}">Undo</button>`:''}</div></article>`}).join(''):'<p class="hint">Nothing here. Tap “+ Add” when you give work in class.</p>';
  if(tab==='give'){const wl=Object.keys(CLS).filter(actWarn).map(c=>`<div class="panel" style="border-color:var(--late)"><b>⚠️ ${CL[c]}</b><br>${actWarnHTML(c)}</div>`).join('');$('#wlistc').innerHTML=wl+$('#wlistc').innerHTML}
  if(tab==='missing')$('#wlistc').innerHTML=missHTML();
  homeMiss();render();
}
function missTotal(){return ASG.reduce((n,a)=>n+a.miss.length,0)}
function mbs(){const m={};ASG.forEach(a=>a.miss.forEach(n=>{const k=a.col+'|'+n;(m[k]=m[k]||{col:a.col,n,items:[]}).items.push(a)}));return Object.values(m).sort((x,y)=>y.items.length-x.items.length)}
function cx(a,chip){
  const c=[];if(chip)c.push(`<span class="chip warn">${chip}</span>`);
  if(a.stage>0){c.push(`<span class="chip">📥 ${ROSTER[a.col].length-a.miss.length} of ${ROSTER[a.col].length} submitted</span>`);if(a.late.length)c.push(`<span class="chip">⏰ ${a.late.length} late</span>`);if(a.miss.length)c.push(`<span class="chip warn">❌ Missing: ${a.miss.join(', ')}</span>`)}
  return c.length?`<div class="chips">${c.join('')}</div>`:'';
}
function missHTML(){const L=mbs();return L.length?L.map(s=>`<article class="card" style="--k:${K[s.col]}"><div class="t">${CN[s.col]}${s.items.length>1?' · repeated':''}</div><h3>${s.n}</h3><p>${s.items.length} missing ${s.items.length>1?'activities':'activity'}</p>${s.items.map(a=>`<div class="acts" style="justify-content:space-between;align-items:center;margin-bottom:8px"><span>${a.title}<br><span class="hint">Due ${lbl(a.due)}</span></span><button class="btn" data-hi="${a.id}~${s.n}">Handed in</button></div>`).join('')}<div class="acts"><button class="btn pri" data-rem="${s.n}">Remind parent</button></div></article>`).join(''):'<p class="hint">No missing work. 🎉</p>'}
function homeMiss(){
  const L=mbs(),p=$('#hm');p.style.borderColor=L.length?'var(--chalk)':'';
  p.innerHTML=L.length?`<b>⚠️ Missing work: ${L.length} student${L.length>1?'s':''}</b>${L.slice(0,4).map(s=>`<div style="margin-top:8px"><b>${s.n}</b> <span class="hint">${CN[s.col]} · ${s.items.length} missed${s.items.length>1?', repeated':''}</span><div class="hint">${s.items.map(a=>a.title).join(', ')}</div></div>`).join('')}<div class="acts" style="margin-top:10px"><button class="btn" data-gomiss>See who</button></div>`:'✅ <b>No missing work.</b>';
}
let rid=null,rs={};
function openRoster(id){const a=ASG.find(x=>x.id===id);names=ROSTER[a.col];rid=id;rs={};a.miss.forEach(n=>rs[n]='miss');a.late.forEach(n=>rs[n]='late');$('#rtitle').textContent='Who submitted? '+CN[a.col]+' · '+a.title;drawR();$('#rmodal').classList.add('on')}
function drawR(){
  const RL={in:'submitted',miss:'missing',late:'late'},RE={in:'✅',miss:'❌',late:'⏰'};
  $('#rgrid').innerHTML=names.map(n=>{const x=rs[n]||'in';return `<button class="rs ${x}" data-rn="${n}" aria-label="${n}, ${RL[x]}"><span style="font-size:22px;display:block">${RE[x]}</span>${n}<small>${RL[x]}</small></button>`}).join('');
  const c=x=>names.filter(n=>(rs[n]||'in')===x).length;
  $('#rsum').innerHTML=`<span>${c('in')+c('late')} of ${names.length} submitted</span><span style="color:var(--bad)">${c('miss')} missing</span>`;
}
function celebrate(){
  saved+=.5;$('#savedtxt').textContent='🌿 '+saved.toFixed(1)+' hrs of breathing room this week';
  startBreath();
}
let _bt=[];
function stopBreath(){_bt.forEach(clearTimeout);_bt=[];$('#breath').classList.remove('on');$('#orb').classList.remove('in')}
function startBreath(){
  const still=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  $('#breath').classList.add('on');$('#bdone').hidden=true;$('#bsub').textContent='Everything is checked. You earned 30 minutes of breathing room.';
  const lab=$('#olab'),orb=$('#orb');let cycles=0;
  const cycle=()=>{
    lab.textContent='Breathe in';orb.classList.add('in');
    _bt.push(setTimeout(()=>{lab.textContent='Breathe out';orb.classList.remove('in')},4000));
    _bt.push(setTimeout(()=>{if(++cycles<1)cycle();else{lab.textContent='Nice';$('#bdone').hidden=false;$('#bsub').textContent='Back to it whenever you are ready.'}},8000));
  };
  if(still){lab.textContent='Breathe';_bt.push(setTimeout(()=>{$('#bdone').hidden=false},2000))}else cycle();
  setTimeout(()=>{try{$('#bdone').focus()}catch(e){}},0);
}
$('#bdone').onclick=()=>{stopBreath();toast('Back to it. +30 min of breathing room 🌿')};
$('#bskip').onclick=()=>{stopBreath();toast('Everything is checked. +30 min of breathing room 🌿')};
function openAdd(c){
  $('#acls').innerHTML=Object.keys(CLS).map(k=>`<option value="${k}">${CL[k]}</option>`).join('');
  $('#alesson').innerHTML='<option value="">None: a one-off for one class</option>'+MASTER.map((m,i)=>`<option value="${m.id}">L${i+1} ${esc(m.title)}</option>`).join('');
  $('#acls').value=c;$('#atitle2').value='';togLink();
  $('#adue').innerHTML=[4,7,8,9,10,11].map(d=>`<option value="${d}">${lbl(d)}${d===TD?' (today)':''}</option>`).join('');
  $('#amodal').classList.add('on');setTimeout(()=>$('#atitle2').focus(),50);
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.addas!==undefined)openAdd(b.dataset.addas);
  else if(b.dataset.tab){tab=b.dataset.tab;renderTracker()}
  else if(b.dataset.adv&&ASG.find(x=>x.id==b.dataset.adv).stage===0)openRoster(+b.dataset.adv);
  else if(b.dataset.er)openRoster(+b.dataset.er);
  else if(b.dataset.rn){const n=b.dataset.rn,o=['in','miss','late'];rs[n]=o[(o.indexOf(rs[n]||'in')+1)%3];drawR()}
  else if(b.dataset.hi){const [id,n]=b.dataset.hi.split('~'),a=ASG.find(x=>x.id==id);a.miss=a.miss.filter(x=>x!==n);a.late.push(n);renderTracker();toast(n+' handed in. Removed from missing work')}
  else if(b.dataset.rem)toast('Reminder to '+b.dataset.rem+"'s parents drafted for your review")
  else if(b.dataset.gomiss!==undefined){tab='missing';renderTracker();show('work');$$('nav button').forEach(x=>x.removeAttribute('aria-current'));$('nav [data-t=work]').setAttribute('aria-current','page')}
  else if(b.dataset.adv){const a=ASG.find(x=>x.id==b.dataset.adv),was=ASG.filter(x=>x.stage===1).length;a.stage++;renderTracker();
    if(a.stage===1)toast('Collected. It is on your check list now');else if(was===1)celebrate();else toast('Checked ✓')}
  else if(b.dataset.bk){const a=ASG.find(x=>x.id==b.dataset.bk);a.stage--;if(!a.stage){a.miss=[];a.late=[]}renderTracker();toast('Moved back one step')}
});
$('#rcancel').onclick=()=>$('#rmodal').classList.remove('on');
$('#rsave').onclick=()=>{const a=ASG.find(x=>x.id===rid);a.miss=names.filter(n=>rs[n]==='miss');a.late=names.filter(n=>rs[n]==='late');if(a.stage===0)a.stage=1;$('#rmodal').classList.remove('on');renderTracker();toast(a.miss.length?'Saved. '+a.miss.length+' missing: '+a.miss.slice(0,3).join(', ')+(a.miss.length>3?'…':''):'Saved. Everyone submitted 🎉')};
$('#acancel').onclick=()=>$('#amodal').classList.remove('on');
$('#asave').onclick=()=>{
  const t=$('#atitle2').value.trim();if(!t){$('#atitle2').focus();return}
  const lid=+$('#alesson').value;
  if(lid){const m=MASTER.find(x=>x.id===lid);ACT.push({id:AID++,lessonId:lid,title:t,type:$('#atype').value});$('#amodal').classList.remove('on');tab='give';renderTracker();toast('Linked to '+m.title+'. It shows up on every class that gets this lesson');return}
  const due=+$('#adue').value;
  ASG.push({id:nid++,col:$('#acls').value,title:t,type:$('#atype').value,given:TD,due,stage:0,miss:[],late:[]});
  $('#amodal').classList.remove('on');tab='collect';renderTracker();
  toast('Added. I will remind you to collect it on '+lbl(due));
};
/* ---------- Lesson plan ---------- */
let pv='cls',pc=null,ptab='cal';
const esc=x=>String(x).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
const _render=render;render=function(){syncActs();_render();homeLess();renderCV();renderArec();save()};
const giveList=c=>{const p=pend(c);return p.length?'<div class="ll"><div class="hint" style="margin-bottom:6px">📤 To give</div>'+p.map(a=>`<div class="ga"><span>📝 ${esc(a.title)}${a.plan<TD?'<br><span class="hint">Carried over from '+lbl(a.plan)+'</span>':''}</span><button class="btn" data-give="${a.id}">Give now</button></div>`).join('')+'</div>':''};
const find=id=>{for(const c in LES){const i=LES[c].findIndex(l=>l.id==id);if(i>=0)return{c,i,l:LES[c][i]}}};
const avail=c=>LES[c].filter(l=>!l.taught&&(l.date===null||l.date<TD));
const stat=c=>({left:meets(c,TD).filter(n=>!isBlk(n)).length,todo:LES[c].filter(l=>!l.taught).length,open:avail(c).length});
const owed=c=>ASG.filter(a=>a.col===c&&a.stage===-1).length+LES[c].filter(l=>!l.taught&&l.date===null).reduce((n,l)=>n+ACT.filter(t=>t.lessonId===l.id).length,0);
const actWarn=c=>{const o=owed(c),l=stat(c).left;return o>l?{o,l}:null};
const actWarnHTML=c=>{const w=actWarn(c);return w?`<span class="chip warn">📤 ${w.o} activit${w.o>1?'ies':'y'} to give, only ${w.l} meeting${w.l===1?'':'s'} left</span>`:''};
const warnLines=()=>Object.keys(CLS).filter(actWarn).map(c=>`<div style="margin-top:6px">⚠️ <b>${CN[c]}</b>: ${actWarn(c).o} activit${actWarn(c).o>1?'ies':'y'} to give, ${actWarn(c).l} meeting${actWarn(c).l===1?'':'s'} left</div>`).join('');
const lessList=(c,n)=>{const ls=lessOn(c,n);return ls.length?'<div class="ll">'+ls.map(l=>`<button class="chk" data-tk="${c}|${l.id}" aria-pressed="${l.taught}"><span>${l.taught?'☑':'☐'}</span><span><b>L${LES[c].indexOf(l)+1}</b> ${esc(l.title)}</span></button>`).join('')+'</div>':'<p>No lesson planned yet</p>'};
function homeLess(){
  const t=slots(TODAY),dn=t.filter(x=>sessTaught(x[0],TODAY)).length,g=ASG.filter(a=>a.stage===-1&&a.plan<=TD).length;
  $('#hl').innerHTML=`<b>📘 Today: ${dn} of ${t.length} lessons taught</b>${warnLines()}${g?`<div style="margin-top:6px">📤 ${g} activit${g>1?'ies':'y'} still to give <button class="btn" data-gogive>See list</button></div>`:''}<div class="acts" style="margin-top:10px"><button class="btn" data-gosum>Lesson summary</button><button class="btn" data-goplan>Plan lessons</button></div>`;
}
function goPlan(){renderPlan();show('plan');$$('nav button').forEach(x=>x.removeAttribute('aria-current'));$('nav [data-t=plan]').setAttribute('aria-current','page')}
function renderPlan(){
  $('#pvw').innerHTML=[['cls','Classes'],['sum','Lesson summary']].map(x=>`<button data-pv="${x[0]}" aria-pressed="${pv===x[0]}">${x[1]}</button>`).join('');
  $('#pvw').hidden=pv==='cls'&&!!pc;
  $('#pbody').innerHTML=pv==='sum'?sumHTML():pc?classHTML():listHTML();
}
function listHTML(){
  return '<p class="hint" style="margin:0 0 12px">Tap a class to set its schedule, edit its lessons, and plan each meeting.</p>'+Object.keys(CLS).map(c=>{const st=stat(c);
    return `<button class="card" style="--k:${K[c]};width:100%;text-align:left;display:block" data-pc="${c}"><h3>${CL[c]}</h3><p style="margin:0 0 8px">${schedStr(c)}</p><div class="chips" style="margin:0"><span class="chip">📅 ${st.left} meetings left</span><span class="chip">📘 ${st.todo} lessons to teach</span>${st.todo>st.left?`<span class="chip warn">${st.todo-st.left} more lessons than meetings</span>`:''}${actWarnHTML(c)}</div></button>`}).join('')+'<button class="btn pri" data-newcls>+ Add class</button>';
}
function classHTML(){
  const c=pc;
  return `<button class="back" data-pcb>← All classes</button><h2 style="margin-bottom:10px">${CL[c]}</h2><div class="seg" role="group" aria-label="Class view">${[['cal','Calendar'],['les','Lessons'],['sch','Schedule'],['stu','Students']].map(x=>`<button data-ptab="${x[0]}" aria-pressed="${ptab===x[0]}">${x[1]}</button>`).join('')}</div>`+(ptab==='cal'?calHTML(c):ptab==='les'?lesHTML(c):ptab==='sch'?schHTML(c):stuHTML(c));
}
function calHTML(c){
  const st=stat(c);
  let h=`<div class="panel"><b>📅 ${st.left} meeting${st.left===1?'':'s'} left · ${st.todo} lesson${st.todo===1?'':'s'} to teach · ${st.open} not yet assigned</b>${st.todo>st.left?`<div class="chips" style="margin:8px 0 0"><span class="chip warn">${st.todo-st.left} more lessons than meetings. Plan more than one topic on some days.</span></div>`:''}${actWarn(c)?`<div class="chips" style="margin:8px 0 0">${actWarnHTML(c)}</div>`:''}${st.open?`<div class="acts" style="margin-top:10px"><button class="btn" data-auto="${c}">Auto-fill unassigned lessons</button></div>`:''}</div>`;
  let wk=-1;
  meets(c).forEach(n=>{const w=Math.floor(n/7);if(w!==wk){wk=w;h+=`<h3 style="margin:16px 0 8px;font-size:16px">Week of ${lbl(w*7)}</h3>`}h+=dateCard(c,n,st)});
  return h;
}
function dateCard(c,n,st){
  if(isBlk(n))return `<div class="card" style="--k:var(--line);opacity:.7"><div class="t">${lbl(n)}</div><p style="margin:0">No class: ${BLOCKED[n]}</p></div>`;
  const idx=l=>LES[c].indexOf(l)+1,as=lessOn(c,n),opts=avail(c).filter(l=>l.date!==n),tag=n===TD?' · Today':n<TD?' · Past':'';
  return `<div class="card" style="--k:${K[c]}"><div class="t">${lbl(n)}${tag} · ${fmt(tOf(c,wdOf(n)))}</div>${as.map(l=>`<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin:8px 0"><span><b>L${idx(l)}</b> ${esc(l.title)}${l.taught?' ✅':''}${ACT.filter(t=>t.lessonId===l.id).map(t=>'<br><span class="hint">📝 '+esc(t.title)+'</span>').join('')}</span><span class="acts" style="flex-wrap:nowrap"><button class="btn" data-lt="${c}|${l.id}">${l.taught?'Undo':'Mark taught'}</button>${l.taught?'':`<button class="btn" data-lu="${c}|${l.id}" aria-label="Remove ${esc(l.title)} from this date">✕</button>`}</span></div>`).join('')}${n<TD&&as.some(l=>!l.taught)?'<div class="chips"><span class="chip warn">Not marked taught</span></div>':''}<select data-assign="${n}" aria-label="Assign a lesson on ${lbl(n)}"><option value="">+ Assign a lesson (${opts.length} available)</option>${opts.map(l=>`<option value="${l.id}">L${idx(l)} ${esc(l.title)}${l.date!==null?' (missed '+lbl(l.date)+')':''}</option>`).join('')}</select><div class="hint">📅 ${st.left} meeting${st.left===1?'':'s'} left · ${st.todo} lesson${st.todo===1?'':'s'} to teach · ${st.open} not yet assigned</div></div>`;
}
function lesHTML(c){
  const L=LES[c];
  return '<p class="hint" style="margin:0 0 10px">This master list is shared by every class. Renaming, reordering, adding, or deleting a lesson here changes it for 8-A, 8-B, and 8-C. Progress is tracked per class.</p>'+L.map((l,i)=>`<div class="card" style="--k:${K[c]};padding:10px 12px"><div style="display:flex;gap:6px;align-items:center"><b style="min-width:28px">L${i+1}</b><input style="margin:0" data-ltitle="${l.id}" value="${esc(l.title)}" aria-label="Lesson ${i+1} title"><button class="btn" data-up="${l.id}" aria-label="Move up" ${i?'':'disabled'}>↑</button><button class="btn" data-dn="${l.id}" aria-label="Move down" ${i<L.length-1?'':'disabled'}>↓</button><button class="btn" data-del="${l.id}" aria-label="Delete lesson">🗑</button></div><div class="hint" style="margin-top:6px">${Object.keys(LES).map(k=>{const x=LES[k][i];return CN[k]+' '+(x.taught?'✅':x.date!==null?(x.date>=TD?'📅 ':'⚠️ missed ')+lbl(x.date):'not planned')}).join(' · ')}</div>${ACT.filter(t=>t.lessonId===l.id).length?'<div class="chips" style="margin:8px 0 0">'+ACT.filter(t=>t.lessonId===l.id).map(t=>`<span class="chip">📝 ${esc(t.title)} <button data-delact="${t.id}" aria-label="Remove activity ${esc(t.title)}" style="padding:0 4px">✕</button></span>`).join('')+'</div>':''}</div>`).join('')+`<button class="btn pri" data-add="${c}">+ Add lesson</button>`;
}
function schHTML(c){
  const ms=meets(c).filter(n=>!isBlk(n)).length;
  return `<p class="hint" style="margin:0 0 10px">Pick the days ${CL[c]} meets each week. The calendar fills in on its own.</p><div class="days">${[0,1,2,3,4].map(d=>`<button class="day" data-sd="${c}|${d}" aria-pressed="${CLS[c].days.includes(d)}">${WDN[d]}</button>`).join('')}</div>${CLS[c].days.map(d=>`<label>${WDN[d]} start time<input type="time" data-stime="${c}|${d}" value="${tOf(c,d)}"></label>`).join('')}<div class="panel">Meets ${schedStr(c)}.<br>${ms} meetings this term (${lbl(TERM_START)} to ${lbl(TERM_END)}). Blocked dates (set in Setup) are skipped.</div>${confHTML(c)}<button class="btn" style="margin-top:12px" data-delcls="${c}">Delete this class</button>`;
}
function lesSumHTML(){
  return Object.keys(CLS).map(c=>{
    const L=LES[c],dn=L.filter(l=>l.taught).length,st=stat(c),beh=L.filter(l=>!l.taught&&l.date!==null&&l.date<TD).length;
    return `<article class="card" style="--k:${K[c]}"><h3>${CL[c]}</h3><p style="margin:0 0 4px">${dn} of ${L.length} lessons taught</p><div class="bar"><i style="width:${L.length?dn/L.length*100:0}%;background:${K[c]}"></i></div><div class="chips" style="margin:8px 0 0"><span class="chip">📅 ${st.left} meetings left</span>${st.todo>st.left?'<span class="chip warn">More lessons than meetings</span>':''}${actWarnHTML(c)}${beh?`<span class="chip warn">${beh} past lesson${beh>1?'s':''} not marked taught</span>`:''}</div><div style="margin-top:8px">${L.map((l,i)=>`<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:7px 0;border-top:1px solid var(--line)"><span><b>L${i+1}</b> ${esc(l.title)}<br><span class="hint">${l.taught?'Taught':l.date!==null?'Planned '+lbl(l.date):'Not planned yet'}</span></span><button class="btn" data-lt="${c}|${l.id}">${l.taught?'✅ Taught':'Mark taught'}</button></div>`).join('')}</div></article>`}).join('');
}
function setTaught(key){
  const [c,id]=key.split('|'),l=LES[c].find(x=>x.id==id);l.taught=!l.taught;if(l.taught&&l.date===null)l.date=TD;
  renderPlan();render();
  toast(!l.taught?'Marked as not taught. It is back in the dropdown':LES[c].every(x=>x.taught)?CL[c]+' finished all lessons 🎉':'Marked as taught. Removed from the dropdown ✓');
}
function finishDay(c){
  const r=lessOn(c,TD).filter(l=>!l.taught);r.forEach(l=>l.date=null);renderPlan();render();
  toast(r.length?r.length+' lesson'+(r.length>1?'s':'')+' returned to the Plan dropdown':'Everything was taught');
}
function toggleSess(c,n){
  const l=lessOn(c,n);if(!l.length){toast('No lesson assigned yet. Plan one in the Plan tab');return}
  const all=l.every(x=>x.taught);l.forEach(x=>x.taught=!all);renderPlan();render();toast(all?'Marked as not taught':'Lesson marked as taught ✓');
}
function autofill(c){
  const ds=meets(c,TD).filter(n=>!isBlk(n)),todo=avail(c);
  if(!ds.length){toast('No meetings left this term');return}
  if(!todo.length){toast('Every lesson is already assigned');return}
  todo.forEach((l,i)=>{l.date=ds[Math.floor(i*ds.length/todo.length)]});
  renderPlan();render();toast('Unassigned lessons spread across '+ds.length+' remaining meetings');
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.t==='plan')renderPlan();
  else if(d.t==='setup')renderSetup();
  else if(d.t==='work')renderTracker();
  else if(d.t==='att')renderArec();
  else if(d.newcls!==undefined){sv='cls';goSetup()}
  else if(d.gogive!==undefined){tab='give';renderTracker();show('work');$$('nav button').forEach(x=>x.removeAttribute('aria-current'));$('nav [data-t=work]').setAttribute('aria-current','page')}
  else if(d.tk)setTaught(d.tk);
  else if(d.fin)finishDay(d.fin);
  else if(d.gocal){pv='cls';pc=d.gocal;ptab='cal';goPlan();$('#plan').scrollTop=0}
  else if(d.ts)toggleSess(...d.ts.split('|').map((x,i)=>i?+x:x));
  else if(d.pv){pv=d.pv;renderPlan()}
  else if(d.pc){pc=d.pc;ptab='cal';renderPlan();$('#plan').scrollTop=0}
  else if(d.pcb!==undefined){pc=null;renderPlan()}
  else if(d.ptab){ptab=d.ptab;renderPlan()}
  else if(d.lt)setTaught(d.lt);
  else if(d.lu){const [c,id]=d.lu.split('|');LES[c].find(x=>x.id==id).date=null;renderPlan();render();toast('Removed from this date. It is back in the dropdown')}
  else if(d.auto)autofill(d.auto);
  else if(d.up||d.dn){const i=find(d.up||d.dn).i,j=i+(d.up?-1:1);[MASTER[i],MASTER[j]]=[MASTER[j],MASTER[i]];Object.keys(LES).forEach(k=>{const a=LES[k];[a[i],a[j]]=[a[j],a[i]]});renderPlan();render();toast('Order updated for all classes')}
  else if(d.del){const i=find(d.del).i,lid=MASTER[i].id;for(let q=ACT.length-1;q>=0;q--)if(ACT[q].lessonId===lid)ACT.splice(q,1);MASTER.splice(i,1);Object.keys(LES).forEach(k=>LES[k].splice(i,1));renderPlan();render();toast('Lesson deleted from all classes')}
  else if(d.add){const m={id:LID++,title:'New lesson'};MASTER.push(m);Object.keys(LES).forEach(k=>LES[k].push(mkView(m)));renderPlan();const ins=$$('[data-ltitle]'),x=ins[ins.length-1];x.focus();x.select();toast('Lesson added to all classes')}
  else if(d.sd){
    const [c,k]=d.sd.split('|'),a=CLS[c].days,i=a.indexOf(+k);
    CLS[c].times=CLS[c].times||{};if(i>=0){if(a.length===1){toast('A class needs at least one meeting day');return}a.splice(i,1);delete CLS[c].times[k]}else{a.push(+k);a.sort();CLS[c].times[k]=CLS[c].time}
    const ms=meets(c);LES[c].forEach(l=>{if(!l.taught&&l.date!==null&&(!ms.includes(l.date)||isBlk(l.date)))l.date=null});
    renderPlan();render();toast(CL[c]+' meets every '+a.map(x=>WDN[x]).join(', '));
  }
  else if(d.gosum!==undefined){pv='sum';goPlan()}
  else if(d.goplan!==undefined){pv='cls';pc=null;goPlan()}
});
document.addEventListener('change',e=>{
  const t=e.target;if(!t.dataset)return;
  if(t.id==='alesson')togLink();
  else if(t.dataset.term&&t.value)setTerm(t.dataset.term,t.value);
  else if(t.dataset.nt!==undefined){nf.times[t.dataset.nt]=t.value;updateNF()}
  else if(t.dataset.nf&&t.dataset.nf!=='name'&&t.dataset.nf!=='stu'){nf[t.dataset.nf]=t.dataset.nf==='dur'?+t.value:t.value;updateNF()}
  else if(t.dataset.af){af[t.dataset.af]=t.value;renderPlan()}
  else if(t.dataset.assign!==undefined&&t.value){const l=LES[pc].find(x=>x.id==t.value),n=+t.dataset.assign;l.date=n;renderPlan();render();toast('Assigned to '+lbl(n)+'. '+meetsLeft(pc))}
  else if(t.dataset.stime&&t.value){const [c,d]=t.dataset.stime.split('|');CLS[c].times=CLS[c].times||{};CLS[c].times[d]=t.value;renderPlan();render();toast('Start time updated for '+WDN[d])}
});
const meetsLeft=c=>{const s=stat(c);return s.left+' meeting'+(s.left===1?'':'s')+' left'};
document.addEventListener('input',e=>{const t=e.target;if(t.dataset&&(t.dataset.nf==='name'||t.dataset.nf==='stu'))nf[t.dataset.nf]=t.value;if(t.dataset&&t.dataset.ltitle){find(t.dataset.ltitle).l.title=t.value;render()}});
/* ---------- Setup, classes, activities ---------- */
const PAL=['var(--d)','var(--e)','var(--f)','var(--g)'];
let sv='term',nf={name:'',days:[],time:'10:30',times:{},dur:60,stu:''},gid=null;
const toMin=t=>{const [h,m]=t.split(':').map(Number);return h*60+m};
const dur=c=>CLS[c].dur||60;
const endT=(t,d)=>{const m=toMin(t)+d;return String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
function conflicts(tm,dr,skip){const r=[];Object.keys(CLS).forEach(c=>{if(c===skip)return;Object.keys(tm).forEach(k=>{const d=+k;if(CLS[c].days.includes(d)){const o=toMin(tOf(c,d)),a=toMin(tm[k]);if(a<o+dur(c)&&o<a+dr)r.push(CN[c]+' on '+WDN[d]+' at '+fmt(tOf(c,d)))}})});return r}
const tmOf=c=>Object.fromEntries(CLS[c].days.map(d=>[d,tOf(c,d)]));
const nfTimes=()=>Object.fromEntries(nf.days.map(d=>[d,nf.times[d]||nf.time]));
const confHTML=c=>{const r=conflicts(tmOf(c),dur(c),c);return '<div class="chips" style="margin-top:10px">'+(r.length?`<span class="chip warn">⚠️ Overlaps with ${r.join(', ')}</span>`:'<span class="chip ok">✓ No overlap with your other classes</span>')+'</div>'};
const parseNames=v=>[...new Set(v.split(/[\n,;]+/).map(x=>x.trim()).filter(Boolean))];
function stuHTML(c){return `<p class="hint" style="margin:0 0 10px">One name per line. Attendance and submission lists for ${CL[c]} use this list.</p><textarea id="stuta" rows="10">${esc(ROSTER[c].join('\n'))}</textarea><div class="acts"><button class="btn pri" data-stusave="${c}">Save students</button></div><p class="hint">${ROSTER[c].length} students</p>`}
function goSetup(){renderSetup();show('setup');$$('nav button').forEach(x=>x.removeAttribute('aria-current'));$('nav [data-t=setup]').setAttribute('aria-current','page');$('#setup').scrollTop=0}
function renderSetup(){
  $('#svw').innerHTML=[['term','Term & dates'],['cls','Classes']].map(x=>`<button data-sv="${x[0]}" aria-pressed="${sv===x[0]}">${x[1]}</button>`).join('');
  $('#sbody').innerHTML=sv==='term'?termHTML():clsHTML();
  if(sv==='cls')updateNF();
}
function termHTML(){
  const bl=Object.keys(BLOCKED).map(Number).sort((a,b)=>a-b),wk=Math.ceil((TERM_END-TERM_START+1)/7);
  return `<div class="panel"><b>Term dates</b><label style="margin-top:8px">Start<input type="date" data-term="start" value="${nToDate(TERM_START)}"></label><label>End<input type="date" data-term="end" value="${nToDate(TERM_END)}"></label><span class="hint">${wk} weeks · ${lbl(TERM_START)} to ${lbl(TERM_END)}</span></div>
  <h3 style="margin:16px 0 4px;font-size:16px">Blocked dates</h3><p class="hint" style="margin:0 0 8px">No classes on these dates. Lessons planned on them go back to the dropdown.</p>
  ${bl.length?bl.map(n=>`<div class="panel" style="display:flex;justify-content:space-between;align-items:center;gap:8px"><span><b>${lbl(n)}</b><br><span class="hint">${esc(BLOCKED[n])}</span></span><button class="btn" data-bdel="${n}" aria-label="Remove blocked date ${lbl(n)}">✕</button></div>`).join(''):'<p class="hint">No blocked dates yet.</p>'}
  <div class="panel"><b>Add blocked dates</b><label style="margin-top:8px">From<input type="date" id="bfrom"></label><label>To (optional, for a range)<input type="date" id="bto"></label><label>Reason<input id="breason" placeholder="e.g. Christmas break"></label><button class="btn pri" data-badd>Add blocked dates</button></div>
  <div class="panel"><b>Saved in this browser</b><br><span class="hint">Your changes are saved automatically on this device.</span><div class="acts" style="margin-top:8px"><button class="btn" data-reset>Reset to sample data</button></div></div>`;
}
function weekHTML(){
  return [0,1,2,3,4].map(d=>{const L=Object.keys(CLS).filter(c=>CLS[c].days.includes(d)).sort((a,b)=>tOf(a,d).localeCompare(tOf(b,d))).map(c=>CN[c]+' '+fmt(tOf(c,d))+'–'+fmt(endT(tOf(c,d),dur(c))));
    return `<div style="display:flex;gap:8px;padding:5px 0;border-top:1px solid var(--line)"><b style="min-width:36px">${WDN[d]}</b><span>${L.join(' · ')||'<span class="hint">Free all day</span>'}</span></div>`}).join('');
}
function clsHTML(){
  return Object.keys(CLS).map(c=>`<article class="card" style="--k:${K[c]}"><h3>${CL[c]}</h3><p style="margin:0 0 8px">${schedStr(c)} · ${dur(c)} min · ${ROSTER[c].length} students</p><div class="acts"><button class="btn" data-gosch="${c}">Schedule</button><button class="btn" data-gostu="${c}">Students</button><button class="btn" data-delcls="${c}">Delete</button></div></article>`).join('')+
  `<h3 style="margin:18px 0 8px;font-size:16px">Add a class</h3><div class="panel"><b>Your current week</b><div style="margin-top:6px">${weekHTML()}</div></div>
  <div class="panel"><label>Class name<input data-nf="name" value="${esc(nf.name)}" placeholder="e.g. 9-D Science"></label>
  <label>Meeting days</label><div class="days" id="ndays"></div>
  <div id="ntimes"></div>
  <label>Length<select data-nf="dur">${[45,60,90].map(m=>`<option value="${m}"${nf.dur===m?' selected':''}>${m} minutes</option>`).join('')}</select></label>
  <div class="chips" id="nconf"></div>
  <label>Students (one name per line, or paste a list)<textarea data-nf="stu" rows="6" placeholder="Ana Reyes&#10;Ben Cruz">${esc(nf.stu)}</textarea></label>
  <button class="btn pri" data-addcls>Add class</button></div>`;
}
function updateNF(){
  const r=conflicts(nfTimes(),nf.dur,null);
  $('#ntimes').innerHTML=[...nf.days].sort().map(d=>`<label>${WDN[d]} start time<input type="time" data-nt="${d}" value="${nf.times[d]||nf.time}"></label>`).join('');
  $('#ndays').innerHTML=[0,1,2,3,4].map(d=>`<button class="day" data-nd="${d}" aria-pressed="${nf.days.includes(d)}">${WDN[d]}</button>`).join('');
  $('#nconf').innerHTML=!nf.days.length?'<span class="hint">Pick the meeting days to check them against your schedule.</span>':r.length?`<span class="chip warn">⚠️ Overlaps with ${r.join(', ')}</span>`:'<span class="chip ok">✓ Free: no overlap with your current classes</span>';
}
function addClass(){
  const name=nf.name.trim();
  if(!name){toast('Enter a class name');return}
  if(!nf.days.length){toast('Pick at least one meeting day');return}
  const r=conflicts(nfTimes(),nf.dur,null);
  if(r.length){toast('Overlaps with '+r[0]+'. Change the day or time');return}
  const c='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').find(x=>!CLS[x]);
  const dd=[...nf.days].sort(),tm={};dd.forEach(x=>tm[x]=nf.times[x]||nf.time);CLS[c]={days:dd,time:tm[dd[0]],times:tm,dur:nf.dur};CL[c]=name;CN[c]=name.split(' ')[0];K[c]=PAL[(((c.charCodeAt(0)-68)%4)+4)%4];
  LES[c]=MASTER.map(mkView);ROSTER[c]=parseNames(nf.stu);
  nf={name:'',days:[],time:'10:30',times:{},dur:60,stu:''};
  renderSetup();render();toast(name+' added with '+ROSTER[c].length+' students. Lessons and attendance are ready');
}
function setTerm(k,v){
  const n=toN(v),st=k==='start'?n:TERM_START,en=k==='end'?n:TERM_END;
  if(isNaN(n)||st>=en){toast('The end date must be after the start date');renderSetup();return}
  TERM_START=st;TERM_END=en;const m=applyTerm();renderSetup();renderPlan();toast('Term updated'+(m?'. '+m+' lessons returned to the dropdown':''));
}
function applyTerm(){let m=0;Object.keys(LES).forEach(c=>LES[c].forEach(l=>{if(!l.taught&&l.date!==null&&(l.date<TERM_START||l.date>TERM_END||isBlk(l.date))){l.date=null;m++}}));render();return m}
function togLink(){const l=$('#alesson').value;$('#acwrap').hidden=!!l;$('#adwrap').hidden=!!l;$('#asave').textContent=l?'Link to lesson':'Add to tracker'}
function openGive(id){
  const a=ASG.find(x=>x.id===id);gid=id;
  $('#gtitle2').textContent='Give: '+a.title;$('#ginfo').textContent=CL[a.col]+' · '+giveInfo(a);
  const nx=meets(a.col,TD+1).find(n=>!isBlk(n))||TD+1;
  $('#gdue').innerHTML=Array.from({length:15},(_,i)=>TD+i).map(n=>`<option value="${n}"${n===nx?' selected':''}>${lbl(n)}${CLS[a.col].days.includes(wdOf(n))&&!isBlk(n)?' (class day)':''}${n===TD?' (today)':''}</option>`).join('');
  $('#gmodal').classList.add('on');
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.sv){sv=d.sv;renderSetup()}
  else if(d.nd!==undefined){const k=+d.nd,i=nf.days.indexOf(k);if(i>=0){nf.days.splice(i,1);delete nf.times[k]}else{nf.days.push(k);nf.times[k]=nf.times[k]||nf.time}updateNF()}
  else if(d.addcls!==undefined)addClass();
  else if(d.gosch){pv='cls';pc=d.gosch;ptab='sch';goPlan();$('#plan').scrollTop=0}
  else if(d.gostu){pv='cls';pc=d.gostu;ptab='stu';goPlan();$('#plan').scrollTop=0}
  else if(d.stusave){ROSTER[d.stusave]=parseNames($('#stuta').value);renderPlan();toast('Saved '+ROSTER[d.stusave].length+' students. Attendance is updated')}
  else if(d.bdel){delete BLOCKED[d.bdel];renderSetup();render();toast('Blocked date removed')}
  else if(d.badd!==undefined){
    const f=$('#bfrom').value,t=$('#bto').value||f,rs_=$('#breason').value.trim()||'No class';
    if(!f){toast('Pick a start date');return}
    const a=toN(f),z=toN(t);if(z<a){toast('The end date must be on or after the start');return}
    for(let n=a;n<=z;n++)BLOCKED[n]=rs_;
    const m=applyTerm();renderSetup();renderPlan();toast((z-a+1)+' date'+(z>a?'s':'')+' blocked'+(m?'. '+m+' lessons returned to the dropdown':''));
  }
  else if(d.delact){const i=ACT.findIndex(t=>t.id==d.delact);ACT.splice(i,1);syncActs();renderPlan();render();toast('Activity removed from the lesson')}
  else if(d.give)openGive(+d.give);
  else if(d.skip){const a=ASG.find(x=>x.id==d.skip);a.stage=-2;renderTracker();toast('Skipped. It is no longer required for '+CN[a.col])}
});
$('#gcancel').onclick=()=>$('#gmodal').classList.remove('on');
$('#gsave').onclick=()=>{
  const a=ASG.find(x=>x.id===gid);a.stage=0;a.given=TD;a.due=+$('#gdue').value;a.miss=[];a.late=[];
  $('#gmodal').classList.remove('on');renderTracker();renderPlan();toast('Given. It is now in your Collect list, due '+lbl(a.due));
};
/* ---------- Summary of assignments, class overview, delete, save ---------- */
let sm='les',af={cls:'all',st:'all'},cvC=null,cvS=null,cvMode='week',cmFn=null,noSave=false,_st,acC=null,acL='all',acOnly=false,attC=null,attN=null,attFrom='home';
const SKEY='teacher-mockup-v2';
function sumHTML(){
  return `<div class="seg" role="group" aria-label="Summary view"><button data-sm="les" aria-pressed="${sm==='les'}">Lessons</button><button data-sm="act" aria-pressed="${sm==='act'}">Assignments</button></div>`+(sm==='act'?actHTML():lesSumHTML());
}
function actStatus(t,c){const a=ASG.find(x=>x.actId===t.id&&x.col===c);return !a?{k:'none',a}:{k:a.stage===-2?'skip':a.stage===-1?'not':'given',a}}
function actHTML(){
  const cl=Object.keys(CLS),want=af.cls==='all'?cl:[af.cls],ok=k=>af.st==='all'||(af.st==='given'?k==='given':k!=='given');
  const SL={given:'✅ Given',not:'⏳ Not given yet',none:'➖ Lesson not planned yet',skip:'⏭ Skipped'};
  const chip=(c,k,a)=>`<span class="chip ${k==='given'?'ok':k==='not'?'warn':''}">${CN[c]}: ${SL[k]}</span>${k==='not'?`<button class="btn" data-give="${a.id}" style="padding:2px 8px;font-size:12px">Give now</button>`:''}`;
  let h=`<div class="panel"><label>Class<select data-af="cls"><option value="all">All classes</option>${cl.map(c=>`<option value="${c}"${af.cls===c?' selected':''}>${CL[c]}</option>`).join('')}</select></label><label>Given status<select data-af="st">${[['all','All'],['given','Given'],['not','Not given']].map(x=>`<option value="${x[0]}"${af.st===x[0]?' selected':''}>${x[1]}</option>`).join('')}</select></label></div>`;
  const linked=ACT.map(t=>({t,rows:want.map(c=>({c,...actStatus(t,c)})).filter(r=>ok(r.k))})).filter(x=>x.rows.length);
  h+=`<h3 style="margin:14px 0 8px;font-size:16px">Linked to a lesson (${linked.length})</h3>`;
  if(!linked.length)h+='<p class="hint">No linked assignments match these filters.</p>';
  MASTER.forEach((m,i)=>{const it=linked.filter(x=>x.t.lessonId===m.id);if(!it.length)return;
    h+=`<div class="hint" style="margin:10px 0 6px"><b>L${i+1}</b> ${esc(m.title)}</div>`+it.map(x=>`<article class="card" style="--k:var(--line)"><div class="t">${x.t.type}</div><h3>${esc(x.t.title)}</h3><div class="chips" style="margin:6px 0 0">${x.rows.map(r=>chip(r.c,r.k,r.a)).join('')}</div></article>`).join('')});
  const free=ASG.filter(a=>!a.actId&&a.stage>=0&&want.includes(a.col)&&ok('given'));
  h+=`<h3 style="margin:18px 0 8px;font-size:16px">Not linked to a lesson (${free.length})</h3>`;
  if(!free.length)h+='<p class="hint">No one-off assignments match these filters.</p>';
  h+=free.map(a=>`<article class="card" style="--k:${K[a.col]}"><div class="t">${a.type}</div><h3>${esc(a.title)}</h3><div class="chips" style="margin:6px 0 0"><span class="chip ok">${CN[a.col]}: ✅ Given ${lbl(a.given)}</span><span class="chip">Due ${lbl(a.due)}</span></div></article>`).join('');
  if(af.st==='not')h=h.replace(/(<h3 style="margin:18px 0 8px;font-size:16px">Not linked[^]*)$/,'<h3 style="margin:18px 0 8px;font-size:16px">Not linked to a lesson (0)</h3><p class="hint">One-off assignments are logged when you give them, so none are waiting.</p>');
  return h;
}
function cvMeet(c,n){
  const ls=lessOn(c,n),t=tOf(c,wdOf(n)),give=ASG.filter(a=>a.col===c&&a.stage===-1&&(a.plan===n||(n===TD&&a.plan<TD))),coll=ASG.filter(a=>a.col===c&&a.stage===0&&a.due===n);
  return `<div class="card" style="--k:${K[c]}"><div class="t">${lbl(n)}${n===TD?' · Today':''} · ${fmt(t)} to ${fmt(endT(t,dur(c)))}</div>`+
   (ls.length?ls.map(l=>`<div style="margin:4px 0"><b>L${LES[c].indexOf(l)+1}</b> ${esc(l.title)}${l.taught?' ✅':''}</div>`).join(''):'<div style="margin:4px 0"><span class="chip warn">No lesson planned yet</span></div>')+
   (give.length?'<div class="hint" style="margin-top:8px">📤 To give</div>'+give.map(a=>`<div>📝 ${esc(a.title)}${a.plan<n?' <span class="hint">(carried over)</span>':''}</div>`).join(''):'')+
   (coll.length?'<div class="hint" style="margin-top:8px">📥 Due this day, to collect</div>'+coll.map(a=>`<div>📝 ${esc(a.title)}</div>`).join(''):'')+'</div>';
}
function cvHTML(){
  const c=cvC,st=stat(c),o=owed(c),ms=meets(c).filter(n=>n>=wo*7&&n<=wo*7+4);
  let h=`<h2 style="margin:4px 0 4px"><span style="color:${K[c]}">●</span> ${CL[c]}</h2><p class="hint" style="margin:0 0 10px">${schedStr(c)} · ${ROSTER[c].length} students</p><div class="chips"><span class="chip">📅 ${st.left} meetings left</span><span class="chip">📘 ${st.todo} lessons to teach</span><span class="chip">📤 ${o} activit${o===1?'y':'ies'} to give</span>${st.todo>st.left?`<span class="chip warn">${st.todo-st.left} more lessons than meetings</span>`:''}${actWarnHTML(c)}</div>`;
  h+=cvProgress(c)+cvAtt(c);
  h+=`<div class="seg" role="group" aria-label="Overview range"><button data-cvm="day" aria-pressed="${cvMode==='day'}">Day</button><button data-cvm="week" aria-pressed="${cvMode==='week'}">Week</button></div>`+wkNav();
  if(cvMode==='day'){
    h+='<div class="days">'+[0,1,2,3,4].map(i=>{const n=dN(i);return `<button class="day" data-d="${i}" aria-pressed="${i===sel}">${WDN[i]}<b>${dNum(n)}</b>${ms.includes(n)&&!isBlk(n)?`<span class="dot" style="background:${K[c]}"></span>`:''}</button>`}).join('')+'</div>';
    const n=dN(sel);
    h+=ms.includes(n)&&!isBlk(n)?cvMeet(c,n):`<p class="hint">${isBlk(n)?'No class: '+esc(BLOCKED[n]):'No meeting on '+lbl(n)+'.'}</p>`;
  }else h+=ms.length?ms.map(n=>isBlk(n)?`<div class="card" style="--k:var(--line);opacity:.7"><div class="t">${lbl(n)}</div><p style="margin:0">No class: ${esc(BLOCKED[n])}</p></div>`:cvMeet(c,n)).join(''):'<p class="hint">No meetings this week.</p>';
  const chk=ASG.filter(a=>a.col===c&&a.stage===1),out=ASG.filter(a=>a.col===c&&a.stage===0),mi=mbs().filter(x=>x.col===c),beh=LES[c].filter(l=>!l.taught&&l.date!==null&&l.date<TD).length,L=[];
  if(chk.length)L.push('📥 To check: '+chk.map(a=>esc(a.title)).join(', '));
  if(out.length)L.push('📝 Out for collection: '+out.map(a=>esc(a.title)+' (due '+lbl(a.due)+')').join(', '));
  if(mi.length)L.push('❌ Missing work: '+mi.map(x=>x.n+' ('+x.items.length+')').join(', '));
  if(beh)L.push('⚠️ '+beh+' past lesson'+(beh>1?'s':'')+' not marked taught');
  return h+`<h3 style="margin:16px 0 8px;font-size:16px">Needs attention</h3><div class="panel">${L.length?L.join('<br>'):'✅ Nothing waiting for this class.'}</div><div class="acts"><button class="btn" data-gocal="${c}">Open in Plan</button><button class="btn" data-gogive>Open Work tab</button></div>`+cvStudents(c);
}
function renderCV(){if(!(cvC&&CLS[cvC]))return;if(cvS&&!ROSTER[cvC].includes(cvS))cvS=null;$('#cvback').textContent=cvS?'← '+CL[cvC]:'← Home';$('#cvbody').innerHTML=cvS?studHTML(cvC,cvS):cvHTML()}
const navHome=()=>{$$('nav button').forEach(x=>x.removeAttribute('aria-current'));$('nav [data-t=home]').setAttribute('aria-current','page')};
function askConfirm(title,text,ok,fn){$('#cmtitle').textContent=title;$('#cmtext').textContent=text;$('#cmok').textContent=ok;cmFn=fn;$('#cmodal').classList.add('on')}
$('#cmcancel').onclick=()=>$('#cmodal').classList.remove('on');
$('#cmok').onclick=()=>{$('#cmodal').classList.remove('on');if(cmFn)cmFn()};
function delClass(c){
  if(Object.keys(CLS).length<2){toast('Keep at least one class');return}
  const nm=CL[c];delete CLS[c];delete CL[c];delete CN[c];delete K[c];delete LES[c];delete ROSTER[c];
  for(let i=ASG.length-1;i>=0;i--)if(ASG[i].col===c)ASG.splice(i,1);
  [done,AT].forEach(o=>Object.keys(o).forEach(k=>{if(k.startsWith(c+'|'))delete o[k]}));
  if(pc===c)pc=null;if(cvC===c){cvC=null;show('home');navHome()}
  renderPlan();renderSetup();renderTracker();toast(nm+' deleted');
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.wk!==undefined){wo=+d.wk===0?0:wo+ +d.wk;render()}
  else if(d.mo!==undefined){mo=+d.mo===0?0:mo+ +d.mo;render()}
  else if(d.md!==undefined){const n=+d.md;wo=Math.floor(n/7);sel=Math.min(wdOf(n),4);view='day';render()}
  else if(d.cv){cvC=d.cv;cvS=null;renderCV();show('cview');navHome();$('#cview').scrollTop=0}
  else if(d.cvb!==undefined){if(cvS){cvS=null;renderCV()}else{show('home');navHome()}}
  else if(d.cvm){cvMode=d.cvm;renderCV()}
  else if(d.sm){sm=d.sm;renderPlan()}
  else if(d.delcls){const c=d.delcls;if(Object.keys(CLS).length<2){toast('Keep at least one class');return}askConfirm('Delete '+CL[c]+'?','This removes its schedule, student list, lesson progress, and assignments. This cannot be undone.','Delete class',()=>delClass(c))}
  else if(d.reset!==undefined)askConfirm('Reset to sample data?','This clears everything you changed in this browser and restores the sample classes.','Reset',()=>{noSave=true;try{localStorage.removeItem(SKEY)}catch(e){}try{location.reload()}catch(e){toast('Reload the page to see the sample data')}});
});
function snapshot(){return {v:2,CLS,CL,CN,K,ROSTER,MASTER,LES:Object.fromEntries(Object.keys(LES).map(c=>[c,LES[c].map(l=>({id:l.id,taught:l.taught,date:l.date}))])),ASG,ACT,BLOCKED,TERM_START,TERM_END,nid,AID,LID,done,AT,saved,streak}}
function save(){if(noSave)return;clearTimeout(_st);_st=setTimeout(()=>{try{localStorage.setItem(SKEY,JSON.stringify(snapshot()))}catch(e){}},200)}
function load(){
  let d=null;try{d=JSON.parse(localStorage.getItem(SKEY)||'null')}catch(e){return}
  if(!d||d.v!==2)return;
  try{
    const swap=(t,x)=>{Object.keys(t).forEach(k=>delete t[k]);Object.assign(t,x)};
    const mig=o=>Object.keys(o).forEach(k=>{const m=/^(\d+)-(\d+)$/.exec(k);if(m){const x=slots(+m[1])[+m[2]];if(x)o[x[0]+'|'+m[1]]=o[k];delete o[k]}});
    swap(CLS,d.CLS);swap(CL,d.CL);swap(CN,d.CN);swap(K,d.K);swap(ROSTER,d.ROSTER);swap(BLOCKED,d.BLOCKED);swap(done,d.done);swap(AT,d.AT||{});
    MASTER.length=0;d.MASTER.forEach(m=>MASTER.push(m));
    Object.keys(LES).forEach(k=>delete LES[k]);
    Object.keys(d.LES).forEach(c=>{LES[c]=MASTER.map(m=>{const v=mkView(m),p=d.LES[c].find(x=>x.id===m.id);if(p){v.taught=p.taught;v.date=p.date}return v})});
    ASG.length=0;d.ASG.forEach(a=>ASG.push(a));ACT.length=0;d.ACT.forEach(a=>ACT.push(a));
    TERM_START=d.TERM_START;TERM_END=d.TERM_END;nid=d.nid;AID=d.AID;LID=d.LID;saved=d.saved;streak=d.streak;
    mig(done);mig(AT);
    $('#streak').textContent='🔥 '+streak+'-day streak';$('#savedtxt').textContent='🌿 '+saved.toFixed(1)+' hrs of breathing room this week';
  }catch(e){noSave=true;try{localStorage.removeItem(SKEY)}catch(x){}location.reload()}
}
/* ---------- Attendance records and student detail ---------- */
const sessionsOf=c=>meets(c).filter(n=>n<=TD&&!isBlk(n));
const absCount=(c,nm,excl)=>sessionsOf(c).filter(n=>n!==excl&&done[c+'|'+n]&&(AT[c+'|'+n]||{})[nm]==='absent').length;
function attStats(c,nm){
  let p=0,a=0,l=0,e=0,sess=0;
  sessionsOf(c).forEach(n=>{if(!done[c+'|'+n])return;sess++;const m=AT[c+'|'+n]||{};(nm?[nm]:ROSTER[c]).forEach(x=>{const v=m[x]||'present';if(v==='absent')a++;else if(v==='late')l++;else if(v==='excused')e++;else p++})});
  const d=p+l+a;return{p,a,l,e,sess,rate:d?Math.round((p+l)/d*100):null};
}
const missOf=(c,nm)=>ASG.filter(a=>a.col===c&&a.stage>=1&&a.miss.includes(nm)).length;
const CE={present:'✅',absent:'❌',late:'⏰',excused:'📄'};
const shortD=n=>{const x=lbl(n).split(' ');return x[0]+'<br>'+x[1]+' '+x[2]};
function renderArec(){
  const cl=Object.keys(CLS);if(!cl.length)return;if(!acC||!CLS[acC])acC=cl[0];
  const c=acC;let ss=sessionsOf(c);
  const lo=LES[c].map((l,i)=>[l,i]).filter(x=>x[0].date!==null&&ss.includes(x[0].date));
  if(acL!=='all'&&!lo.some(x=>String(x[0].id)===String(acL)))acL='all';
  if(acL!=='all')ss=ss.filter(n=>lessOn(c,n).some(l=>String(l.id)===String(acL)));
  let p=0,a=0,l=0,e=0;
  const rows=ROSTER[c].map(nm=>{const r={nm,a:0,l:0,cells:[]};r.cells=ss.map(n=>{if(!done[c+'|'+n])return'·';const v=(AT[c+'|'+n]||{})[nm]||'present';if(v==='absent'){a++;r.a++}else if(v==='late'){l++;r.l++}else if(v==='excused')e++;else p++;return CE[v]});return r}).filter(r=>!acOnly||r.a+r.l>0);
  const rate=(p+l+a)?Math.round((p+l)/(p+l+a)*100):null,today=slots(TD).some(x=>x[0]===c)&&!done[c+'|'+TD];
  let h=`<h2 style="margin-bottom:10px">Attendance</h2><div class="crow" role="group" aria-label="Class">${cl.map(k=>`<button class="cbtn" style="--k:${K[k]}" data-ac="${k}" aria-pressed="${k===c}">${CN[k]}</button>`).join('')}</div>`;
  h+=`<div class="panel"><label>Lesson<select data-alf><option value="all">All lessons</option>${lo.map(([x,i])=>`<option value="${x.id}"${String(x.id)===String(acL)?' selected':''}>L${i+1} ${esc(x.title)} (${lbl(x.date).slice(4)})</option>`).join('')}</select></label><button class="btn" data-aonly aria-pressed="${acOnly}" style="${acOnly?'background:var(--ink);color:var(--bg)':''}">${acOnly?'Showing students with absences or late':'Show only students with absences or late'}</button></div>`;
  h+=`<div class="chips"><span class="chip ${rate!==null&&rate>=90?'ok':'warn'}">${rate===null?'No records yet':rate+'% attendance'}</span><span class="chip">❌ ${a} absent</span><span class="chip">⏰ ${l} late</span><span class="chip">📄 ${e} excused</span><span class="chip">${ss.filter(n=>done[c+'|'+n]).length} of ${ss.length} meetings recorded</span></div>`;
  if(today)h+=`<div class="acts" style="margin-bottom:10px"><button class="btn pri" data-ae="${c}|${TD}">Take today's attendance</button></div>`;
  if(!ss.length)h+='<p class="hint">No meetings match this filter yet.</p>';
  else h+=`<div style="overflow-x:auto"><table class="mx"><thead><tr><th>Student</th>${ss.map(n=>`<th><button data-ae="${c}|${n}" aria-label="Open attendance for ${lbl(n)}">${shortD(n)}<br><span class="hint">${lessOn(c,n).map(x=>'L'+(LES[c].indexOf(x)+1)).join('+')||'–'}</span></button></th>`).join('')}<th>❌</th><th>⏰</th></tr></thead><tbody>${rows.map(r=>`<tr><td><button data-astu="${c}|${esc(r.nm)}" style="text-align:left"><b>${esc(r.nm)}</b>${absCount(c,r.nm,-99)>=3?' ⚠️':''}</button></td>${r.cells.map(x=>`<td>${x}</td>`).join('')}<td>${r.a||''}</td><td>${r.l||''}</td></tr>`).join('')}</tbody></table></div><p class="hint" style="margin-top:8px">Tap a date to take or edit attendance. Tap a name to see that student's activities. ⚠️ means 3 or more absences.</p>`;
  $('#arbody').innerHTML=h;
}
function cvProgress(c){
  const L=LES[c],tot=L.length||1,tg=L.filter(l=>l.taught).length,beh=L.filter(l=>!l.taught&&l.date!==null&&l.date<=TD).length,up=L.filter(l=>!l.taught&&l.date!==null&&l.date>TD).length,un=L.length-tg-beh-up;
  const pastP=L.filter(l=>l.date!==null&&l.date<TD),cov=pastP.filter(l=>l.taught).length,late=pastP.length-cov,pt=x=>(x/tot*100)+'%';
  return `<div class="panel"><b>Lessons covered</b> <span class="hint">${tg} of ${L.length} taught</span><div class="pb" role="img" aria-label="${tg} lessons taught, ${beh} planned but not taught, ${up} planned ahead, ${un} not planned"><i style="width:${pt(tg)};background:${K[c]}"></i><i style="width:${pt(beh)};background:var(--late)"></i><i style="width:${pt(up)};background:color-mix(in srgb,${K[c]} 35%,var(--surface))"></i></div><div class="chips" style="margin:0"><span class="chip">● ${tg} taught</span><span class="chip">${beh} due, not taught</span><span class="chip">${up} planned ahead</span><span class="chip">${un} not planned</span></div><div class="chips" style="margin:8px 0 0">${pastP.length?(late?`<span class="chip warn">${late} behind the plan</span>`:'<span class="chip ok">✅ On plan so far</span>'):'<span class="chip">Nothing due before today</span>'}</div></div>`;
}
function cvAtt(c){
  const a=attStats(c);
  return `<div class="panel"><b>Attendance</b> ${a.sess?`<span class="hint">${a.sess} meetings recorded</span>`:''}${a.rate===null?'<p style="margin:6px 0 0">No attendance recorded yet.</p>':`<div class="pb"><i style="width:${a.rate}%;background:var(--ok)"></i></div><div class="chips" style="margin:0"><span class="chip ok">${a.rate}% attendance</span><span class="chip">❌ ${a.a} absent</span><span class="chip">⏰ ${a.l} late</span><span class="chip">📄 ${a.e} excused</span></div><div class="hint" style="margin-top:6px">Late counts as present. Excused absences are not counted against the rate.</div>`}<div class="acts" style="margin-top:10px"><button class="btn" data-ac2="${c}">View full records</button></div></div>`;
}
function cvStudents(c){
  const R=ROSTER[c].map(nm=>({nm,a:attStats(c,nm),m:missOf(c,nm)})).sort((x,y)=>(y.a.a+y.m)-(x.a.a+x.m));
  return `<h3 style="margin:16px 0 8px;font-size:16px">Students (${R.length})</h3><p class="hint" style="margin:0 0 8px">Tap a student to see their attendance and activities.</p>`+R.map(r=>`<button class="card srow" style="--k:${K[c]};margin-bottom:8px" data-cvs="${esc(r.nm)}"><b>${esc(r.nm)}</b><br><span class="hint">❌ ${r.a.a} absent · ⏰ ${r.a.l} late · 📝 ${r.m} missed</span></button>`).join('');
}
function studHTML(c,nm){
  const a=attStats(c,nm),L=ASG.filter(x=>x.col===c&&x.stage>=1),miss=L.filter(x=>x.miss.includes(nm)),late=L.filter(x=>x.late.includes(nm)),sub=L.filter(x=>!x.miss.includes(nm)&&!x.late.includes(nm)),wait=ASG.filter(x=>x.col===c&&x.stage===0).length;
  const row=(x,ic,btn)=>`<div class="ga" style="border-style:solid;border-color:var(--line)"><span>${ic} ${esc(x.title)}<br><span class="hint">${x.type} · due ${lbl(x.due)}</span></span>${btn?`<button class="btn" data-hi="${x.id}~${esc(nm)}">Handed in</button>`:''}</div>`;
  const hist=sessionsOf(c).filter(n=>done[c+'|'+n]).map(n=>{const v=(AT[c+'|'+n]||{})[nm]||'present';return `<span class="chip">${lbl(n).slice(4)} ${CE[v]}</span>`}).join('');
  return `<h2 style="margin:4px 0 4px">${esc(nm)}</h2><p class="hint" style="margin:0 0 10px">${CL[c]}</p>
  <div class="panel"><b>Attendance</b>${a.rate===null?'<p style="margin:6px 0 0">No attendance recorded yet.</p>':`<div class="pb"><i style="width:${a.rate}%;background:var(--ok)"></i></div><div class="chips" style="margin:0"><span class="chip ok">${a.rate}% attendance</span><span class="chip">❌ ${a.a} absent</span><span class="chip">⏰ ${a.l} late</span><span class="chip">📄 ${a.e} excused</span></div><div class="chips" style="margin:8px 0 0">${hist}</div>`}</div>
  <div class="panel"><b>Activities</b><div class="chips" style="margin:8px 0 0"><span class="chip ok">✅ ${sub.length} submitted</span><span class="chip">⏰ ${late.length} late</span><span class="chip ${miss.length?'warn':''}">❌ ${miss.length} missed</span></div>${wait?`<div class="hint">${wait} more ${wait>1?'are':'is'} still out and not collected yet.</div>`:''}</div>
  <h3 style="margin:14px 0 8px;font-size:16px">❌ Missed (${miss.length})</h3>${miss.length?miss.map(x=>row(x,'❌',true)).join('')+`<div class="acts"><button class="btn pri" data-rem="${esc(nm)}">Remind parent</button></div>`:'<p class="hint">Nothing missed.</p>'}
  <h3 style="margin:14px 0 8px;font-size:16px">⏰ Handed in late (${late.length})</h3>${late.length?late.map(x=>row(x,'⏰',false)).join(''):'<p class="hint">None.</p>'}
  <h3 style="margin:14px 0 8px;font-size:16px">✅ Submitted (${sub.length})</h3>${sub.length?sub.map(x=>row(x,'✅',false)).join(''):'<p class="hint">Nothing collected yet.</p>'}`;
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.ac){acC=d.ac;acL='all';renderArec()}
  else if(d.aonly!==undefined){acOnly=!acOnly;renderArec()}
  else if(d.ae){const [c,n]=d.ae.split('|');openAttFor(c,+n,'arec')}
  else if(d.ac2){acC=d.ac2;acL='all';renderArec();show('arec')}
  else if(d.cvs){cvS=d.cvs;renderCV();$('#cview').scrollTop=0}
  else if(d.astu){const i=d.astu.indexOf('|');cvC=d.astu.slice(0,i);cvS=d.astu.slice(i+1);renderCV();show('cview');$('#cview').scrollTop=0}
});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset&&t.dataset.alf!==undefined){acL=t.value;renderArec()}});
$('#breathe').onclick=()=>{
  const st=$('#streak'),on=st.dataset.b!=='1';st.dataset.b=on?'1':'';
  st.textContent=on?'🌿 Breathe day · streak safe':'🔥 '+streak+'-day streak';
  $('#breathe').textContent=on?'↩ Back to work':'🌿 Take a breathe day';
  toast(on?'Breathe day on. Your streak is safe. Rest well.':'Welcome back. One step at a time.');
};
load();renderTracker();renderPlan();renderSetup();
