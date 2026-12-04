(()=>{'use strict';
const $=s=>document.querySelector(s);
const menu=$('.menu-btn'),nav=$('#nav');
if(menu&&nav){
 const closeMenu=()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false')};
 menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open)});
 nav.addEventListener('click',e=>{if(e.target.closest('a'))closeMenu()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){closeMenu();menu.focus()}});
 const links=[...nav.querySelectorAll('a[href^="#"]')];
 const sections=links.map(link=>document.querySelector(link.getAttribute('href'))).filter(Boolean);
 if('IntersectionObserver' in window&&sections.length){
  const observer=new IntersectionObserver(entries=>{
   const current=entries.filter(entry=>entry.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio)[0];
   if(!current)return;
   links.forEach(link=>{
    if(link.getAttribute('href')==='#'+current.target.id)link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
   });
  },{rootMargin:'-18% 0px -58% 0px',threshold:[0,.15,.35,.6]});
  sections.forEach(section=>observer.observe(section));
 }
}
const year=$('#year');if(year)year.textContent=new Date().getFullYear();
const toggle=$('#music-toggle'),player=$('#music-player'),audio=$('#audio'),play=$('#play'),progress=$('#progress'),lyrics=$('#lyrics');
const fmt=n=>Number.isFinite(n)?Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0'):'0:00';
if(toggle&&player&&audio&&play&&progress&&lyrics){
 const captions=[{time:0,text:'بداية المقطوعة ✨'},{time:23.5,text:'المقطع الأول'},{time:42.6,text:'تصاعد اللحن'},{time:56.5,text:'استمرار المقطوعة 🎼'}];
 let captionIndex=-1;
 const setPlaying=on=>{play.textContent=on?'Ⅱ':'▶';play.setAttribute('aria-label',on?'Pause':'Play');player.classList.toggle('is-playing',on)};
 const sync=()=>{if(!Number.isFinite(audio.duration))return;progress.value=String(audio.currentTime/audio.duration*100);$('#current').textContent=fmt(audio.currentTime);$('#duration').textContent=fmt(audio.duration);let next=-1;for(let i=0;i<captions.length;i++)if(audio.currentTime>=captions[i].time)next=i;if(next!==captionIndex&&next>=0){captionIndex=next;lyrics.textContent=captions[next].text}};
 toggle.addEventListener('click',()=>{const show=player.hidden;player.hidden=!show;toggle.setAttribute('aria-expanded',String(show));toggle.querySelector('.music-plus').textContent=show?'−':'＋'});
 const visualizer=$('#visualizer'),exitFullscreen=$('#fullscreen-exit'),hint=$('#fullscreen-hint');
 let lastWaveTap=0,fullscreenActive=false,hintTimer=null;
 const setFullscreenClass=on=>{fullscreenActive=on;player.classList.toggle('is-fullscreen',on);if(exitFullscreen)exitFullscreen.hidden=!on;};
 const enterFullscreen=async()=>{setFullscreenClass(true);try{if(player.requestFullscreen&&!document.fullscreenElement)await player.requestFullscreen()}catch(error){/* CSS full-screen fallback remains active on mobile browsers. */}};
 const leaveFullscreen=async()=>{if(document.fullscreenElement&&document.exitFullscreen){try{await document.exitFullscreen()}catch(error){}}setFullscreenClass(false);};
 const toggleFullscreen=()=>fullscreenActive?leaveFullscreen():enterFullscreen();
 if(visualizer){
  visualizer.addEventListener('pointerup',event=>{const now=Date.now();if(now-lastWaveTap<360){event.preventDefault();toggleFullscreen();lastWaveTap=0}else lastWaveTap=now;});
  visualizer.addEventListener('dblclick',event=>{event.preventDefault();toggleFullscreen();});
 }
 if(exitFullscreen)exitFullscreen.addEventListener('click',leaveFullscreen);
 document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&fullscreenActive)setFullscreenClass(false);});
 document.addEventListener('keydown',event=>{if(event.key==='Escape'&&fullscreenActive){setFullscreenClass(false);}});
 if(hint){
  toggle.addEventListener('click',()=>{
   if(player.hidden)return;
   let seen=false;try{seen=localStorage.getItem('matudi-fullscreen-hint-seen')==='1'}catch(error){}
   if(!seen){hint.hidden=false;try{localStorage.setItem('matudi-fullscreen-hint-seen','1')}catch(error){}clearTimeout(hintTimer);hintTimer=setTimeout(()=>{hint.hidden=true},6500)}
  });
 }

 play.addEventListener('click',async()=>{try{if(audio.paused)await audio.play();else audio.pause()}catch(error){lyrics.textContent='تعذّر تحميل الصوت — تحقق من الاتصال وحاول مجدداً.';setPlaying(false)}});
 audio.addEventListener('play',()=>setPlaying(true));audio.addEventListener('pause',()=>setPlaying(false));audio.addEventListener('timeupdate',sync);audio.addEventListener('loadedmetadata',sync);audio.addEventListener('ended',()=>{setPlaying(false);captionIndex=-1});
 audio.addEventListener('error',()=>{lyrics.textContent='المقطع غير متاح حالياً — حاول لاحقاً.';setPlaying(false)});
 progress.addEventListener('input',()=>{if(Number.isFinite(audio.duration)){audio.currentTime=audio.duration*Number(progress.value)/100;sync()}});
}
})();