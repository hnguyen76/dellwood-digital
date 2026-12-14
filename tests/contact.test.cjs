const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '../script.js'), 'utf8');

function setup({endpoint = '', fetchImpl = async () => ({ok: true}), valid = true} = {}) {
  const listeners = {}, events = [];
  const buttons = [{value: 'web', hidden: true, disabled: true}, {value: 'sms'}, {value: 'email'}];
  const email = {disabled: true, required: false};
  const service = {value: 'Power BI development'};
  const projectService = {value: '', disabled: true};
  const projectContinue = {addEventListener: (name, callback) => { listeners.projectContinue = callback; }};
  const serviceLink = {
    dataset: {service: 'Full stack web development'},
    addEventListener: (name, callback) => { listeners.serviceLink = callback; },
  };
  const feedback = {textContent: '', focus() { this.focused = true; }};
  const nodes = {'#feedback': feedback, '#reply-email-field': {hidden: true}, '#direct-form-note': {hidden: true}, '#contact-intro': {},
    '#project-service': projectService, '#project-continue': projectContinue};
  const form = {
    elements: {email, service}, reset() { this.didReset = true; },
    querySelector() { return buttons[0]; }, querySelectorAll() { return buttons; },
    addEventListener(name, fn) { listeners[name] = fn; },
    reportValidity() { return valid; }, setAttribute() {}, removeAttribute() {},
  };
  nodes['#contact-message'] = form;
  const values = {name: 'Example Visitor', email: 'visitor@example.com', service: 'Power BI development', message: 'Private project details', _gotcha: ''};
  const requests = [];
  const window = {DELLWOOD_CONFIG: {formspreeEndpoint: endpoint}, location: {}};
  const document = {querySelector: name => nodes[name], querySelectorAll: selector => selector === '[data-service]' ? [serviceLink] : [],
    dispatchEvent: event => events.push(event.type)};
  const context = {window, document, navigator: {userAgent: 'iPhone'}, AbortController,
    CustomEvent: class { constructor(type) { this.type = type; } },
    FormData: class { *[Symbol.iterator]() { yield* Object.entries(values); } },
    setTimeout: () => 1, clearTimeout() {},
    fetch: async (...args) => { requests.push(args); return fetchImpl(...args); },
  };
  vm.runInNewContext(source, context);
  const submit = channel => listeners.submit({preventDefault() {}, submitter: {value: channel}});
  return {context, form, email, buttons, feedback, events, requests, submit, listeners, nodes};
}

test('project and service links preselect the contact form without sending an inquiry', () => {
  const s = setup();
  const projectService = s.nodes['#project-service'];
  assert.equal(projectService.disabled, false);
  s.listeners.serviceLink();
  assert.equal(s.form.elements.service.value, 'Full stack web development');
  s.listeners.projectContinue();
  assert.equal(s.form.elements.service.value, 'Full stack web development');
  projectService.value = 'CRM & ERP integration';
  s.listeners.projectContinue();
  assert.equal(s.form.elements.service.value, 'CRM & ERP integration');
  assert.equal(s.requests.length, 0);
});

test('unconfigured form preserves email/SMS and hides direct submission', async () => {
  const s = setup();
  assert.equal(s.buttons[0].hidden, true);
  assert.equal(s.buttons[0].disabled, true);
  await s.submit('email');
  assert.match(s.context.window.location.href, /^mailto:hello@dellwooddigital.com\?/);
  assert.equal(s.requests.length, 0);
  await s.submit('sms');
  assert.match(s.context.window.location.href, /^sms:\+16785512218&body=/);
});

test('successful direct inquiry resets only after provider success', async () => {
  const s = setup({endpoint: 'https://formspree.io/f/example'});
  assert.equal(s.buttons[0].hidden, false);
  assert.equal(s.email.disabled, false);
  await s.submit('web');
  assert.equal(s.requests.length, 1);
  assert.equal(s.requests[0][0], 'https://formspree.io/f/example');
  assert.equal(JSON.parse(s.requests[0][1].body).email, 'visitor@example.com');
  assert.equal(s.form.didReset, true);
  assert.match(s.feedback.textContent, /submitted successfully/);
  assert.deepEqual(s.events, ['dellwood:inquiry-sent']);
  assert(s.buttons.every(button => !button.disabled));
});

for (const [name, fetchImpl] of [
  ['provider rejection', async () => ({ok: false})],
  ['network error', async () => { throw new Error('offline'); }],
  ['timeout', async () => { throw new DOMException('aborted', 'AbortError'); }],
]) {
  test(name + ' preserves the inquiry and offers contact alternatives', async () => {
    const s = setup({endpoint: 'https://formspree.io/f/example', fetchImpl});
    await s.submit('web');
    assert.equal(s.form.didReset, undefined);
    assert.match(s.feedback.textContent, /could not confirm/);
    assert.deepEqual(s.events, []);
    assert(s.buttons.every(button => !button.disabled));
  });
}

test('duplicate submission is suppressed while sending', async () => {
  let finish;
  const s = setup({endpoint: 'https://formspree.io/f/example', fetchImpl: () => new Promise(resolve => finish = resolve)});
  const first = s.submit('web');
  await s.submit('web');
  assert.equal(s.requests.length, 1);
  finish({ok: true});
  await first;
});

test('invalid input and unsupported endpoints never send', async () => {
  const invalid = setup({endpoint: 'https://formspree.io/f/example', valid: false});
  await invalid.submit('web');
  assert.equal(invalid.requests.length, 0);
  const bad = setup({endpoint: 'https://other.example/collect'});
  await bad.submit('web');
  assert.equal(bad.requests.length, 0);
});

test('switching to SMS removes the direct-submit email requirement', () => {
  const s = setup({endpoint: 'https://formspree.io/f/example'});
  s.listeners.click({target: {closest: () => ({value: 'web'})}});
  assert.equal(s.email.required, true);
  s.listeners.click({target: {closest: () => ({value: 'sms'})}});
  assert.equal(s.email.required, false);
});
