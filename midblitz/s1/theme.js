'use strict';
(() => {
  const page = document.documentElement;
  const tint = document.querySelector('meta[name="theme-color"]');
  const linen = tint.content;
  const key = 'midblitz-theme';
  let button, transition;
  function show(dark) {
    page.dataset.theme = dark ? 'dark' : 'light';
    tint.content = dark ? '#0d0e14' : linen;
    if (!button) return;
    button.setAttribute('aria-pressed', String(dark));
    button.title = dark ? 'Включить светлую тему' : 'Включить тёмную тему';
  }
  function restore() {
    try { show(localStorage.getItem(key) === 'dark'); }
    catch { show(page.dataset.theme === 'dark'); }
  }

  // Read before the first paint, including on the two document pages.
  restore();
  document.addEventListener('DOMContentLoaded', () => {
    button = document.getElementById('theme-toggle');
    button.innerHTML = `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24">
      <g class="night-icon">
        <path d="M20.9 13.8A9 9 0 0 1 10.2 3.1a9 9 0 1 0 10.7 10.7Z"/>
        <path d="M17.5 2.8v5.4M14.8 5.5h5.4"/>
      </g>
      <g class="day-icon">
        <circle cx="12" cy="12" r="4.25"/>
        <path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42m0-14.14-1.42 1.42m-11.3 11.3-1.42 1.42"/>
      </g>
    </svg>`;
    restore();
    button.addEventListener('click', () => {
      const switchTheme = () => {
        show(page.dataset.theme !== 'dark');
        try { localStorage.setItem(key, page.dataset.theme); } catch {}
      };
      if (!document.startViewTransition || page.classList.contains('quiet') ||
          matchMedia('(prefers-reduced-motion: reduce)').matches) {
        switchTheme();
        return;
      }
      transition?.skipTransition();
      transition = document.startViewTransition(switchTheme);
      // A second quick press can interrupt the first crossfade before it starts.
      transition.ready.catch(() => {});
    });
  });
  addEventListener('midblitz:reset', () => show(false));
  addEventListener('storage', e => { if (!e.key || e.key === key) restore(); });
  addEventListener('pageshow', e => { if (e.persisted) restore(); });
})();
