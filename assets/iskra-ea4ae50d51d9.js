'use strict';
(()=>{
const $=(s,root=document)=>root.querySelector(s);
const each=(s,fn,root=document)=>root.querySelectorAll(s).forEach(fn);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const local=location.protocol==='file:';
const theme=$('#theme'),menu=$('#menu'),burger=$('#burger');
const html=document.documentElement;
if(local){
  const fix=root=>each('a[href]',a=>{
    let ref=a.getAttribute('href');
    if(ref.startsWith('/'))ref='.'+ref;
    if(!ref.startsWith('.'))return;
    const url=new URL(ref,location.href);
    if(url.pathname.endsWith('/')){url.pathname+='index.html';a.href=url.href}
  },root);
  fix(document);each('template',t=>fix(t.content));
}
each('a[data-samepage]',a=>a.href=location.href.split('#')[0]+'#main');
function sync(){
  const dark=html.dataset.theme==='dark';
  theme.title=dark?'Светлая тема':'Тёмная тема';
  theme.setAttribute('aria-label',theme.title);
  $('meta[name="theme-color"]').content=dark?'#111113':'#f6f5f2';
}
function setTheme(value){
  html.dataset.theme=value||'light';sync();
  try{
    if(value)localStorage.setItem('iskra:theme',value);
    else localStorage.removeItem('iskra:theme');
    return true;
  }catch{return false}
}
sync();
theme.addEventListener('click',()=>setTheme(html.dataset.theme==='dark'?'light':'dark'));
$('#clear')?.addEventListener('click',()=>{
  $('#cleared').textContent=setTheme(null)?'Выбрана светлая тема. Настройка удалена.':'Браузер ограничил доступ к настройкам.';
});
function openMenu(open){
  menu.classList.toggle('open',open);burger.setAttribute('aria-expanded',String(open));
  burger.title=open?'Закрыть меню':'Меню';burger.setAttribute('aria-label',burger.title);
}
burger.addEventListener('click',()=>{
  const open=!menu.classList.contains('open');
  openMenu(open);if(open)$('a',menu).focus({preventScroll:true});
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&menu.classList.contains('open')){openMenu(false);burger.focus()}
});
const outside=e=>{if(menu.classList.contains('open')&&!menu.contains(e.target)&&!burger.contains(e.target))openMenu(false)};
document.addEventListener('focusin',outside);
document.addEventListener('click',outside);
menu.addEventListener('click',()=>openMenu(false));
matchMedia('(min-width:911px)').addEventListener('change',()=>openMenu(false));
window.addEventListener('pageshow',e=>{
  if(!e.persisted)return;
  openMenu(false);
  try{html.dataset.theme=localStorage.getItem('iskra:theme')==='dark'?'dark':'light';sync()}catch{}
});

const filters=$('.filters');
if(filters){
  const key=filters.dataset.param;
  const buttons=[...filters.children];
  function update(){
    const val=new URLSearchParams(location.search).get(key);
    const chosen=buttons.some(b=>b.value===val)?val:'';
    let count=0;
    for(const b of buttons)b.setAttribute('aria-pressed',String(b.value===chosen));
    each('[data-filter]',el=>{
      el.hidden=!!chosen&&el.dataset.filter!==chosen;
      if(!el.hidden)count++;
    });
    each('.section',s=>s.hidden=!$('[data-filter]:not([hidden])',s));
    $('#results').textContent='Показано материалов — '+count;
  }
  filters.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(!b||b.getAttribute('aria-pressed')==='true')return;
    const url=new URL(location.href);
    if(b.value)url.searchParams.set(key,b.value);else url.searchParams.delete(key);
    try{history.pushState(null,'',url);update()}catch{location.assign(url);return}
    if(!reduced.matches)each('[data-filter]:not([hidden])',n=>n.animate([{opacity:.55,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:270,easing:'ease-out'}));
  });
  window.addEventListener('popstate',update);update();
}
$('.share-button')?.addEventListener('click',async()=>{
  const url=$('link[rel="canonical"]').href, status=$('.copy-feedback');
  try{
    if(navigator.share&&matchMedia('(pointer:coarse)').matches){await navigator.share({title:document.title,url});return}
    await navigator.clipboard.writeText(url);
    status.textContent='Ссылка скопирована';
  }catch(error){if(error.name!=='AbortError')status.textContent=url}
});

function tilt(node){
  const object=$('.stone',node)||$('.poster img',node);
  if(!object)return;
  let frame=0,px,py;
  node.addEventListener('pointermove',ev=>{
    if(ev.pointerType!=='mouse'||reduced.matches||node.closest('.paused,.offscreen'))return;
    px=ev.clientX;py=ev.clientY;
    if(frame)return;
    frame=requestAnimationFrame(()=>{
      frame=0;
      const r=node.getBoundingClientRect();
      if(!r.width||!r.height)return;
      const x=(px-r.left)/r.width-.5, y=(py-r.top)/r.height-.5;
      object.style.transform=object.classList.contains('stone')?
       `perspective(1000px) rotateY(${x*10}deg) rotateX(${-y*8}deg)`:
       `translate(${x*1.6}%,${y*1.6}%) scale(1.02)`;
    });
  });
  node.addEventListener('pointerleave',()=>{cancelAnimationFrame(frame);frame=0;object.style.transform=''});
}
function initCarousel(root){
  const scene=$('.slides',root),pause=$('.pause',root),dots=[...root.querySelectorAll('.page-dot')],templates=[...root.querySelectorAll('template')];
  const [prev,next]=root.querySelectorAll('.slide-nav button');
  let active=0,requested=0,generation=0,paused=reduced.matches,offscreen=false,hover=false,start,remaining=14000,timer,clock,progress;
  tilt(scene.firstElementChild);
  function syncPlay(){
    const now=performance.now();
    if(timer){clearTimeout(timer);timer=null;remaining=Math.max(0,remaining-(now-clock))}
    progress?.cancel();progress=null;
    pause.title=paused?'Включить смену слайдов':'Остановить смену слайдов';
    pause.setAttribute('aria-label',pause.title);
    pause.classList.toggle('paused',paused);
    root.classList.toggle('paused',paused);
    root.classList.toggle('offscreen',offscreen);
    if(paused||requested!==active)return;
    const waiting=hover||offscreen||document.hidden;
    const line=$('span',dots[active]);
    if(!reduced.matches){
      progress=line.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:14000,fill:'forwards',easing:'linear'});
      progress.currentTime=14000-remaining;
      if(waiting)progress.pause();
    }
    if(waiting)return;
    clock=now;
    timer=setTimeout(()=>{timer=null;show(active+1,false)},remaining);
  }
  async function show(idx,user=true){
    requested=(idx+templates.length)%templates.length;
    const id=++generation;
    if(user)paused=true;
    syncPlay();
    if(requested===active)return;
    const slide=document.importNode(templates[requested].content.firstElementChild,true);
    const img=$('.poster img',slide);
    if(img){
      try{await img.decode()}catch{if(id===generation){requested=active;paused=true;syncPlay();$('[role=status]',root).textContent='Не удалось загрузить обложку турнира.'}return}
    }
    if(id!==generation)return;
    active=requested;
    const old=scene.lastElementChild;
    for(const s of [...scene.children])if(s!==old)s.remove();
    old.inert=true;old.setAttribute('aria-hidden','true');
    slide.classList.add('entering');scene.append(slide);tilt(slide);
    if(reduced.matches)old.remove();else setTimeout(()=>old.remove(),540);
    dots.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===active)));
    if(user)$('[role=status]',root).textContent=dots[active].title;
    remaining=14000;
    syncPlay();
  }
  const stop=()=>{paused=true;requested=active;generation++;syncPlay()};
  pause.addEventListener('click',()=>{if(!paused)stop();else{paused=false;hover=false;remaining=14000;syncPlay()}});
  prev.addEventListener('click',()=>show(requested-1));
  next.addEventListener('click',()=>show(requested+1));
  dots.forEach((b,i)=>b.addEventListener('click',()=>show(i)));
  root.addEventListener('keydown',ev=>{
    if(ev.key!=='ArrowLeft'&&ev.key!=='ArrowRight')return;
    ev.preventDefault();show(requested+(ev.key==='ArrowRight'?1:-1));
    if(dots.includes(ev.target))dots[requested].focus();
  });
  root.addEventListener('focusin',ev=>{if(scene.contains(ev.target))stop()});
  root.addEventListener('pointerenter',ev=>{if(ev.pointerType==='mouse'){hover=true;syncPlay()}});
  root.addEventListener('pointerleave',()=>{hover=false;syncPlay()});
  root.addEventListener('touchstart',ev=>{start=ev.touches.length===1?ev.touches[0]:null},{passive:true});
  root.addEventListener('touchcancel',()=>start=null,{passive:true});
  root.addEventListener('touchend',ev=>{
    if(!start)return;
    const x=start.clientX-ev.changedTouches[0].clientX,y=start.clientY-ev.changedTouches[0].clientY;
    if(Math.abs(x)>55&&Math.abs(x)>Math.abs(y)*1.6)show(requested+(x>0?1:-1));
    start=null;
  },{passive:true});
  document.addEventListener('visibilitychange',syncPlay);
  reduced.addEventListener('change',stop);
  if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{
    offscreen=!entry.isIntersecting;syncPlay();
  }).observe(root);
  syncPlay();
}
if($('.carousel'))initCarousel($('.carousel'));
each('.venue',tilt);
if('IntersectionObserver' in window){
  const visible=new IntersectionObserver(entries=>{
    for(const e of entries){
      if(e.target.classList.contains('venue'))e.target.classList.toggle('offscreen',!e.isIntersecting);
      else if(e.isIntersecting){
        if(!reduced.matches&&e.boundingClientRect.top>innerHeight*.72)e.target.animate([{opacity:.25,transform:'translateY(15px)'},{opacity:1,transform:'none'}],{duration:540,easing:'cubic-bezier(.15,.64,.24,1)'});
        visible.unobserve(e.target);
      }
    }
  },{rootMargin:'0px 0px 80px 0px'});
  each('.venue,.view-home .section,.participation',n=>visible.observe(n));
}
})();
