function createContactUrl(channel, values, userAgent = '') {
  const body = `Hello Dellwood Digital,\n\nMy name is ${values.name}.\nService: ${values.service}\n\n${values.message}`;
  if (channel === 'email') {
    return `mailto:hello@dellwooddigital.com?subject=${encodeURIComponent(`Project inquiry: ${values.service}`)}&body=${encodeURIComponent(body)}`;
  }
  const separator = /iPad|iPhone|iPod/i.test(userAgent) ? '&' : '?';
  return `sms:+16785512218${separator}body=${encodeURIComponent(body)}`;
}

(() => {
  const form = document.querySelector('#contact-message');
  if (!form) return;

  const service = form.elements.service;
  document.querySelectorAll('[data-service]').forEach(link => link.addEventListener('click', () => {
    service.value = link.dataset.service;
  }));

  const projectService = document.querySelector('#project-service');
  if (projectService) {
    projectService.disabled = false;
    document.querySelector('#project-continue').addEventListener('click', () => {
      if (projectService.value) service.value = projectService.value;
    });
  }

  const endpoint = window.DELLWOOD_CONFIG?.formspreeEndpoint || '';
  const enabled = /^https:\/\/formspree\.io\/f\/[a-zA-Z0-9]+$/.test(endpoint);
  const feedback = document.querySelector('#feedback');
  const direct = form.querySelector('.direct-submit');
  const email = form.elements.email;
  let sending = false;
  form.querySelectorAll('button[type="submit"]').forEach(button => button.disabled = false);
  direct.disabled = !enabled;
  if (enabled) {
    direct.hidden = false;
    email.disabled = false;
    document.querySelector('#reply-email-field').hidden = false;
    document.querySelector('#direct-form-note').hidden = false;
    document.querySelector('#contact-intro').textContent = 'Send your project inquiry here, or contact us by text or email.';
  }
  // Email is required only for direct submission; SMS/email-app options keep working.
  form.addEventListener('click', event => {
    const button = event.target.closest('button[type="submit"]');
    if (button) {
      email.required = button.value === 'web';
      email.disabled = !enabled || button.value !== 'web';
    }
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (sending) return;
    const channel = event.submitter?.value || (enabled ? 'web' : 'sms');
    const values = Object.fromEntries(new FormData(form));
    if (channel !== 'web') {
      email.disabled = !enabled;
      window.location.href = createContactUrl(channel, values, navigator.userAgent);
      feedback.textContent = channel === 'email'
        ? 'Continue in your email app to review and send. You can also email hello@dellwooddigital.com directly.'
        : 'Continue in your messaging app to review and send. You can also text 678-551-2218 directly.';
      return;
    }
    if (!enabled) return;
    email.required = true;
    if (!form.reportValidity()) return;
    sending = true;
    form.setAttribute('aria-busy', 'true');
    const buttons = [...form.querySelectorAll('button[type="submit"]')];
    buttons.forEach(button => button.disabled = true);
    feedback.textContent = 'Sending your inquiry…';
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch(endpoint, {
        method: 'POST', headers: {'Accept': 'application/json', 'Content-Type': 'application/json'},
        body: JSON.stringify({name: values.name, email: values.email, service: values.service, message: values.message, _gotcha: values._gotcha || ''}),
        signal: controller.signal,
      });
      if (!response.ok) throw new Error('Submission failed');
      form.reset();
      email.required = false;
      feedback.textContent = 'Thank you—your inquiry was submitted successfully. We’ll reply to the email address you provided.';
      document.dispatchEvent(new CustomEvent('dellwood:inquiry-sent'));
    } catch {
      feedback.textContent = 'We could not confirm that your inquiry was sent. Your message is still here. Please try again, email hello@dellwooddigital.com, or text 678-551-2218.';
    } finally {
      clearTimeout(timeout);
      sending = false;
      form.removeAttribute('aria-busy');
      buttons.forEach(button => button.disabled = false);
      feedback.focus();
    }
  });
})();
