'use strict';
{
  const area = document.querySelector('.clear-settings');
  const status = document.getElementById('settings-status');
  const keys = ['midblitz-theme', 'midblitz-sound', 'midblitz-voices', 'midblitz-motion', 'midblitz-volume'];
  // Storage is shared with other Pages projects on the same origin.
  if (location.protocol !== 'file:') {
    area.hidden = false;
    document.getElementById('clear-settings').addEventListener('click', () => {
      try {
        for (const key of keys) localStorage.removeItem(key);
        window.dispatchEvent(new Event('midblitz:reset'));
        status.textContent = 'Настройки MIDBLITZ удалены в этом браузере.';
      } catch {
        status.textContent = 'Браузер ограничил доступ. Очистите данные сайта в настройках браузера.';
      }
    });
  }
}
