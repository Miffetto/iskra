'use strict';
(() => {
  const page = document.documentElement;
  const home = document.querySelector('#home');
  const jewel = home.querySelector('.jewel');
  const sun = home.querySelector('.sun');
  const beam = home.querySelector('.beam');
  const control = document.querySelector('#motion-toggle');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const meter = document.createElement('span');
  meter.className = 'read-line';
  meter.setAttribute('aria-hidden', 'true');
  document.querySelector('header').append(meter);
  const ease = getComputedStyle(page).getPropertyValue('--ease').trim();
  const running = new Set();
  let stopped = false, inView = true, frame = 0;
  try { stopped = localStorage.getItem('midblitz-motion') === 'off'; } catch {}
  const enabled = () => !stopped && !reduce.matches && !matchMedia('print').matches;

  function tween(el, frames, duration, delay = 0) {
    if (!enabled() || !el?.animate) return;
    const fx = el.animate(frames, {duration,delay,easing:ease,fill:'backwards'});
    running.add(fx);
    fx.onfinish = fx.oncancel = () => running.delete(fx);
  }
  function cancel() {
    for (const fx of running) fx.cancel();
    running.clear();
  }

  // The sky is painted once per size. Only a few points of light twinkle in CSS.
  const sky = home.querySelector('.night-sky');
  const stars = sky.querySelector('canvas');
  const cosmos = typeof makeCosmos === 'function' ? makeCosmos(home) : null;
  function drawStars(width, height) {
    if (!width || !height) {
      cosmos?.reset();
      stars.width = stars.height = 0;
      sky.replaceChildren(stars);
      return;
    }
    const scale = Math.min(2, devicePixelRatio || 1);
    stars.width = Math.round(width * scale);
    stars.height = Math.round(height * scale);
    const ctx = stars.getContext('2d');
    if (!ctx) return;
    ctx.scale(scale, scale);
    // Keep the constellations stable on reload and as the mobile toolbar moves.
    let seed = 19341;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const mobile = width <= 740;
    const count = Math.min(560, Math.round(width * height / (mobile ? 2900 : 4900)));
    for (let i = 0; i < count; i++) {
      const x = random(), y = random(), power = random() ** 3;
      const nearText = mobile ? y > .48 : x > .05 && x < .51 && y > .19 && y < .85;
      ctx.globalAlpha = (.32 + .65 * power) * (nearText || y < .1 ? .35 : 1);
      ctx.fillStyle = ['#d3dfff','#fff6eb','#cdcfff','#ffd3cc'][i % 4];
      ctx.beginPath();
      ctx.arc(x * width, y * height, .48 + .74 * power, 0, Math.PI * 2);
      ctx.fill();
    }
    sky.querySelectorAll('.spark').forEach(el => el.remove());
    const points = mobile ? [[9,19],[91,35],[17,46]] :
      [[4,38],[33,15],[54,59],[63,22],[94,35],[89,76]];
    for (const [x,y] of points) {
      const star = document.createElement('i');
      star.className = 'spark';
      star.style.left = x + '%';
      star.style.top = y + '%';
      star.style.animationDelay = -random() * 10 + 's';
      sky.append(star);
    }
  }
  new ResizeObserver(([entry]) => {
    drawStars(entry.contentRect.width, entry.contentRect.height);
  }).observe(sky);

  // Arm once at the top. A long downward swipe must not create repeated bursts.
  let armed = scrollY <= 6 && (!location.hash || location.hash === '#home');
  function shower() {
    if (scrollY <= 6) { armed = true; return; }
    if (!armed || scrollY < 28) return;
    armed = false;
    if (!active || document.hidden || page.dataset.theme !== 'dark' ||
        !sky.animate || sky.querySelector('.meteor') || scrollY > home.offsetHeight) return;
    const small = innerWidth <= 740;
    const paths = small ? [[26,10,34],[106,20,37],[22,31,42],[95,39,33]] :
      [[64,10,37],[21,4,39],[102,23,35],[60,47,37],[10,44,38],[97,64,33]];
    paths.forEach(([x,y,angle], i) => {
      const trail = document.createElement('i');
      trail.className = 'meteor';
      trail.style.left = x + '%';
      trail.style.top = y + '%';
      trail.style.width = (10 + i % 3 * 3) + 'vmin';
      sky.append(trail);
      const rotate = 'rotate(-' + angle + 'deg)';
      const flight = trail.animate([
        {transform:rotate + ' translateX(0)',opacity:0},
        {opacity:.94,offset:.21},
        {opacity:.68,offset:.56},
        {transform:rotate + ' translateX(-' + (32 + i % 3 * 6) + 'vmin)',opacity:0}
      ], {duration:690 + (i % 3) * 55,delay:i*76,easing:'linear'});
      running.add(flight);
      flight.onfinish = flight.oncancel = () => {
        running.delete(flight);
        trail.remove();
      };
    });
  }

  const floating = jewel.querySelector('.floating');
  const canvas = jewel.querySelector('.crystal');
  const ground = jewel.querySelector('.optics');
  const cutout = jewel.querySelector('.cutout');
  const glints = jewel.querySelector('.glints');
  const caustic = jewel.querySelector('.caustic');
  const bitmap = new Image();
  const aim = {x:0,y:0,amount:0};
  const light = {...aim};
  let renderer = null, loading = false, size = 0, perspective = 0, last = 0, phase = 0;
  let travel = 0, scrolled = true, active = false;
  function showModel() {
    try {
      renderer = makeRuby(canvas, bitmap);
    } catch (error) {
      // The SVG stays in place if textures or shaders are unavailable.
      console.warn('MIDBLITZ: SVG fallback', error.message);
    }
    schedule();
  }
  function loadModel() {
    if (loading || location.protocol === 'file:' || typeof makeRuby !== 'function') return;
    loading = true;
    bitmap.onload = showModel;
    bitmap.src = document.querySelector('#ruby').getAttribute('href');
  }
  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault();
    renderer = null;
    floating.classList.remove('volumetric');
  });
  canvas.addEventListener('webglcontextrestored',showModel);

  function measure() {
    cosmos?.layout();
    const dpr = Math.min(2, Math.max(1.25,window.devicePixelRatio || 1));
    size = Math.max(1,Math.min(1440,Math.round(jewel.clientWidth*dpr)));
    perspective = Math.max(1,jewel.clientWidth*2100/972);
    scrolled = true;
    schedule();
  }
  function paint(now) {
    frame = 0;
    if (scrolled) {
      scrolled = false;
      const progress = Math.max(0, Math.min(1, scrollY / Math.max(1,page.scrollHeight - innerHeight)));
      meter.style.transform = 'scaleX(' + progress + ')';
      travel = Math.min(1,Math.max(0,scrollY / home.offsetHeight));
    }
    if (!active || !inView || document.hidden) { last=0; return; }
    loadModel();
    const elapsed = last ? (now-last)/1000 : 0;
    const dt = Math.min(elapsed,.065);
    last = now;
    if (page.dataset.theme === 'dark') cosmos?.advance(elapsed);
    phase += dt;
    // Damped motion uses elapsed time, so 60 Hz and 120 Hz have the same rhythm.
    const follow = 1-Math.exp(-dt*5.4);
    light.x += (aim.x-light.x)*follow;
    light.y += (aim.y-light.y)*follow;
    light.amount += (aim.amount-light.amount)*follow;
    const wave = Math.sin(phase*1.04);
    const lift = 52 + 16*wave + 2.8*Math.sin(phase*2.08+.5);
    const yaw = light.x*.099 + .019*Math.sin(.82*phase);
    const pitch = light.y*.066 + .014*Math.cos(.92*phase);
    const roll = .009*Math.sin(.71*phase) + light.x*.009;
    const drift = 3.9*Math.sin(phase*.83);
    floating.style.transform = 'translate3d('+drift/9.72+'%,'+(-lift+travel*29)/9.41+'%,0) scale(.965)';
    // Keep the caustic on the ground, broadening as the stone rises.
    ground.style.transform = 'translateX('+(-yaw*17)+'%) scale('+(1+.037*wave)+','+(1+.10*wave)+')';
    ground.style.opacity = (.78-.11*wave).toFixed(3);
    caustic.style.translate = (-yaw*31)+'% '+(pitch*40)+'%';
    beam.style.translate = (yaw*45)+'% '+(travel*55-pitch*68)+'px';
    const tilt = 'perspective('+perspective+'px) rotateZ('+roll+'rad) rotateY('+yaw+'rad) rotateX('+(-pitch)+'rad)';
    glints.style.transform = tilt;
    if (renderer) {
      renderer(size,yaw,pitch,roll,phase);
      if (!floating.classList.contains('volumetric')) floating.classList.add('volumetric');
    } else {
      cutout.style.transform = tilt;
      sun.setAttribute('cx',520+light.x*335);
      sun.setAttribute('cy',420+light.y*330);
      sun.style.opacity = light.amount.toFixed(3);
    }
    schedule();
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(paint); }
  function target(event) {
    if (!active || !inView || (event.type==='pointermove' && !fine.matches && !event.buttons)) return;
    const rect = jewel.getBoundingClientRect();
    const clamp = value => Math.min(1,Math.max(-1,value));
    aim.x = clamp(((event.clientX - rect.x)/rect.width-.535)*2.25);
    aim.y = clamp(((event.clientY - rect.y)/rect.height-.39)*2.15);
    aim.amount = event.clientX < rect.left ? .14 : .38;
  }
  function dim() { aim.x=aim.y=aim.amount=0; }
  home.addEventListener('pointermove', target,{passive:true});
  home.addEventListener('pointerdown',target,{passive:true});
  home.addEventListener('pointerleave',dim);
  home.addEventListener('pointercancel',dim);
  home.addEventListener('pointerup',e=>{ if(e.pointerType!=='mouse') dim(); });
  addEventListener('blur',dim);
  addEventListener('resize',measure);
  addEventListener('scroll',()=>{scrolled=true; shower(); schedule();},{passive:true});
  function visibility() {
    if (!inView || document.hidden) { dim(); last=0; }
    home.classList.toggle('offstage',!inView || document.hidden);
    schedule();
  }
  document.addEventListener('visibilitychange',visibility);
  new ResizeObserver(measure).observe(document.body);
  document.fonts.ready.then(measure);
  new IntersectionObserver(([entry])=>{
    inView=entry.isIntersecting;
    visibility();
  }).observe(home);
  measure();

  function sync() {
    active = enabled();
    control.hidden = reduce.matches;
    control.setAttribute('aria-pressed',String(stopped));
    control.title = control.ariaLabel = stopped ? 'Включить анимацию' : 'Остановить анимацию';
    page.classList.toggle('live', enabled());
    page.classList.toggle('quiet', !enabled());
    if (!enabled()) {
      cancel();
      dim();
      last = 0;
    }
    schedule();
  }
  control.onclick=()=>{
    stopped=!stopped;
    try { localStorage.setItem('midblitz-motion',stopped?'off':'on'); } catch {}
    sync();
  };
  reduce.addEventListener('change',sync);
  addEventListener('beforeprint',cancel);
  sync();

  const reveal = new IntersectionObserver(entries=>{
    const groups = new Map();
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const el=entry.target;
      reveal.unobserve(el);
      if(!enabled()) continue;
      const index=groups.get(el.parentElement)||0;
      groups.set(el.parentElement,index+1);
      const delay=Math.min(index,5)*48;
      if(el.matches('.content')) {
        el.classList.add('lit');
      } else {
        const heading=el.matches('h2');
        tween(el,[
          {opacity:.08,transform:heading?'translateX(-20px)':'translateY(17px)'},
          {opacity:1,transform:'none'}
        ], heading?720:580,delay);
        if (el.matches('article')) {
          for (const line of el.querySelectorAll('.symbol > *')) {
            const size = line.getTotalLength();
            tween(line,[{strokeDasharray:size+'px',strokeDashoffset:size},{strokeDasharray:size+'px',strokeDashoffset:0}],1040,delay+80);
          }
        }
      }
    }
  },{rootMargin:'0px 0px -2% 0px'});
  document.querySelectorAll('.content, h2, .steps li, article, #mmr, .rules li, .ban-group h3, .ban-group li').forEach(el=>reveal.observe(el));
  const heroName=document.getElementById('hero-name');
  new MutationObserver(()=>{
    if(!document.getElementById('hero-dialog').open) return;
    for(const node of document.querySelectorAll('.hero-art,#hero-name,#hero-skills li')){
      tween(node,[{opacity:.15,transform:'translateY(6px)'},{opacity:1,transform:'none'}],340);
    }
  }).observe(heroName,{childList:true});
})();
