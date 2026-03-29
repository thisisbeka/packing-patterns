const test = require('node:test');
const assert = require('node:assert/strict');
const {item, summary, toTemplate, groupItems} = require('./pack');
const gear = [
  item('Вода','Еда',2,1000,true),
  item('Карта','Навигация',1,50),
  item('Хлеб','Еда',1,0)
];

test('weight includes unpacked items, progress counts units', () => {
  assert.deepEqual(summary(gear, 2000), {
    count:4, ready:2, grams:2050, remaining:-50, unknown:1, progress:50
  });
});
test('empty bag is well defined', () => {
  assert.equal(summary([],1500).progress,0);
});
test('templates have independent items, with all checks reset', () => {
  const copy = toTemplate('Обед', gear, 3000);
  copy.items[0].count = 3;
  assert.equal(copy.items[0].ready,false);
  assert.equal(gear[0].ready,true);
  assert.equal(gear[0].count,2);
});
test('filter preserves order and excludes complete entries', () => {
  assert.deepEqual([...groupItems(gear, true).keys()], ['Навигация','Еда']);
  assert.equal(groupItems(gear).get('Еда').length,2);
});
test('negative or fractional amounts and empty names rejected', () => {
  for (const count of [-1,0,0.5,1000]) assert.throws(() => item('X','Y',count,0));
  assert.throws(() => item('X','Y',1,-1));
  assert.throws(() => item('  ','Y',1,40));
});
