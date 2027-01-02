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
 st.calendarNotes=st.calendarNotes||{};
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
 const mk=monthKey(t?.date||selected),monthIndex=+mk.slice(5,7)-1;
 const series=t?.seriesId?st.tasks.filter(x=>x.seriesId===t.seriesId):t?[t]:[];
 const chosen=new Set(series.length?series.map(x=>new Date(x.date+'T12:00:00').getDay()):[new Date(selected+'T12:00:00').getDay()]);
 const dayNames=[['Mon',1],['Tue',2],['Wed',3],['Thu',4],['Fri',5],['Sat',6],['Sun',0]];
 const dayOptions=dayNames.map(([d,i])=>'<label class="p365-weekday-option"><input type="checkbox" name="days" value="'+i+'" '+(chosen.has(i)?'checked':'')+'><span>'+d+'</span></label>').join('');
 modal(t?'Edit monthly plan':'Add to monthly plan',
 '<label>What are you planning?<input name="title" required maxlength="100" value="'+esc(t?.title||'')+'" placeholder="e.g. Practise Python or finish assignment"></label>'+
 '<label>Plan type<select name="kind" id="p365PlanKind"><option value="task" '+(t?.kind!=='skill'?'selected':'')+'>Task</option><option value="skill" '+(t?.kind==='skill'?'selected':'')+'>Skill practice</option></select></label>'+
 '<div class="p365-day-picker"><span class="p365-form-label">Repeat on these weekdays in '+months[monthIndex]+'</span><p>Choose the days of the week. This plan will appear on every matching day this month.</p><div class="p365-weekday-grid">'+dayOptions+'</div></div>'+
 '<div id="p365SkillTiming" class="p365-skill-timing" '+(t?.kind==='skill'?'':'hidden')+'><div class="p365-form-row"><label>Start time<input name="time" type="time" value="'+esc(t?.time||'')+'"></label>'+
 '<label>Time needed<select name="duration">'+[['15m','15 minutes'],['30m','30 minutes'],['45m','45 minutes'],['1h','1 hour'],['1.5h','1.5 hours'],['2h','2 hours'],['3h','3 hours'],['4h','4 hours']].map(([v,l])=>'<option value="'+v+'" '+((t?.duration||'1h')===v?'selected':'')+'>'+l+'</option>').join('')+'</select></label></div></div>'+
 (t?'<button type="button" class="p365-delete" data-p365="deleteTask" data-id="'+t.id+'">Delete this plan</button>':''),
 t?'Save changes':'Add monthly plan');
 const form=document.querySelector('#p365Form'),kind=form.querySelector('[name="kind"]'),timing=form.querySelector('#p365SkillTiming');
 const toggleTiming=()=>{timing.hidden=kind.value!=='skill';};
 kind.addEventListener('change',toggleTiming);
 form.onsubmit=e=>{
  e.preventDefault();e.stopPropagation();
  const data=new FormData(e.target),title=(data.get('title')||'').trim(),days=data.getAll('days').map(Number),kindValue=data.get('kind')||'task';
  if(!title){toast('Give your plan a name first.');return;}
  if(!days.length){toast('Choose at least one weekday.');return;}
  const start=new Date(2027,+mk.slice(5)-1,1),end=new Date(2027,+mk.slice(5),0),dates=[];
  for(let d=new Date(start);d<=end;d.setDate(d.getDate()+1))if(days.includes(d.getDay()))dates.push(dateString(new Date(d)));
  const oldSeries=t?.seriesId?st.tasks.filter(x=>x.seriesId===t.seriesId):t?[t]:[];
  const completed=new Map(oldSeries.map(x=>[x.date,!!x.done]));
  const seriesId=t?.seriesId||('s'+Date.now());
  if(t)st.tasks=st.tasks.filter(x=>!oldSeries.includes(x));
  dates.forEach((date,i)=>st.tasks.push({id:Date.now()+i,title,date,seriesId,kind:kindValue,time:kindValue==='skill'?(data.get('time')||''):'',duration:kindValue==='skill'?(data.get('duration')||'1h'):'',done:completed.get(date)||false}));
  selected=dates[0]||selected;st.day=selected;saveState();document.querySelector('#modal').close();draw();toast(t?'Monthly plan updated':dates.length+' weekday sessions added');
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
function weekdaySummary(t){
 const group=t.seriesId?st.tasks.filter(x=>x.seriesId===t.seriesId):[t],names=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],order=[1,2,3,4,5,6,0];
 return [...new Set(group.map(x=>new Date(x.date+'T12:00:00').getDay()))].sort((a,b)=>order.indexOf(a)-order.indexOf(b)).map(x=>names[x]).join(' · ');
}
function taskRows(list){
 if(!list.length)return '<div class="p365-empty"><span>✿</span><b>No plans for this day yet</b><p>Choose the weekdays you want your tasks and skill sessions to appear.</p><button class="p365-soft" data-p365="addtask">＋ Add monthly plan</button></div>';
 return '<div class="p365-timeline">'+list.map(t=>'<article class="p365-timeline-item '+(t.kind==='skill'?'is-skill':'is-task')+'"><div class="p365-timeline-time"><b>'+(t.kind==='skill'?(t.time?esc(timeRange(t)):'Flexible'):'Weekdays')+'</b><small>'+(t.kind==='skill'?esc(durationLabel(t.duration)):'Repeats monthly')+'</small></div><div class="p365-timeline-content"><div class="p365-timeline-title"><label class="p365-task-label"><input type="checkbox" data-p365="taskcheck" data-id="'+t.id+'" '+(t.done?'checked':'')+' aria-label="Mark '+esc(t.title)+' complete"><span class="'+(t.done?'done':'')+'">'+esc(t.title)+'</span></label><span class="p365-kind-tag '+(t.kind==='skill'?'skill':'task')+'">'+(t.kind==='skill'?'Skill':'Task')+'</span></div><div class="p365-timeline-meta"><span>'+(t.kind==='skill'?'◷ '+esc(durationLabel(t.duration)):'◷ '+esc(weekdaySummary(t)))+'</span><button class="p365-edit" data-p365="edittask" data-id="'+t.id+'" aria-label="Edit '+esc(t.title)+'">Edit</button></div></div></article>').join('')+'</div>';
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
function calendarNoteForm(date){
 const saved=st.calendarNotes[date]||{},label=new Date(date+'T12:00:00').toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'});
 const emojis=['🌸','🌷','✨','⭐','🎀','💗','☁️','🌈','🦋','🍓','🌻','📚','☕','🎨','🎧','🎉','🎂','✈️','🏡','💡','📝','❤️','🌙','☀️','🍀','🧸','🐱','🌿'];
 modal(label,
 '<p class="p365-modal-note">Give this date a tiny symbol and write your own note. Calendar entries stay separate from tasks and skills.</p>'+
 '<label>Choose one emoji<select name="emoji">'+[''].concat(emojis).map(x=>'<option value="'+x+'" '+((saved.emoji||'')===x?'selected':'')+'>'+(x||'No emoji')+'</option>').join('')+'</select></label>'+
 '<label>Your note<textarea name="note" rows="4" maxlength="500" placeholder="A memory, event, idea or something to remember…">'+esc(saved.note||'')+'</textarea></label>'+
 (saved.note||saved.emoji?'<button type="button" class="p365-delete" data-p365="clearCalendarNote" data-date="'+date+'">Clear this date</button>':''),
 'Save calendar note');
 document.querySelector('#p365Form').onsubmit=e=>{
  e.preventDefault();e.stopPropagation();const data=new FormData(e.target),emoji=data.get('emoji')||'',note=(data.get('note')||'').trim();
  if(!emoji&&!note)delete st.calendarNotes[date];else st.calendarNotes[date]={emoji,note};
  saveState();document.querySelector('#modal').close();draw();toast('Calendar note saved');
 };
}
function yearCalendarView(){
 return '<section class="p365-calendar-world"><header class="p365-calendar-intro"><small class="p365-kicker">YOUR YEAR, YOUR LITTLE MOMENTS</small><h1>The memory calendar</h1><p>Tap any date to add an emoji and a note. No task schedules appear here.</p><div class="p365-calendar-key"><span>🌸 A day with a note</span><span>✎ Your words stay inside the date</span></div></header><div class="p365-year-grid">'+months.map((name,i)=>{
  const mk='2027-'+pad(i+1),first=new Date(2027,i,1).getDay(),count=new Date(2027,i+1,0).getDate();
  return '<article class="p365-mini-month p365-memory-month"><div class="p365-mini-head"><h3>'+name+'</h3><small>'+Object.keys(st.calendarNotes).filter(d=>d.startsWith(mk)).length+' memories</small></div><div class="p365-mini-grid">'+weekdays.map(d=>'<small>'+d[0]+'</small>').join('')+'<span></span>'.repeat(first)+Array.from({length:count},(_,j)=>{
   const d=mk+'-'+pad(j+1),note=st.calendarNotes[d]||{};
   return '<button class="'+(d===selected?'sel':'')+' '+(note.emoji||note.note?'has-memory':'')+'" data-p365="calendarDate" data-date="'+d+'" aria-label="'+d+(note.note?', '+esc(note.note):'')+'"><span>'+ (j+1)+'</span>'+(note.emoji?'<i>'+esc(note.emoji)+'</i>':'')+'</button>';
  }).join('')+'</div></article>';
 }).join('')+'</div><p class="p365-calendar-legend">Select a date to add or edit its emoji and writing.</p></section>';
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
 const m=+mk.slice(5)-1,p=st.yearbookPages[mk],available=mk<=current||!!p;
 const page=p?'<article class="p365-open-page page-turn-in"><small class="p365-page-overline">MY YEAR IN LITTLE STEPS · 2027</small><h2>'+months[m]+'</h2><p class="p365-script">'+esc(p.goal||'A month filled with little steps.')+'</p><div class="p365-page-stats"><div><b>'+p.done+'/'+p.total+'</b><small>Tasks completed</small></div><div><b>'+(p.goalDone?'✓':'—')+'</b><small>Monthly goal</small></div></div><h3>Little wins I made</h3>'+(p.wins.length?'<ul>'+p.wins.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'<p class="p365-page-note">This month was about showing up in your own way.</p>')+'<small class="p365-reveal-date">Page revealed '+esc(p.revealed)+'</small></article>':'<article class="p365-open-page page-turn-in waiting"><div class="p365-page-icon">📖</div><small class="p365-page-overline">CHAPTER '+pad(m+1)+' · 2027</small><h2>'+months[m]+' is still being written…</h2><p>This page will gather your monthly goal and completed tasks after the month ends.</p><small>'+monthStats(mk).done+' tasks completed so far</small></article>';
 const chapters=months.map((name,i)=>{
  const key='2027-'+pad(i+1),isAvailable=key<=current||!!st.yearbookPages[key];
  return '<button class="p365-book-tab '+(key===mk?'active':'')+' '+(isAvailable?'open':'locked')+'" '+(!isAvailable?'disabled':'')+' data-p365="chapter" data-month="'+key+'"><span>'+(isAvailable?'✿':'✧')+'</span>'+name+'</button>';
 }).join('');
 return '<section class="p365-yearbook-scene"><header class="p365-yearbook-heading"><small class="p365-kicker">A KEEPSAKE OF YOUR 2027</small><h1>My Year in Little Steps</h1><p>Twelve little chapters, gathered into one book. Turn a page to revisit each month.</p></header><div class="p365-book-stage"><div class="p365-book-object"><div class="p365-book-spine"></div><div class="p365-book-left"><div class="p365-book-left-art">✿</div><small>PROJECT 365 · 2027</small><h2>My Year<br>in Little Steps</h2><p>A collection of goals, tiny wins & memories.</p><span>✧　❀　✧</span><small class="p365-volume">VOLUME ONE</small></div><div class="p365-book-right">'+page+'</div></div></div><div class="p365-book-controls"><button data-p365="bookprev" '+(m===0?'disabled':'')+'>← Previous page</button><span>'+months[m]+' · '+(m+1)+' / 12</span><button data-p365="booknext" '+(m===11||'2027-'+pad(m+2)>current?'disabled':'')+'>Next page →</button></div><div class="p365-book-index"><small class="p365-kicker">CHAPTER INDEX</small><div class="p365-book-tabs">'+chapters+'</div></div></section>';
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
 const tabs=[['planner','Tasks'],['goal','Monthly Goal'],['calendar','Memory Calendar'],['dollhouse','Dollhouse & Gifts'],['book','My Yearbook']];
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
 if(a==='calendarDate'){calendarNoteForm(b.dataset.date);return;}
 if(a==='clearCalendarNote'){delete st.calendarNotes[b.dataset.date];saveState();document.querySelector('#modal').close();draw();toast('Calendar date cleared');return;}
 if(a==='bookprev'||a==='booknext'){const next=Math.max(0,Math.min(11,+selected.slice(5)-1+(a==='booknext'?1:-1)));const key='2027-'+pad(next+1),current=new Date().getFullYear()>2027?'2028-01':new Date().getFullYear()<2027?'2027-01':dateNow().slice(0,7);if(key<=current||st.yearbookPages[key]){selected=key+'-01';st.day=selected;saveState();draw();}return;}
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