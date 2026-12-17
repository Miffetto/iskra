'use strict';
(() => {
  const track = document.querySelector('#theme');
  const speech = document.querySelector('#hero-voice');
  const button = document.querySelector('#sound');
  // Both masters are at -24 LUFS. Lower the former 34% player level by 15%.
  const level = .34 * .85;
  let desired = true, waiting = false, duck = false;
  let request = 0, fade;
  try {
    desired = localStorage.getItem('midblitz-sound') !== 'off';
    localStorage.removeItem('midblitz-volume');
  } catch {}
  function save() {
    try {
      localStorage.setItem('midblitz-sound', desired ? 'on' : 'off');
    } catch {}
  }
  function update() {
    track.muted = !desired;
    const on = desired && !track.paused && !track.error;
    const label = on ? 'Выключить музыку' : 'Включить музыку';
    button.classList.toggle('on', on);
    button.setAttribute('aria-label', label);
    button.title = label + ' · Osmotic Memory';
  }
  function volume(smooth = false) {
    cancelAnimationFrame(fade);
    const target = level * (duck ? .22 : 1);
    if (!smooth || document.hidden) { track.volume = target; return; }
    const start = performance.now(), initial = track.volume;
    function tick(t) {
      const k = Math.min(1, Math.max(0, (t - start) / 300));
      track.volume = initial + (target - initial) * k;
      if (k < 1) fade = requestAnimationFrame(tick);
    }
    fade = requestAnimationFrame(tick);
  }
  function stop() {
    request++;
    waiting = false;
    track.pause();
    update();
  }
  async function start(manual = false) {
    if (!desired || document.hidden) return;
    const token = ++request;
    waiting = false;
    if (track.error) track.load();
    track.muted = false;
    volume();
    try {
      await track.play();
    } catch (error) {
      if (token !== request) return;
      waiting = error.name === 'NotAllowedError';
      if (manual) {
        notify(waiting ? 'Браузер заблокировал звук. Проверьте разрешения сайта.' :
          'Музыка не загрузилась. Нажмите на значок звука ещё раз.');
      }
    }
    update();
  }
  function unlock(event) {
    if (!waiting || !desired || button.contains(event.target) || !event.isTrusted ||
        event.altKey || event.ctrlKey || event.metaKey || event.key === 'Escape') return;
    start();
  }
  // An intentional mute persists. Browser policy blocking initial playback does not count as a mute.
  document.addEventListener('click',unlock,true);
  document.addEventListener('keydown',unlock,true);
  button.onclick = () => {
    desired = track.paused || !desired;
    if (desired) start(true);
    else stop();
    save();
  };
  for (const event of ['play','playing','pause','error']) track.addEventListener(event,update);
  for (const event of ['playing','pause','ended','error']) speech.addEventListener(event,()=>{
    duck = !speech.paused && !speech.ended && !speech.error;
    volume(true);
  });
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden) stop();
    else if (desired) start();
  });
  addEventListener('pagehide',stop);
  addEventListener('pageshow',e=>{ if(e.persisted && desired) start(); });
  update();
  if (desired) start();
  else volume();
})();
