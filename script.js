document.querySelectorAll('[data-service]').forEach(link => link.addEventListener('click', () => {
  document.querySelector('[name="service"]').value = link.dataset.service;
}));

function createContactUrl(channel, values, userAgent = '') {
  const body = `Hello Dellwood Digital,\n\nMy name is ${values.name}.\nService: ${values.service}\n\n${values.message}`;
  if (channel === 'email') {
    return `mailto:hello@dellwooddigital.com?subject=${encodeURIComponent(`Project inquiry: ${values.service}`)}&body=${encodeURIComponent(body)}`;
  }
  const separator = /iPad|iPhone|iPod/i.test(userAgent) ? '&' : '?';
  return `sms:+16785512218${separator}body=${encodeURIComponent(body)}`;
}

document.querySelector('#contact-message').addEventListener('submit', event => {
  event.preventDefault();
  const values = Object.fromEntries(new FormData(event.target));
  const channel = event.submitter?.value || 'sms';
  window.location.href = createContactUrl(channel, values, navigator.userAgent);
  document.querySelector('#feedback').textContent = channel === 'email'
    ? 'Continue in your email app to review and send. You can also email hello@dellwooddigital.com directly.'
    : 'Continue in your messaging app to review and send. You can also text 678-551-2218 directly.';
});
