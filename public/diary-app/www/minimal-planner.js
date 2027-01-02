(()=>{
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const months='January February March April May June July August September October November December'.split(' ');
const weekdays=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const today2027='2027-01-02';
let view='planner', selected=today2027, taskFilter='all';
const monthKey=d=>d.slice(0,7);
const validDate=d=>{if(!/^2027-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(d||''))return false;const x=new Date(d+'T12:00:00');return !Number.isNaN(x.getTime())&&dateString(x)===d;};
function ready(){
 st.tasks=Array.isArray(st.tasks)?st.tasks:[];
 st.monthGoals=st.monthGoals||{};
 st.monthGoalDone=st.monthGoalDone||{};
 st.yearbookPages=st.yearbookPages||{};
 selected=validDate(st.day)?st.day:(validDate(selected)?selected:today2027);
}
function saveState(){
 save();
 const el=document.querySelector('#p365Saved');
 if(el)el.textContent='Saved on this device';
}
function monthTasks(mk){return st.tasks.filter(t=>t.date&&t.date.startsWith(mk)&&validDate(t.date));}
function doneTasks(){return st.tasks.filter(t=>t.done&&validDate(t.date));}
function completedGoals(){return Object.values(st.monthGoalDone).filter(Boolean).length;}
function monthStats(mk){const a=monthTasks(mk);return {total:a.length,done:a.filter(t=>t.done).length};}
function revealPastMonths(){
 const now=new Date(),current=now.getFullYear()>2027?'2028-01':now.getFullYear()<2027?'2027-01':dateNow().slice(0,7);
 for(let i=0;i<12;i++){
  const mk='2027-'+pad(i+1);
  if(mk>=current||st.yearbookPages[mk])continue;
  const a=monthTasks(mk),done=a.filter(t=>t.done);
  st.yearbookPages[mk]={goal:st.monthGoals[mk]||'',goalDone:!!st.monthGoalDone[mk],total:a.length,done:done.length,wins:done.slice(0,10).map(t=>t.title),revealed:dateNow()};
 }
}
function dateNow(){const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());}
function toast(s){const el=document.querySelector('#toast');if(el){el.textContent=s;clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.textContent='',2400);}}
function monthChange(delta){
 const current=new Date(selected+'T12:00:00'),targetMonth=current.getMonth()+delta;
 if(targetMonth<0||targetMonth>11){toast('Project 365 is set up for 2027.');return;}
 const day=Math.min(current.getDate(),new Date(2027,targetMonth+1,0).getDate());
 const d=new Date(2027,targetMonth,day);
 if(d.getFullYear()!==2027){toast('Project 365 is set up for 2027.');return;}
 selected=dateString(d);st.day=selected;saveState();draw();
}
function dateString(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());}
function modal(title,body,submitLabel='Save'){
 const el=document.querySelector('#modal');
 el.innerHTML='<div class="p365-modal-head"><div><small>PROJECT 365</small><h2 id="dialogTitle">'+title+'</h2></div><button type="button" data-p365="close" aria-label="Close">×</button></div><form id="p365Form">'+body+'<div class="p365-modal-actions"><button type="button" class="p365-soft" data-p365="close">Cancel</button><button class="p365-primary" type="submit">'+submitLabel+'</button></div></form>';
 if(!el.open)el.showModal();
}
function taskForm(id){
 const t=id?st.tasks.find(x=>String(x.id)===String(id)):null;
 const mk=monthKey(t?.date||selected),monthIndex=+mk.slice(5)-1,daysInMonth=new Date(2027,monthIndex+1,0).getDate();
 const chosen=t?[+t.date.slice(8,10)]:[+selected.slice(8,10)];
 const dayOptions=Array.from({length:daysInMonth},(_,i)=>{const n=i+1,d=mk+'-'+pad(n);return '<label class="p365-day-option"><input type="checkbox" name="days" value="'+d+'" '+(chosen.includes(n)?'checked':'')+' '+(t?'disabled':'')+'><span>'+n+'</span></label>';}).join('');
 modal(t?'Edit plan item':'Plan this month',
 '<label>What are you planning?<input name="title" required maxlength="100" value="'+esc(t?.title||'')+'" placeholder="e.g. Practise Python or finish assignment"></label>'+
 '<label>Plan type<select name="kind"><option value="task" '+(t?.kind!=='skill'?'selected':'')+'>Task</option><option value="skill" '+(t?.kind==='skill'?'selected':'')+'>Skill practice</option></select></label>'+
 '<div class="p365-day-picker"><span class="p365-form-label">Choose day(s) in '+months[monthIndex]+' 2027</span><p>Select one or more dates. Your plan will appear on every selected day.</p><div class="p365-day-grid">'+dayOptions+'</div></div>'+
 '<div class="p365-form-row"><label>Start time (optional)<input name="time" type="time" value="'+esc(t?.time||'')+'"></label>'+
 '<label>Time needed<select name="duration">'+[['15m','15 minutes'],['30m','30 minutes'],['45m','45 minutes'],['1h','1 hour'],['1.5h','1.5 hours'],['2h','2 hours'],['3h','3 hours'],['4h','4 hours']].map(([v,l])=>'<option value="'+v+'" '+((t?.duration||'1h')===v?'selected':'')+'>'+l+'</option>').join('')+'</select></label></div>'+
 (t?'<button type="button" class="p365-delete" data-p365="deleteTask" data-id="'+t.id+'">Delete this item</button>':''),
 t?'Save changes':'Add to monthly plan');
 document.querySelector('#p365Form').onsubmit=e=>{
  e.preventDefault();e.stopPropagation();
  const f=new FormData(e.target),title=(f.get('title')||'').trim(),dates=f.getAll('days');
  if(!title){toast('Give your plan a name first.');return;}
  if(t){
   t.title=title;t.kind=f.get('kind')||'task';t.time=f.get('time')||'';t.duration=f.get('duration')||'1h';
  }else{
   if(!dates.length){toast('Choose at least one day for this plan.');return;}
   dates.forEach((d,i)=>{if(validDate(d)&&d.startsWith(mk))st.tasks.push({id:Date.now()+i,title,date:d,time:f.get('time')||'',duration:f.get('duration')||'1h',kind:f.get('kind')||'task',done:false});});
  }
  selected=t?t.date:dates[0];st.day=selected;saveState();document.querySelector('#modal').close();draw();toast(t?'Plan item updated':dates.length+' day(s) added to your monthly plan');
 };
}
function goalForm(){
 const mk=monthKey(selected),goal=st.monthGoals[mk]||'',done=!!st.monthGoalDone[mk];
 modal('One goal for '+months[+mk.slice(5)-1],
 '<p class="p365-modal-note">Choose one meaningful focus for this month. You can update it whenever your plans change.</p>'+
 '<label>My monthly goal<textarea name="goal" maxlength="500" rows="4" placeholder="This month, I want to…">'+esc(goal)+'</textarea></label>'+
 '<label class="p365-checkline"><input type="checkbox" name="goalDone" '+(done?'checked':'')+'> I completed this monthly goal</label>',
 'Save monthly goal');
 document.querySelector('#p365Form').onsubmit=e=>{
  e.preventDefault();e.stopPropagation();const f=new FormData(e.target);
  st.monthGoals[mk]=(f.get('goal')||'').trim();st.monthGoalDone[mk]=f.has('goalDone');
  saveState();document.querySelector('#modal').close();draw();toast('Monthly goal saved');
 };
}
function calendarMarkup(mk){
 const y=+mk.slice(0,4),m=+mk.slice(5,7)-1,days=new Date(y,m+1,0).getDate(),offset=new Date(y,m,1).getDay();
 return weekdays.map(d=>'<span class="p365-dow">'+d[0]+'</span>').join('')+
 '<span></span>'.repeat(offset)+Array.from({length:days},(_,i)=>{
  const d=mk+'-'+pad(i+1),a=st.tasks.filter(t=>t.date===d),done=a.filter(t=>t.done).length;
  return '<button class="p365-date '+(d===selected?'sel':'')+'" data-p365="day" data-date="'+d+'" aria-label="'+d+', '+a.length+' tasks">'+(i+1)+(a.length?'<small>'+done+'/'+a.length+'</small>':'')+'</button>';
 }).join('');
}
function dailyGraph(mk,kind){
 const days=new Date(+mk.slice(0,4),+mk.slice(5,7),0).getDate();
 return Array.from({length:days},(_,i)=>{
  const d=mk+'-'+pad(i+1),a=st.tasks.filter(t=>t.date===d&&(kind==='skill'?t.kind==='skill':t.kind!=='skill')),n=a.length,c=a.filter(t=>t.done).length;
  const h=n?Math.max(7,c/n*100):3;
  return '<i class="'+(n&&c===n?'complete':'')+'" style="height:'+h+'%" title="'+d+': '+c+' of '+n+' '+(kind==='skill'?'skill sessions':'tasks')+'"></i>';
 }).join('');
}
function progressCard(mk,kind,title,subtitle){
 const a=monthTasks(mk).filter(t=>kind==='skill'?t.kind==='skill':t.kind!=='skill'),done=a.filter(t=>t.done).length,pct=a.length?Math.round(done/a.length*100):0;
 return '<div class="p365-card p365-progress-card '+(kind==='skill'?'skill-card':'task-card')+'"><div class="p365-progress-card-head"><div><small class="p365-kicker">'+subtitle+'</small><h2>'+title+'</h2></div><span class="p365-progress-percent">'+pct+'%</span></div><div class="p365-progress-number"><b>'+done+'</b><span>of '+a.length+' completed</span></div><div class="p365-progress-track"><i style="width:'+pct+'%"></i></div><div class="p365-graph">'+dailyGraph(mk,kind)+'</div><div class="p365-graph-legend"><span>Daily completion</span><span>'+months[+mk.slice(5)-1]+'</span></div></div>';
}
function durationLabel(value){return ({'15m':'15 min','30m':'30 min','45m':'45 min','1h':'1 hour','1.5h':'1.5 hours','2h':'2 hours','3h':'3 hours','4h':'4 hours'})[value]||value||'Time not set';}
function timeRange(t){
 if(!t.time)return 'Flexible time';
 const parts=t.time.split(':').map(Number),mins=parts[0]*60+parts[1],raw=t.duration||'1h',dur=parseFloat(raw)*(raw.endsWith('m')?1/60:1),end=(mins+Math.round(dur*60))%1440;
 return t.time+' – '+pad(Math.floor(end/60))+':'+pad(end%60);
}
function taskRows(list){
 if(!list.length)return '<div class="p365-empty"><span>✿</span><b>No plans for this day yet</b><p>Choose the days you want your tasks and skill practice to appear.</p><button class="p365-soft" data-p365="addtask">＋ Add to monthly plan</button></div>';
 return '<div class="p365-timeline">'+list.map(t=>'<article class="p365-timeline-item '+(t.kind==='skill'?'is-skill':'is-task')+'"><div class="p365-timeline-time"><b>'+(t.time?esc(timeRange(t)):'Anytime')+'</b><small>'+esc(durationLabel(t.duration))+'</small></div><div class="p365-timeline-content"><div class="p365-timeline-title"><label class="p365-task-label"><input type="checkbox" data-p365="taskcheck" data-id="'+t.id+'" '+(t.done?'checked':'')+' aria-label="Mark '+esc(t.title)+' complete"><span class="'+(t.done?'done':'')+'">'+esc(t.title)+'</span></label><span class="p365-kind-tag '+(t.kind==='skill'?'skill':'task')+'">'+(t.kind==='skill'?'Skill session':'Task')+'</span></div><div class="p365-timeline-meta"><span>◷ '+esc(durationLabel(t.duration))+'</span><button class="p365-edit" data-p365="edittask" data-id="'+t.id+'" aria-label="Edit '+esc(t.title)+'">Edit</button></div></div></article>').join('')+'</div>';
}
function plannerView(mk){
 const all=monthTasks(mk),stats=monthStats(mk),dayTasks=st.tasks.filter(t=>t.date===selected).sort((a,b)=>(a.time||'99:99').localeCompare(b.time||'99:99'));
 let filtered=dayTasks;
 if(taskFilter==='open')filtered=dayTasks.filter(t=>!t.done);
 else if(taskFilter==='done')filtered=dayTasks.filter(t=>t.done);
 else if(taskFilter==='tasks')filtered=dayTasks.filter(t=>t.kind!=='skill');
 else if(taskFilter==='skills')filtered=dayTasks.filter(t=>t.kind==='skill');
 const taskCount=dayTasks.filter(t=>t.kind!=='skill').length,skillCount=dayTasks.filter(t=>t.kind==='skill').length;
 return '<section class="p365-layout"><div class="p365-card p365-main-card">'+
 '<div class="p365-card-head"><div><small class="p365-kicker">YOUR MONTHLY ROUTINE</small><h1>Tasks & Skills</h1><p>Plan tasks and skill sessions for the days you choose. Add a time estimate to make each day feel realistic.</p></div><button class="p365-primary" data-p365="addtask">＋ Add plan</button></div>'+
 '<div class="p365-plan-summary"><span><b>'+all.filter(t=>t.kind!=='skill').length+'</b> tasks planned</span><span><b>'+all.filter(t=>t.kind==='skill').length+'</b> skill sessions planned</span><span><b>'+stats.done+'/'+stats.total+'</b> total completed</span></div>'+
 '<div class="p365-calendar">'+calendarMarkup(mk)+'</div>'+
 '<div class="p365-selected-head"><div><small class="p365-kicker">YOUR SELECTED DAY</small><h2>'+new Date(selected+'T12:00:00').toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'})+'</h2><p class="p365-day-subtitle">Your day, planned at your pace.</p></div><button class="p365-primary" data-p365="addtask">＋ Add plan</button></div>'+
 '<div class="p365-filter">'+[['all','All ('+dayTasks.length+')'],['tasks','Tasks ('+taskCount+')'],['skills','Skills ('+skillCount+')'],['open','To do'],['done','Completed']].map(([v,l])=>'<button class="'+(taskFilter===v?'active':'')+'" data-p365="filter" data-filter="'+v+'">'+l+'</button>').join('')+'</div>'+
 taskRows(filtered)+'</div><aside class="p365-side">'+
 progressCard(mk,'task','Task progress','MONTHLY OVERVIEW')+
 progressCard(mk,'skill','Skill progress','LEARNING & PRACTICE')+
 '</aside></section>';
}
function yearCalendarView(){
 return '<section class="p365-card p365-year-calendar"><div class="p365-card-head"><div><small class="p365-kicker">TWELVE MONTHS, ONE YEAR</small><h1>Your 2027 calendar</h1><p>Tap any date to plan a task for that day.</p></div></div><div class="p365-year-grid">'+months.map((name,i)=>{
  const mk='2027-'+pad(i+1),s=monthStats(mk),first=new Date(2027,i,1).getDay(),count=new Date(2027,i+1,0).getDate();
  return '<article class="p365-mini-month"><div class="p365-mini-head"><h3>'+name+'</h3><small>'+s.done+'/'+s.total+' done</small></div><div class="p365-mini-grid">'+weekdays.map(d=>'<small>'+d[0]+'</small>').join('')+'<span></span>'.repeat(first)+Array.from({length:count},(_,j)=>{
   const d=mk+'-'+pad(j+1),n=st.tasks.filter(t=>t.date===d).length;
   return '<button class="'+(d===selected?'sel':'')+'" data-p365="day" data-date="'+d+'" aria-label="Select '+d+'">'+(j+1)+(n?'<i></i>':'')+'</button>';
  }).join('')+'</div></article>';
 }).join('')+'</div><p class="p365-calendar-legend"><i></i> A dot means you have at least one task scheduled.</p></section>';
}
function goalView(mk){
 const goal=st.monthGoals[mk]||'',done=!!st.monthGoalDone[mk],stats=monthStats(mk);
 return '<section class="p365-goal-page"><div class="p365-goal-paper"><div class="p365-goal-flower">✿</div><small class="p365-kicker">ONE FOCUS FOR '+months[+mk.slice(5)-1].toUpperCase()+' 2027</small><h1>My monthly goal</h1><p class="p365-goal-intro">A gentle reminder of what matters most this month.</p>'+
 (goal?'<blockquote>“'+esc(goal)+'”</blockquote>':'<div class="p365-goal-empty">Your goal page is waiting for its first little intention.</div>')+
 '<div class="p365-goal-status '+(done?'reached':'')+'"><span>'+(done?'✦':'♡')+'</span><div><b>'+(done?'Goal completed':'Still in progress')+'</b><small>'+(done?'You marked this monthly goal as complete.':'You can update your goal as your month unfolds.')+'</small></div></div>'+
 '<button class="p365-primary" data-p365="editgoal">'+(goal?'Edit this month’s goal':'Write my monthly goal')+'</button>'+
 '<div class="p365-goal-footer"><span>'+stats.done+' / '+stats.total+' tasks completed this month</span><span>Every little step counts.</span></div></div></section>';
}
function yearbookView(mk){
 const now=new Date(),current=now.getFullYear()>2027?'2028-01':now.getFullYear()<2027?'2027-01':dateNow().slice(0,7);
 const chapters=months.map((name,i)=>{
  const key='2027-'+pad(i+1),p=st.yearbookPages[key],available=key<current||!!p;
  return '<button class="p365-chapter '+(available?'open':'locked')+'" '+(!available?'disabled':'')+' data-p365="chapter" data-month="'+key+'"><span class="p365-chapter-mark">'+(available?'✿':'✧')+'</span><b>'+name+'</b><small>'+(available?'Open memory page':'Reveals after month-end')+'</small></button>';
 }).join('');
 const p=st.yearbookPages[mk],m=+mk.slice(5)-1;
 const page=p?'<article class="p365-page"><small>MY YEAR IN LITTLE STEPS · 2027</small><h2>'+months[m]+'</h2><p class="p365-script">'+esc(p.goal||'A month filled with little steps.')+'</p><div class="p365-page-stats"><div><b>'+p.done+'/'+p.total+'</b><small>Tasks completed</small></div><div><b>'+(p.goalDone?'✓':'—')+'</b><small>Monthly goal</small></div></div><h3>Little wins I made</h3>'+(p.wins.length?'<ul>'+p.wins.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'<p class="p365-page-note">This month was about showing up in your own way.</p>')+'<small class="p365-reveal-date">Page revealed '+esc(p.revealed)+'</small></article>':'<article class="p365-page waiting"><div class="p365-page-icon">📖</div><h2>'+months[m]+' is still being written…</h2><p>This page will gather your monthly goal and completed tasks after the month ends.</p><small>'+monthStats(mk).done+' tasks completed so far</small></article>';
 return '<section class="p365-book-wrap"><div class="p365-cover"><small>PROJECT 365 · 2027</small><div class="p365-cover-flower">✿</div><h1>My Year<br>in Little Steps</h1><p>A keepsake of goals, small wins & memories.</p><span>✧　✿　✧</span><small>VOLUME ONE</small></div><div class="p365-book"><small class="p365-kicker">YOUR YEARBOOK</small><h2>12 monthly chapters</h2><p>Choose a revealed chapter to open its page. New pages unlock after each month ends.</p><div class="p365-chapters">'+chapters+'</div>'+page+'</div></section>';
}
function dollhouseView(){
 const tasks=doneTasks().length,goals=completedGoals();
 const taskGifts=[{at:1,name:'A little flower basket',icon:'💐',room:'Living room'},{at:5,name:'The cosy reading nook',icon:'📚',room:'Library corner'},{at:15,name:'A tiny tea party',icon:'🫖',room:'Tea room'},{at:30,name:'Starry window lights',icon:'🌟',room:'Bedroom'},{at:60,name:'The secret garden',icon:'🌷',room:'Garden'}];
 const goalGifts=[{at:1,name:'First goal ribbon',icon:'🎀'},{at:3,name:'Golden picture frame',icon:'🖼️'},{at:6,name:'A little chandelier',icon:'✨'},{at:12,name:'Year-end crown',icon:'👑'}];
 const unlocked=(g,n)=>n>=g.at;
 const gift=(g,n,type)=>'<button class="p365-reward '+(unlocked(g,n)?'unlocked':'locked')+'" data-p365="gift" data-name="'+esc(g.name)+'" data-room="'+esc(g.room||'Monthly milestones')+'" data-unlocked="'+unlocked(g,n)+'"><span>'+(unlocked(g,n)?g.icon:'🔒')+'</span><b>'+g.name+'</b><small>'+g.at+' '+(type==='task'?'completed tasks':'completed goals')+'</small><strong>'+(unlocked(g,n)?'Unlocked':'Locked')+'</strong></button>';
 return '<section class="p365-doll-world"><div class="p365-world-intro"><small class="p365-kicker">A LITTLE WORLD THAT GROWS WITH YOU</small><h1>The Dollhouse</h1><p>Every completed task and monthly goal brings a new detail to your little home.</p><div class="p365-world-count"><span><b>'+tasks+'</b> tasks completed</span><i></i><span><b>'+goals+'</b> monthly goals reached</span></div></div>'+
 '<div class="p365-house"><div class="p365-roof"><span>✿ PROJECT 365 ✿</span></div><div class="p365-house-body">'+
 '<button class="p365-room" data-p365="room" data-name="The living room"><label>THE LIVING ROOM</label><div class="p365-room-art living"><span class="p365-window">✦</span><span class="p365-lamp">♧</span><span class="p365-sofa"></span><span class="p365-doll">👧🏻</span><span class="p365-rug"></span></div><small>A cosy place to celebrate little wins</small></button>'+
 '<button class="p365-room" data-p365="room" data-name="The gift room"><label>THE GIFT ROOM</label><div class="p365-room-art shelves"><span>🎁</span><span>🧸</span><span>🌸</span><span>🗝️</span></div><small>Your milestone surprises live here</small></button>'+
 '<button class="p365-room" data-p365="room" data-name="The dream bedroom"><label>THE DREAM BEDROOM</label><div class="p365-room-art bedroom"><span class="p365-moon">☾</span><span class="p365-bed">☁</span><span class="p365-stars">✧　✦　✧</span></div><small>A soft place to pause and recharge</small></button>'+
 '<button class="p365-room" data-p365="room" data-name="The little garden"><label>THE LITTLE GARDEN</label><div class="p365-room-art garden">🌼　🌿　🌷　🦋</div><small>Growing one small step at a time</small></button>'+
 '</div></div><div class="p365-reward-panel"><div><small class="p365-kicker">YOUR SURPRISES</small><h2>Task gifts</h2><p>Each milestone unlocks a little decoration for your home.</p></div><div class="p365-reward-grid">'+taskGifts.map(g=>gift(g,tasks,'task')).join('')+'</div><div><small class="p365-kicker">MONTHLY MILESTONES</small><h2>Goal gifts</h2><p>Every completed monthly goal adds something special.</p></div><div class="p365-reward-grid">'+goalGifts.map(g=>gift(g,goals,'goal')).join('')+'</div></div></section>';
}
function draw(){
 if(!st)return;document.body.classList.remove('welcomeMode');ready();revealPastMonths();save();
 const mk=monthKey(selected),m=+mk.slice(5)-1;
 document.querySelector('#top').innerHTML='<div class="p365-top"><b>PROJECT 365</b><button data-p365="prev" '+(m===0?'disabled':'')+' aria-label="Previous month">‹</button><strong>'+months[m]+' 2027</strong><button data-p365="next" '+(m===11?'disabled':'')+' aria-label="Next month">›</button><span id="p365Saved">Saved on this device</span></div>';
 const tabs=[['planner','Tasks'],['goal','Monthly Goal'],['calendar','2027 Calendar'],['dollhouse','Dollhouse & Gifts'],['book','My Yearbook']];
 document.querySelector('#book').innerHTML='<main class="p365"><nav class="p365-nav" aria-label="Planner sections">'+tabs.map(([v,l])=>'<button data-p365="tab" data-view="'+v+'" class="'+(view===v?'active':'')+'">'+l+'</button>').join('')+'</nav>'+
 (view==='planner'?plannerView(mk):view==='goal'?goalView(mk):view==='calendar'?yearCalendarView():view==='dollhouse'?dollhouseView():yearbookView(mk))+'</main>';
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-p365]');if(!b)return;
 e.preventDefault();e.stopImmediatePropagation();
 const a=b.dataset.p365;
 if(a==='close'){document.querySelector('#modal').close();return;}
 if(a==='tab'){view=b.dataset.view;draw();return;}
 if(a==='prev'||a==='next'){monthChange(a==='prev'?-1:1);return;}
 if(a==='day'){selected=b.dataset.date;st.day=selected;view='planner';taskFilter='all';saveState();draw();return;}
 if(a==='filter'){taskFilter=b.dataset.filter;draw();return;}
 if(a==='addtask'){taskForm();return;}
 if(a==='edittask'){taskForm(b.dataset.id);return;}
 if(a==='editgoal'){goalForm();return;}
 if(a==='chapter'){selected=b.dataset.month+'-01';st.day=selected;view='book';saveState();draw();return;}
 if(a==='deleteTask'){const t=st.tasks.find(x=>String(x.id)===b.dataset.id);if(t&&confirm('Delete this task?')){st.tasks=st.tasks.filter(x=>x!==t);saveState();document.querySelector('#modal').close();draw();toast('Task deleted');}return;}
 if(a==='gift'){toast(b.dataset.unlocked==='true'?b.dataset.name+' — unlocked! Find it in '+b.dataset.room+'.':b.dataset.name+' unlocks after '+b.querySelector('small').textContent+'.');return;}
 if(a==='room'){toast(b.dataset.name+' — a little corner of your Project 365 home.');return;}
},true);
document.addEventListener('change',e=>{
 const x=e.target;if(x.dataset.p365!=='taskcheck')return;
 e.stopImmediatePropagation();const t=st.tasks.find(v=>String(v.id)===x.dataset.id);
 if(t){t.done=x.checked;saveState();draw();toast(x.checked?'A little win added!':'Task marked as not complete.');}
},true);
window.render=draw;
window.project365Minimal={render:draw};
})();