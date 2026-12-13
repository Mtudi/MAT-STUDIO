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
 play.addEventListener('click',async()=>{try{if(audio.paused)await audio.play();else audio.pause()}catch(error){lyrics.textContent='تعذّر تحميل الصوت — تحقق من الاتصال وحاول مجدداً.';setPlaying(false)}});
 audio.addEventListener('play',()=>setPlaying(true));audio.addEventListener('pause',()=>setPlaying(false));audio.addEventListener('timeupdate',sync);audio.addEventListener('loadedmetadata',sync);audio.addEventListener('ended',()=>{setPlaying(false);captionIndex=-1});
 audio.addEventListener('error',()=>{lyrics.textContent='المقطع غير متاح حالياً — حاول لاحقاً.';setPlaying(false)});
 progress.addEventListener('input',()=>{if(Number.isFinite(audio.duration)){audio.currentTime=audio.duration*Number(progress.value)/100;sync()}});
}
})();

// PWA install flow and scoped offline shell
let deferredInstallPrompt = null;
const installButton = document.getElementById('install-app');
if (installButton) {
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    deferredInstallPrompt = event;
    installButton.hidden = false;
  });
  installButton.addEventListener('click', async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    installButton.hidden = true;
  });
  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    installButton.hidden = true;
  });
}

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
  });
}


// Copy the Discord username without inventing a profile URL.
(()=>{
  document.querySelectorAll("[data-copy-username]").forEach(button=>{
    const username=button.dataset.copyUsername;
    const original=button.innerHTML;
    button.addEventListener("click",async()=>{
      try{
        if(navigator.clipboard&&window.isSecureContext){
          await navigator.clipboard.writeText(username);
        }else{
          const field=document.createElement("textarea");
          field.value=username;field.setAttribute("readonly","");
          field.style.position="fixed";field.style.opacity="0";
          document.body.appendChild(field);field.select();
          const copied=document.execCommand("copy");field.remove();
          if(!copied)throw new Error("Clipboard unavailable");
        }
        button.textContent="DISCORD COPIED ✓";
        button.setAttribute("aria-label","Discord username copied: "+username);
        window.setTimeout(()=>{button.innerHTML=original;button.setAttribute("aria-label","Copy Discord username "+username)},1600);
      }catch(error){
        button.textContent=username;
        button.setAttribute("aria-label","Discord username: "+username+" — copy manually");
      }
    });
  });
})();
