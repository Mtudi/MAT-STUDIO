(()=>{'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const KEY='noir-os-v1';
const Core=window.NoirCore;
if(!Core)throw new Error('NOIR core module failed to load.');
let state=Core.loadState(localStorage,KEY);
const persist=()=>{const ok=Core.saveState(localStorage,KEY,state);if(!ok)alert('Storage is unavailable or full. Export a backup and free storage before continuing.');return ok;};
const syncFromStorage=()=>{state=Core.loadState(localStorage,KEY);renderTasks();renderStudy();renderFitness();$('#chess-note').value=state.chessNote||'';renderAnalytics();};
window.addEventListener('storage',e=>{if(e.key===KEY&&e.newValue!==null){syncFromStorage();const status=$('#backup-status');if(status)status.textContent='Data updated from another NOIR tab.';}});
let filter='all',timerSeconds=1500,timerHandle=null,timerDeadline=null;
const TIMER_KEY='noir-os-timer-v1';
try{const saved=JSON.parse(localStorage.getItem(TIMER_KEY)||'null');if(saved&&Number.isFinite(saved.deadline)){timerDeadline=saved.deadline;timerSeconds=Core.remainingSeconds(timerDeadline,Date.now());if(timerSeconds===0)timerDeadline=null;}}catch{timerDeadline=null;}
const dateKey=(d=new Date())=>{const x=new Date(d);return [x.getFullYear(),String(x.getMonth()+1).padStart(2,'0'),String(x.getDate()).padStart(2,'0')].join('-');};
const escapeHTML=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function renderTasks(){
 const open=state.tasks.filter(t=>!t.done);
 $('#task-count').textContent=open.length;$('#stat-tasks').textContent=open.length;
 const row=t=>`<li class="task-item ${t.done?'done':''}"><label><input type="checkbox" data-check="${t.id}" ${t.done?'checked':''}><span>${escapeHTML(t.text)}</span></label><span class="priority ${t.priority}">${t.priority==='high'?'HIGH':'NORMAL'}</span><button class="delete-task" data-delete="${t.id}" aria-label="Delete task">×</button></li>`;
 $('#dashboard-tasks').innerHTML=(open.slice(0,4).map(row).join('')||'<li class="empty">Nothing pending. Add a task when ready.</li>');
 const shown=state.tasks.filter(t=>filter==='all'||(filter==='open'?!t.done:t.done));
 $('#all-tasks').innerHTML=shown.map(row).join('')||'<li class="empty">No tasks in this view.</li>';
}
function addTask(text,priority='normal'){const clean=text.trim();if(!clean)return;state.tasks.unshift({id:Core.createTaskId(state.tasks),text:clean,priority:priority==='high'?'high':'normal',done:false,createdAt:dateKey()});persist();renderTasks();renderAnalytics();}
$('#quick-task').addEventListener('submit',e=>{e.preventDefault();addTask($('#quick-input').value);$('#quick-input').value='';});
$('#task-form').addEventListener('submit',e=>{e.preventDefault();addTask($('#task-input').value,$('#task-priority').value);$('#task-input').value='';});
document.addEventListener('change',e=>{const id=Number(e.target.dataset.check);if(id){const t=state.tasks.find(x=>x.id===id);if(t){t.done=e.target.checked;t.completedAt=t.done?dateKey():null;}persist();renderTasks();renderAnalytics();}});
document.addEventListener('click',e=>{const id=Number(e.target.dataset.delete);if(id){state.tasks=state.tasks.filter(t=>t.id!==id);persist();renderTasks();renderAnalytics();}});
$$('.filter').forEach(b=>b.addEventListener('click',()=>{filter=b.dataset.filter;$$('.filter').forEach(x=>x.classList.toggle('active',x===b));renderTasks();}));
const names=['Overview','Tasks','Learning','Fitness','Chess','Projects'];
function showView(name){const valid=['dashboard','tasks','learning','fitness','chess','projects'].includes(name)?name:'dashboard';$$('.view').forEach(v=>v.classList.toggle('active',v.id==='view-'+valid));$$('.nav-link').forEach(a=>a.classList.toggle('active',a.dataset.view===valid));$('#page-title').textContent=names[['dashboard','tasks','learning','fitness','chess','projects'].indexOf(valid)];}
$$('[data-view]').forEach(a=>a.addEventListener('click',()=>showView(a.dataset.view)));
$$('[data-go]').forEach(a=>a.addEventListener('click',()=>showView(a.dataset.go)));
function tickClock(){const d=new Date();$('#clock').textContent=d.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});$('#today-label').textContent=d.toLocaleDateString([],{weekday:'long',day:'numeric',month:'long'}).toUpperCase();}
tickClock();setInterval(tickClock,30000);
function drawTimer(){timerSeconds=timerDeadline?Core.remainingSeconds(timerDeadline,Date.now()):timerSeconds;const m=Math.floor(timerSeconds/60),s=timerSeconds%60;$('#timer').textContent=String(m).padStart(2,'0')+':'+String(s).padStart(2,'0');}
function stopTimer(){if(timerHandle){clearInterval(timerHandle);timerHandle=null;}timerDeadline=null;try{localStorage.removeItem(TIMER_KEY);}catch(_){}}
function finishTimer(){stopTimer();timerSeconds=0;drawTimer();$('#timer-start').textContent='START';$('#timer-status').textContent='SESSION COMPLETE — TAKE A BREAK';if('Notification'in window&&Notification.permission==='granted')new Notification('NOIR focus session complete');}
if(timerDeadline){$('#timer-start').textContent='RESUME';$('#timer-status').textContent='FOCUS IN PROGRESS';timerHandle=setInterval(()=>{drawTimer();if(timerSeconds<=0)finishTimer();},250);}
$('#timer-start').addEventListener('click',()=>{if(timerHandle){clearInterval(timerHandle);timerHandle=null;timerSeconds=Core.remainingSeconds(timerDeadline,Date.now());timerDeadline=null;try{localStorage.removeItem(TIMER_KEY);}catch(_){}drawTimer();$('#timer-start').textContent='RESUME';$('#timer-status').textContent='PAUSED';return;}if(timerSeconds<=0)timerSeconds=1500;timerDeadline=Date.now()+timerSeconds*1000;try{localStorage.setItem(TIMER_KEY,JSON.stringify({deadline:timerDeadline}));}catch(_){}$('#timer-start').textContent='PAUSE';$('#timer-status').textContent='FOCUS IN PROGRESS';timerHandle=setInterval(()=>{drawTimer();if(timerSeconds<=0)finishTimer();},250);});
$('#timer-reset').addEventListener('click',()=>{stopTimer();timerSeconds=1500;drawTimer();$('#timer-start').textContent='START';$('#timer-status').textContent='READY WHEN YOU ARE';});
function renderStudy(){const n=Number(state.study[dateKey()]||0);$('#study-total').textContent=n;$('#study-progress').style.width=Math.min(100,n/120*100)+'%';$('#study-caption').textContent=`${n} / 120 minutes today`;renderAnalytics();}
$('#study-add').addEventListener('click',()=>{const n=Number($('#study-minutes').value);if(!Number.isInteger(n)||n<1||n>600)return;state.study[dateKey()]=(state.study[dateKey()]||0)+n;persist();renderStudy();$('#study-minutes').value='';});
function renderFitness(){ $('#workout-list').innerHTML=state.workouts.slice(0,5).map(w=>`<li><b>${escapeHTML(w.label||w.date)}</b><div>${escapeHTML(w.note)}</div></li>`).join('')||'<li class="muted">No sessions logged yet.</li>';$('#weight-list').innerHTML=state.weights.slice(0,6).map(w=>`<li><b>${escapeHTML(w.date)}</b><div>${escapeHTML(w.value)} kg</div></li>`).join('')||'<li class="muted">No weight entries yet.</li>';}
$('#workout-add').addEventListener('click',()=>{const note=$('#workout-note').value.trim();if(!note)return;state.workouts.unshift({date:dateKey(),label:new Date().toLocaleDateString(),note});persist();$('#workout-note').value='';renderFitness();renderAnalytics();});
$('#weight-add').addEventListener('click',()=>{const value=Number($('#weight-input').value);if(!Number.isFinite(value)||value<30||value>250)return;state.weights.unshift({date:dateKey(),label:new Date().toLocaleDateString(),value});persist();$('#weight-input').value='';renderFitness();renderAnalytics();});
$('#chess-note').value=state.chessNote||'';$('#chess-save').addEventListener('click',()=>{state.chessNote=$('#chess-note').value;persist();$('#chess-saved').textContent='Saved on this device.';});
$('#reset-data').addEventListener('click',()=>{if(!confirm('Reset all NOIR tasks and logs on this device?'))return;state={...defaults,tasks:[],study:{},workouts:[],weights:[],chessNote:''};persist();renderTasks();renderStudy();renderFitness();$('#chess-note').value='';$('#chess-saved').textContent='';});

function renderAnalytics(){
 const days=Array.from({length:7},(_,i)=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-(6-i));return {key:dateKey(d),label:d.toLocaleDateString([],{weekday:'short'})};});
 const keys=new Set(days.map(d=>d.key));
 const completed=state.tasks.filter(t=>t.done&&t.completedAt&&keys.has(t.completedAt)).length;
 const minutes=days.reduce((sum,d)=>sum+Number(state.study[d.key]||0),0);
 const sessions=state.workouts.filter(w=>keys.has(w.date)).length;
 $('#week-tasks').textContent=completed;$('#week-study').textContent=minutes>=60?Math.floor(minutes/60)+'h '+(minutes%60)+'m':minutes+'m';$('#week-workouts').textContent=sessions;
 const max=Math.max(60,...days.map(d=>Number(state.study[d.key]||0)));
 $('#week-bars').innerHTML=days.map(d=>{const n=Number(state.study[d.key]||0);return '<div class="week-day"><div class="bar-track"><i style="height:'+Math.max(3,n/max*100)+'%"></i></div><b>'+n+'</b><small>'+d.label+'</small></div>';}).join('');
}
function validBackup(x){return Core.isValidBackup(x);}
$('#backup-export').addEventListener('click',()=>{const payload={format:'NOIR_BACKUP',version:1,exportedAt:new Date().toISOString(),data:state};const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='noir-backup-'+dateKey()+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);$('#backup-status').textContent='Backup exported. Keep the JSON file somewhere safe.';});
$('#backup-import').addEventListener('click',()=>$('#backup-file').click());
$('#backup-file').addEventListener('change',async e=>{const file=e.target.files[0];if(!file)return;try{if(file.size>2*1024*1024)throw Error('Backup file is larger than 2 MB.');const parsed=JSON.parse(await file.text());if(!validBackup(parsed))throw Error('This is not a supported NOIR backup.');if(!confirm('Restore this backup? Current NOIR data on this device will be replaced. Export a backup first if you need it.'))return;state={...defaults,tasks:parsed.data.tasks.map(t=>({id:t.id,text:t.text,priority:t.priority,done:t.done,createdAt:t.createdAt||null,completedAt:t.completedAt||null})),study:{...parsed.data.study},workouts:parsed.data.workouts.map(w=>({date:w.date,label:String(w.label||w.date).slice(0,80),note:w.note})),weights:parsed.data.weights.map(w=>({date:w.date,label:String(w.label||w.date).slice(0,80),value:w.value})),chessNote:typeof parsed.data.chessNote==='string'?parsed.data.chessNote:''};persist();$('#chess-note').value=state.chessNote||'';renderTasks();renderStudy();renderFitness();renderAnalytics();$('#backup-status').textContent='Backup restored successfully.';}catch(err){alert(err.message||'Could not read this backup file.');}finally{e.target.value='';}});
renderTasks();renderStudy();renderFitness();renderAnalytics();drawTimer();
if(location.hash){showView(location.hash.slice(1));}
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(()=>{}));
})();