'use strict';

function item(name, category, count, grams, ready = false) {
  if (!name.trim() || name.trim().length > 70 || !category.trim()) throw Error('Укажите название и категорию.');
  if (!Number.isInteger(count) || count < 1 || count > 999) throw Error('Количество от 1 до 999.');
  if (!Number.isInteger(grams) || grams < 0 || grams > 1000000) throw Error('Вес одной вещи от 0 до 1 000 000 г.');
  return {name: name.trim(), category, count, grams, ready};
}

function summary(items, limit) {
  const count = items.reduce((sum, i) => sum + i.count, 0);
  const ready = items.reduce((sum, i) => sum + (i.ready ? i.count : 0), 0);
  const grams = items.reduce((sum, i) => sum + i.grams * i.count, 0);
  return {
    grams, count, ready, remaining: limit - grams,
    unknown: items.filter(i => !i.grams).length,
    progress: count ? 100 * ready / count : 0
  };
}

function toTemplate(title, items, limit) {
  if (!title.trim() || title.trim().length > 40) throw Error('Введите название поездки до 40 символов.');
  return {title: title.trim(), items: items.map(i => ({...i, ready: false})), limit};
}

function groupItems(items, pendingOnly = false) {
  const groups = new Map();
  for (const entry of items) {
    if (pendingOnly && entry.ready) continue;
    if (!groups.has(entry.category)) groups.set(entry.category, []);
    groups.get(entry.category).push(entry);
  }
  return groups;
}

if (typeof module !== 'undefined') module.exports = {item, summary, toTemplate, groupItems};
