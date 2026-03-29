'use strict';

const $ = id => document.getElementById(id);
const kg = value => (value / 1000).toLocaleString('ru') + ' кг';
let state;
try { state = JSON.parse(localStorage.getItem('packing-patterns.v1')); } catch {}
state ??= {trip: structuredClone(presets[0]), templates: []};

function save() {
  try { localStorage.setItem('packing-patterns.v1', JSON.stringify(state)); }
  catch { $('warning').textContent = 'Сохранение недоступно.'; }
}
function el(tag, text = '') {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

function showEntry(entry) {
  const row = el('div');
  row.className = 'row';
  const label = el('label');
  const box = el('input');
  box.type = 'checkbox';
  box.checked = entry.ready;
  box.onchange = () => { entry.ready = box.checked; refresh(); };
  label.append(box, el('span', entry.name));
  const amount = el('input');
  Object.assign(amount, {type:'number', min:1, max:999, value:entry.count, required:true});
  amount.setAttribute('aria-label', 'Количество · ' + entry.name);
  amount.onchange = () => {
    if (!amount.validity.valid) { amount.value = entry.count; return; }
    entry.count = amount.valueAsNumber;
    refresh();
  };
  const weight = el('span', entry.grams ? kg(entry.count * entry.grams) : '—');
  const remove = el('button', '×');
  remove.setAttribute('aria-label', 'Удалить · ' + entry.name);
  remove.onclick = () => {
    state.trip.items = state.trip.items.filter(i => i !== entry);
    refresh();
  };
  row.append(label, amount, weight, remove);
  return row;
}

function refresh() {
  const {title, items, limit} = state.trip;
  const totals = summary(items, limit);
  $('trip').textContent = title;
  $('progress').textContent = 'Собрано ' + totals.ready + ' из ' + totals.count;
  document.querySelector('progress').value = totals.progress;
  $('weight').textContent = kg(totals.grams) + ' / ' + kg(limit);
  $('balance').textContent = (totals.remaining < 0 ? 'Перевес ' : 'Запас ') + kg(Math.abs(totals.remaining))
    + (totals.unknown ? ' · Без веса ' + totals.unknown + ' поз.' : '');
  $('balance').classList.toggle('excess', totals.remaining < 0);
  const groups = groupItems(items, $('pending').checked);
  $('groups').replaceChildren();
  for (const [group, entries] of groups) {
    const heading = el('h3', group);
    heading.append(el('small', kg(summary(entries, limit).grams)));
    $('groups').append(heading, ...entries.map(showEntry));
  }
  if (!groups.size) $('groups').textContent = items.length ? 'Готово! Все вещи собраны.' : 'Добавьте вещи или откройте шаблон.';
  save();
}

function loadTrip() {
  $('title').value = state.trip.title;
  $('limit').value = state.trip.limit / 1000;
  $('pending').checked = false;
  $('notice').textContent = '';
  refresh();
}

function templateMenu() {
  $('templates').replaceChildren();
  [...presets, ...state.templates].forEach(({title}, i) => {
    const label = i < presets.length ? title : 'Мой · ' + title;
    $('templates').add(new Option(label, i));
  });
}

$('add').onsubmit = event => {
  event.preventDefault();
  $('error').textContent = '';
  try {
    const grams = $('grams').value ? $('grams').valueAsNumber : 0;
    state.trip.items.push(item($('name').value, $('category').value, $('count').valueAsNumber, grams));
    $('name').value = $('grams').value = '';
    $('count').value = 1;
    $('name').focus();
    refresh();
  } catch (error) { $('error').textContent = error.message; }
};

$('pending').onchange = refresh;
$('title').oninput = () => {
  const title = $('title').value.trim();
  if (title) { state.trip.title = title; refresh(); }
};
$('limit').oninput = () => {
  if (!$('limit').validity.valid) return;
  state.trip.limit = Math.round($('limit').valueAsNumber * 1000);
  refresh();
};
$('settings').onsubmit = event => {
  event.preventDefault();
  const title = $('title').value.trim();
  if (!title) { $('notice').textContent = 'Введите название.'; return; }
  let index = state.templates.findIndex(template => template.title === title);
  if (index < 0) index = state.templates.length;
  else if (!confirm('Обновить сохранённый шаблон?')) return;
  state.templates[index] = toTemplate(title, state.trip.items, state.trip.limit);
  templateMenu();
  $('templates').value = presets.length + index;
  save();
  $('notice').textContent = 'Шаблон сохранён без отметок о сборе.';
};
$('use').onclick = () => {
  if (!confirm('Заменить список? Несохранённые в шаблон вещи пропадут.')) return;
  const chosen = [...presets, ...state.templates][+$('templates').value];
  state.trip = toTemplate(chosen.title, chosen.items, chosen.limit);
  loadTrip();
};
$('print').onclick = () => window.print();
templateMenu();
loadTrip();
