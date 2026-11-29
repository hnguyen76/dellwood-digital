const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '../analytics.js'), 'utf8');

function setup({id = '', choice = null, dnt = false, storageBlocked = false} = {}) {
  const listeners = {}, scripts = [], sections = [];
  const panelListeners = {}, preferenceListeners = {};
  const preference = {hidden: true, addEventListener: (key, fn) => preferenceListeners[key] = fn, focus() {}};
  const panel = {hidden: true, setAttribute() {}, addEventListener: (key, fn) => panelListeners[key] = fn, querySelector: () => ({focus() {}})};
  const location = {origin: 'https://dellwooddigital.com', pathname: '/portfolio.html', search: '?utm_source=google&utm_medium=organic&utm_campaign=gbp&email=private@example.com', href: 'https://dellwooddigital.com/portfolio.html', reload() { this.reloaded = true; }};
  const document = {
    referrer: 'https://www.google.com/maps?private=query',
    createElement: name => name === 'section' ? panel : {},
    body: {append: node => sections.push(node)}, head: {append: node => scripts.push(node)},
    querySelectorAll: () => [preference], querySelector: () => null,
    addEventListener: (name, fn) => listeners[name] = fn,
  };
  const window = {DELLWOOD_CONFIG: {ga4MeasurementId: id}};
  const context = {window, document, location, navigator: {doNotTrack: dnt ? '1' : '0'}, URL, URLSearchParams, Date,
    localStorage: {getItem() { if (storageBlocked) throw new Error(); return choice; }, setItem() { if (storageBlocked) throw new Error(); }},
  };
  vm.runInNewContext(source, context);
  const choose = value => panelListeners.click({target: {closest: () => ({dataset: {consent: value}})}});
  const events = () => (window.dataLayer || []).map(args => Array.from(args));
  return {window, location, scripts, sections, panel, preference, choose, listeners, events};
}

test('no configured ID means no tag, banner or data collection', () => {
  const s = setup();
  assert.equal(s.scripts.length, 0);
  assert.equal(s.sections.length, 0);
  assert.equal(s.window.dataLayer, undefined);
});

test('configured analytics waits for consent and decline makes no requests', () => {
  const s = setup({id: 'G-EXAMPLE'});
  assert.equal(s.panel.hidden, false);
  assert.equal(s.scripts.length, 0);
  s.choose('declined');
  assert.equal(s.scripts.length, 0);
});

test('accept loads GA once with sanitized page data and source attribution', () => {
  const s = setup({id: 'G-EXAMPLE'});
  s.choose('accepted'); s.choose('accepted');
  assert.equal(s.scripts.length, 1);
  const config = s.events().find(args => args[0] === 'config')[2];
  assert.equal(config.page_location, 'https://dellwooddigital.com/portfolio.html');
  assert.equal(config.page_referrer, 'https://www.google.com/');
  assert.equal(config.campaign_source, 'google');
  assert.equal(config.send_page_view, false);
  assert(!JSON.stringify(s.events()).includes('private@example.com'));
  s.listeners['dellwood:inquiry-sent']();
  assert(s.events().some(args => args[1] === 'generate_lead'));
});

test('revocation disables further events and reloads without analytics', () => {
  const s = setup({id: 'G-EXAMPLE', choice: 'accepted'});
  s.choose('declined');
  assert.equal(s.window['ga-disable-G-EXAMPLE'], true);
  assert.equal(s.location.reloaded, true);
  const before = s.events().length;
  s.listeners['dellwood:inquiry-sent']();
  assert.equal(s.events().length, before);
});

test('Do Not Track overrides previously accepted consent', () => {
  const s = setup({id: 'G-EXAMPLE', choice: 'accepted', dnt: true});
  assert.equal(s.scripts.length, 0);
});

test('blocked storage still permits an in-page choice', () => {
  const s = setup({id: 'G-EXAMPLE', storageBlocked: true});
  s.choose('accepted');
  assert.equal(s.scripts.length, 1);
});
