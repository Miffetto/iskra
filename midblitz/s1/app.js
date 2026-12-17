'use strict';
const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const header = $('header');
const burger = $('#burger');
const links = all('nav a');
const sections = links.map(a => $(a.hash));

function menu(open) {
  header.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', String(open));
}
burger.onclick = event => {
  menu(!header.classList.contains('open'));
  if (!event.detail && header.classList.contains('open')) links[0].focus();
};
matchMedia('(max-width:940px)').addEventListener('change', () => menu(false));
document.addEventListener('click', event => {
  if (!burger.contains(event.target)) menu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && header.classList.contains('open')) {
    menu(false);
    burger.focus();
  }
});
header.addEventListener('focusout', event => {
  if (event.relatedTarget && !header.contains(event.relatedTarget)) menu(false);
});
function trackSection() {
  header.classList.toggle('solid', scrollY > 24);
  let current = 0;
  const limit = header.offsetHeight + 60;
  sections.forEach((section, index) => {
    if (section.getBoundingClientRect().top <= limit) current = index;
  });
  if (scrollY + innerHeight >= document.documentElement.scrollHeight - 3) current = links.length - 1;
  links.forEach((link, index) => {
    if (index === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
addEventListener('scroll', trackSection, {passive:true});
addEventListener('resize', trackSection);
trackSection();

const limit = Number($('#mmr').dataset.limit);
const ratings = all('.mmr-fields input');
const ratingResult = $('#mmr-sum');
const formatRating = value => value.toLocaleString('ru-RU');
function checkRatings() {
  const pair = ratings.map(field => {
    const raw = field.value.trim();
    const amount = Number(raw.replace(/\s/g, ''));
    const valid = !raw || (/^(?:\d+|\d{1,3}(?:[ \u00a0\u202f]\d{3})+)$/.test(raw) &&
      Number.isSafeInteger(amount) && amount <= Number.MAX_SAFE_INTEGER / 2);
    field.setAttribute('aria-invalid', String(!valid));
    return !valid ? NaN : raw ? amount : null;
  });
  let state = '';
  let message = pair.every(value => value === null) ? 'Например, 6 000 + 4 000 = 10 000 MMR. Пара проходит.' : 'Введите MMR обоих игроков, чтобы проверить пару.';
  if (pair.some(Number.isNaN)) {
    state = 'over';
    message = 'Введите MMR целым числом от нуля.';
  } else if (!pair.includes(null)) {
    const sum = pair[0] + pair[1];
    state = sum <= limit ? 'ok' : 'over';
    const verdict = sum <= limit ? 'пара проходит по рейтингу' :
      'лимит превышен на ' + formatRating(sum - limit) + ' MMR';
    message = formatRating(sum) + ' MMR — ' + verdict + '.';
  }
  document.querySelector('#mmr').dataset.state = state;
  ratingResult.dataset.state = state;
  ratingResult.textContent = message;
}
$('.mmr-check').hidden = false;
ratings.forEach(field => field.addEventListener('input', checkRatings));
addEventListener('pageshow', checkRatings);
checkRatings();

const input = $('.search input');
const groups = all('.ban-group');
const normalize = term => term.toLowerCase().replace(/ё/g,'е').replace(/[^а-яa-z0-9]/g,'');
function filter() {
  const q = normalize(input.value);
  const words = input.value.toLowerCase().replace(/ё/g, 'е').trim().split(/\s+/);
  const invalid = !!input.value.trim() && !q;
  let found = 0;
  groups.forEach(group => {
    let count = 0;
    for (const item of group.querySelectorAll('li')) {
      const name = normalize(item.textContent);
      const alias = item.dataset.alias.toLowerCase().replace(/ё/g, 'е');
      item.hidden = invalid || !(name.includes(q) || words.every(word => alias.includes(word)));
      if (!item.hidden) count++;
    }
    group.hidden = !count;
    group.querySelector('sup').textContent = count;
    found += count;
  });
  $('.result').textContent = !q && !invalid ? '' : found ? 'Совпадений в бан-листе — ' + found :
    'Совпадений нет. Проверьте написание или введите название на английском.';
  $('#reset').hidden = !input.value;
  trackSection();
}
input.addEventListener('input', filter);
addEventListener('pageshow', filter);
$('#reset').onclick = () => {
  input.value = '';
  filter();
  input.focus({preventScroll:true});
};
$('#print').onclick = () => window.print();
let savedQuery;
addEventListener('beforeprint', () => {
  if (savedQuery !== undefined) return;
  savedQuery = input.value;
  input.value = '';
  filter();
});
addEventListener('afterprint', () => {
  if (savedQuery === undefined) return;
  input.value = savedQuery;
  savedQuery = undefined;
  filter();
});

let timeout;
function notify(text) {
  clearTimeout(timeout);
  const el = $('.notice');
  el.textContent = text;
  el.classList.add('active');
  timeout = setTimeout(() => el.classList.remove('active'), 2400);
}
$('#share').onclick = async () => {
  const base = location.protocol === 'file:' ? 'https://iskra.gg/midblitz/s1/' : location.origin + location.pathname;
  const url = base + (sections.some(section => '#' + section.id === location.hash) || location.hash === '#mmr' ? location.hash : '');
  try {
    if (navigator.share && matchMedia('(pointer:coarse)').matches) {
      await navigator.share({title:document.title, url});
    } else {
      await navigator.clipboard.writeText(url);
      notify('Ссылка скопирована');
    }
  } catch (error) {
    if (error.name !== 'AbortError') prompt('Скопируйте ссылку', url);
  }
};
