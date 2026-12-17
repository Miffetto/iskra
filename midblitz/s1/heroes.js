'use strict';
(() => {
  const dialog = document.querySelector('#hero-dialog');
  if (!dialog.showModal || typeof banRoster === 'undefined') return;

  const get = selector => dialog.querySelector(selector);
  const voice = get('#hero-voice');
  const error = get('#voice-error');
  const tools = document.querySelector('.pick-tools');
  const toggle = tools.querySelector('.voice-toggle');
  const inside = toggle.cloneNode(true);
  toggle.removeAttribute('aria-label');
  get('.voice-controls').append(inside);
  const picks = [];
  let active, trigger, enabled = true, request = 0;
  try { enabled = localStorage.getItem('midblitz-voices') !== 'off'; } catch {}

  function stop() {
    request++;
    voice.pause();
    error.textContent = '';
    get('#replay').classList.remove('speaking');
  }

  async function play() {
    stop();
    if (!enabled || !dialog.open) return;
    const token = request;
    const file = 'assets/voices/' + active.dataset.hero + '.mp3';
    try {
      if (voice.getAttribute('src') !== file || voice.error) voice.src = file;
      voice.currentTime = 0;
      voice.volume = 0.75;
      await voice.play();
      if (request === token) get('#replay').classList.add('speaking');
    } catch {
      if (request === token) error.textContent = 'Реплика не прозвучала. Нажмите «Повторить реплику».';
    }
  }

  function soundState() {
    for (const button of [toggle, inside]) {
      button.setAttribute('aria-pressed', String(enabled));
      button.querySelector('span').textContent = enabled ? 'Реплики вкл.' : 'Реплики выкл.';
      button.title = enabled ? 'Выключить реплики' : 'Включить реплики';
    }
    get('#replay').disabled = !enabled;
  }
  for (const button of [toggle, inside]) {
    button.onclick = () => {
      enabled = !enabled;
      soundState();
      try { localStorage.setItem('midblitz-voices', enabled ? 'on' : 'off'); } catch {}
      if (enabled && dialog.open) play();
      else stop();
    };
  }
  soundState();
  voice.onended = stop;
  get('#replay').onclick = play;

  function skillRow(skill) {
    const row = document.createElement('li');
    const icon = new Image(48, 48);
    icon.alt = '';
    icon.src = 'assets/abilities/' + skill.icon + '.webp';
    const copy = document.createElement('div');
    const name = document.createElement('strong');
    name.textContent = skill.title;
    copy.append(name);
    if (skill.type) {
      const label = document.createElement('small');
      label.textContent = skill.type;
      copy.append(label);
    }
    const text = document.createElement('p');
    text.textContent = skill.text;
    copy.append(text);
    row.append(icon, copy);
    return row;
  }

  const visiblePicks = () => picks.filter(button => !button.parentElement.hidden);
  function show(button) {
    active = button;
    const id = button.dataset.hero;
    const hero = banRoster[id];
    const visible = visiblePicks();
    get('.pick-nav').hidden = visible.length < 2;
    get('#hero-count').textContent = (visible.indexOf(button) + 1) + ' / ' + visible.length;
    dialog.style.setProperty('--tone', hero.color);
    get('#hero-image').src = 'assets/heroes/' + id + '.webp';
    get('#hero-name').textContent = hero.name;
    get('#hero-reason').textContent = hero.reason.replaceAll('Tier-1', 'Tier‑1');
    get('.hero-art').dataset.tag = hero.tag;
    get('#hero-skills').replaceChildren(...hero.skills.map(skillRow));
    if (!dialog.open) {
      trigger = button;
      dialog.showModal();
    }
    get('.hero-body').scrollTop = 0;
    play();
  }

  function step(direction) {
    const visible = visiblePicks();
    if (visible.length > 1) show(visible[(visible.indexOf(active) + direction + visible.length) % visible.length]);
  }
  for (const arrow of dialog.querySelectorAll('[data-step]')) {
    arrow.onclick = () => step(Number(arrow.dataset.step));
  }
  dialog.onkeydown = event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'ArrowLeft') step(-1);
    if (event.key === 'ArrowRight') step(1);
  };
  get('#hero-close').onclick = () => dialog.close();
  dialog.onclick = event => {
    if (event.target === dialog) dialog.close();
  };
  dialog.onclose = () => {
    if (dialog.open) return;
    stop();
    trigger.focus({preventScroll:true});
  };
  window.addEventListener('pagehide', stop);
  for (const item of document.querySelectorAll('.portraits li')) {
    const id = item.querySelector('img').getAttribute('src').split('/').pop().split('.')[0];
    if (!banRoster[id]) continue;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'hero-pick';
    button.dataset.hero = id;
    button.setAttribute('aria-haspopup','dialog');
    button.onclick = () => show(button);
    button.append(...item.childNodes);
    item.append(button);
    picks.push(button);
  }
  tools.hidden = false;
})();
