const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');

test('catalog filters and counts exclude featured duplicates', () => {
  const cards = [
    {textContent: 'Weekly Operations', dataset: {category: 'Power BI', keywords: 'DAX reporting'}},
    {textContent: 'Travel Platform', dataset: {category: 'Full stack', keywords: 'Python FastAPI'}},
  ];
  const featured = {textContent: 'Weekly Operations', dataset: {category: 'Power BI'}};
  const callbacks = {};
  const buttons = ['All', 'Power BI', 'Full stack'].map(value => ({dataset: {filter: value}, setAttribute() {}, addEventListener: (_, fn) => callbacks[value] = fn}));
  const search = {value: '', addEventListener: (_, fn) => callbacks.search = fn, focus() {}};
  const count = {}, empty = {}, reset = {addEventListener: (_, fn) => callbacks.reset = fn};
  const nodes = {'#project-search': search, '#project-count': count, '#project-empty': empty, '#project-reset': reset};
  const document = {querySelector: selector => nodes[selector], querySelectorAll: selector => selector === '#project-catalog [data-category]' ? cards : selector === '[data-filter]' ? buttons : [featured, ...cards]};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../portfolio.js'), 'utf8'), {document});
  assert.equal(count.textContent, '2 of 2 projects shown');
  callbacks['Power BI']();
  assert.equal(count.textContent, '1 of 2 projects shown');
  assert.equal(cards[1].hidden, true);
  assert.equal(featured.hidden, undefined);
  callbacks.All(); search.value = 'python fastapi'; callbacks.search();
  assert.equal(count.textContent, '1 of 2 projects shown');
  search.value = 'unmatched'; callbacks.search();
  assert.equal(empty.hidden, false);
  callbacks.reset();
  assert.equal(count.textContent, '2 of 2 projects shown');
  assert.equal(empty.hidden, true);
});
