(()=>{'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const KEY='noir-os-v1';
const defaults={tasks:[{id:1,text:'Plan today’s priorities',priority:'high',done:false},{id:2,text:'Complete an English study session',priority:'normal',done:false}],study:{},workouts:[],weights:[],chessNote:''};
let state;
try{state={...defaults,...JSON.parse(localStorage.getItem(KEY)||'{}')};}catch{state={...defaults};}
const persist=()=>{try{localStorage.setItem(KEY,JSON.stringify(state));}catch{alert('Storage is unavailable or full. Your latest change may not persist.');}};
let filter='all',timerSeconds=1500,timerHandle=null;
const dateKey=()=>new Date().toLocaleDateString('en-CA');
const escapeHTML=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function renderTasks(){
 const open=state.tasks.filter(t=>!t.done);
 $('#task-count').textContent=open.length;$('#stat-tasks').textContent=open.length;
 const row=t=>`<li class="task-item ${t.done?'done':''}"><label><input type="checkbox" data-check="${t.id}" ${t.done?'checked':''}><span>${escapeHTML(t.text)}</span></label><span class="priority ${t.priority}">${t.priority==='high'?'HIGH':'NORMAL'}</span><button class="delete-task" data-delete="${t.id}" aria-label="Delete task">×</button></li>`;
 $('#dashboard-tasks').innerHTML=(open.slice(0,4).map(row).join('')||'<li class="empty">Nothing pending. Add a task when ready.</li>');
 const shown=state.tasks.filter(t=>filter==='all'||(filter==='open'?!t.done:t.done));
 $('#all-tasks').innerHTML=shown.map(row).join('')||'<li class="empty">No tasks in this view.</li>';
}
function addTask(text,priority='normal'){state.tasks.unshift({id:Date.now(),text:text.trim(),priority,done:false});persist();renderTasks();}
$('#quick-task').addEventListener('submit',e=>{e.preventDefault();addTask($('#quick-input').value);$('#quick-input').value='';});
$('#task-form').addEventListener('submit',e=>{e.preventDefault();addTask($('#task-input').value,$('#task-priority').value);$('#task-input').value='';});
document.addEventListener('change',e=>{const id=Number(e.target.dataset.check);if(id){const t=state.tasks.find(x=>x.id===id);if(t)t.done=e.target.checked;persist();renderTasks();}});
document.addEventListener('click',e=>{const id=Number(e.target.dataset.delete);if(id){state.tasks=state.tasks.filter(t=>t.id!==id);persist();renderTasks();}});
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
function renderStudy(){const n=Number(state.study[dateKey()]||0);$('#study-total').textContent=n;$('#study-progress').style.width=Math.min(100,n/120*100)+'%';$('#study-caption').textContent=`${n} / 120 minutes today`;}
$('#study-add').addEventListener('click',()=>{const n=Number($('#study-minutes').value);if(!Number.isInteger(n)||n<1||n>600)return;state.study[dateKey()]=(state.study[dateKey()]||0)+n;persist();renderStudy();$('#study-minutes').value='';});
function renderFitness(){ $('#workout-list').innerHTML=state.workouts.slice(0,5).map(w=>`<li><b>${escapeHTML(w.date)}</b><div>${escapeHTML(w.note)}</div></li>`).join('')||'<li class="muted">No sessions logged yet.</li>';$('#weight-list').innerHTML=state.weights.slice(0,6).map(w=>`<li><b>${escapeHTML(w.date)}</b><div>${escapeHTML(w.value)} kg</div></li>`).join('')||'<li class="muted">No weight entries yet.</li>';}
$('#workout-add').addEventListener('click',()=>{const note=$('#workout-note').value.trim();if(!note)return;state.workouts.unshift({date:new Date().toLocaleDateString(),note});persist();$('#workout-note').value='';renderFitness();});
$('#weight-add').addEventListener('click',()=>{const value=Number($('#weight-input').value);if(!Number.isFinite(value)||value<30||value>250)return;state.weights.unshift({date:new Date().toLocaleDateString(),value});persist();$('#weight-input').value='';renderFitness();});
$('#chess-note').value=state.chessNote||'';$('#chess-save').addEventListener('click',()=>{state.chessNote=$('#chess-note').value;persist();$('#chess-saved').textContent='Saved on this device.';});
$('#reset-data').addEventListener('click',()=>{if(!confirm('Reset all NOIR tasks and logs on this device?'))return;state={...defaults,tasks:[],study:{},workouts:[],weights:[],chessNote:''};persist();renderTasks();renderStudy();renderFitness();$('#chess-note').value='';$('#chess-saved').textContent='';});
renderTasks();renderStudy();renderFitness();drawTimer();
if(location.hash){showView(location.hash.slice(1));}
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(()=>{}));
})();