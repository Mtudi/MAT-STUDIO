(()=>{'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const KEY='noir-os-v1';
const defaults={tasks:[{id:1,text:'Plan today’s priorities',priority:'high',done:false},{id:2,text:'Complete an English study session',priority:'normal',done:false}],study:{},workouts:[],weights:[],chessNote:''};
let state;
try{state={...defaults,...JSON.parse(localStorage.getItem(KEY)||'{}')};}catch{state={...defaults};}
const persist=()=>{try{localStorage.setItem(KEY,JSON.stringify(state));}catch{alert('Storage is unavailable or full. Your latest change may not persist.');}};
let filter='all',timerSeconds=1500,timerHandle=null;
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
function addTask(text,priority='normal'){state.tasks.unshift({id:Date.now(),text:text.trim(),priority,done:false,createdAt:dateKey()});persist();renderTasks();renderAnalytics();}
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
function drawTimer(){const m=Math.floor(timerSeconds/60),s=timerSeconds%60;$('#timer').textContent=`${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;}
$('#timer-start').addEventListener('click',()=>{if(timerHandle){clearInterval(timerHandle);timerHandle=null;$('#timer-start').textContent='RESUME';$('#timer-status').textContent='PAUSED';return;}$('#timer-start').textContent='PAUSE';$('#timer-status').textContent='FOCUS IN PROGRESS';timerHandle=setInterval(()=>{timerSeconds--;drawTimer();if(timerSeconds<=0){clearInterval(timerHandle);timerHandle=null;$('#timer-start').textContent='START';$('#timer-status').textContent='SESSION COMPLETE — TAKE A BREAK';if('Notification'in window&&Notification.permission==='granted')new Notification('NOIR focus session complete');}},1000);});
$('#timer-reset').addEventListener('click',()=>{clearInterval(timerHandle);timerHandle=null;timerSeconds=1500;drawTimer();$('#timer-start').textContent='START';$('#timer-status').textContent='READY WHEN YOU ARE';});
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
function validBackup(x){
 if(!x||x.format!=='NOIR_BACKUP'||x.version!==1||!x.data||typeof x.data!=='object')return false;
 const d=x.data,day=v=>typeof v==='string'&&/^\\d{4}-\\d{2}-\\d{2}$/.test(v)&&!Number.isNaN(Date.parse(v+'T12:00:00'));
 if(!Array.isArray(d.tasks)||d.tasks.length>1000||!d.study||typeof d.study!=='object'||Array.isArray(d.study)||!Array.isArray(d.workouts)||d.workouts.length>1000||!Array.isArray(d.weights)||d.weights.length>2000)return false;
 if(!d.tasks.every(t=>t&&Number.isSafeInteger(t.id)&&typeof t.text==='string'&&t.text.length<=100&&typeof t.done==='boolean'&&['normal','high'].includes(t.priority)&&(t.createdAt==null||day(t.createdAt))&&(t.completedAt==null||day(t.completedAt))))return false;
 if(!Object.entries(d.study).every(([k,v])=>day(k)&&Number.isInteger(v)&&v>=0&&v<=60000))return false;
 if(!d.workouts.every(w=>w&&day(w.date)&&typeof w.note==='string'&&w.note.length<=500))return false;
 if(!d.weights.every(w=>w&&day(w.date)&&Number.isFinite(w.value)&&w.value>=30&&w.value<=250))return false;
 return d.chessNote==null||typeof d.chessNote==='string'&&d.chessNote.length<=5000;
}
$('#backup-export').addEventListener('click',()=>{const payload={format:'NOIR_BACKUP',version:1,exportedAt:new Date().toISOString(),data:state};const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='noir-backup-'+dateKey()+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);$('#backup-status').textContent='Backup exported. Keep the JSON file somewhere safe.';});
$('#backup-import').addEventListener('click',()=>$('#backup-file').click());
$('#backup-file').addEventListener('change',async e=>{const file=e.target.files[0];if(!file)return;try{if(file.size>2*1024*1024)throw Error('Backup file is larger than 2 MB.');const parsed=JSON.parse(await file.text());if(!validBackup(parsed))throw Error('This is not a supported NOIR backup.');if(!confirm('Restore this backup? Current NOIR data on this device will be replaced. Export a backup first if you need it.'))return;state={...defaults,tasks:parsed.data.tasks.map(t=>({id:t.id,text:t.text,priority:t.priority,done:t.done,createdAt:t.createdAt||null,completedAt:t.completedAt||null})),study:{...parsed.data.study},workouts:parsed.data.workouts.map(w=>({date:w.date,label:String(w.label||w.date).slice(0,80),note:w.note})),weights:parsed.data.weights.map(w=>({date:w.date,label:String(w.label||w.date).slice(0,80),value:w.value})),chessNote:typeof parsed.data.chessNote==='string'?parsed.data.chessNote:''};persist();$('#chess-note').value=state.chessNote||'';renderTasks();renderStudy();renderFitness();renderAnalytics();$('#backup-status').textContent='Backup restored successfully.';}catch(err){alert(err.message||'Could not read this backup file.');}finally{e.target.value='';}});
renderTasks();renderStudy();renderFitness();renderAnalytics();drawTimer();
if(location.hash){showView(location.hash.slice(1));}
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(()=>{}));
})();