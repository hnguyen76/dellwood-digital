(() => {
  if (document.querySelector('#dw-message-launcher')) return;

  const container = document.createElement('div');
  container.className = 'dw-contact-widget';
  container.innerHTML = `
    <button id="dw-message-launcher" class="dw-message-launcher" type="button" aria-expanded="false" aria-controls="dw-message-panel">
      <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22"><path d="M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-8l-5 3v-3H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M7 9h10M7 13h7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
      <span>Message us</span>
    </button>
    <section id="dw-message-panel" class="dw-message-panel" role="dialog" aria-labelledby="dw-message-title" hidden>
      <div class="dw-message-heading"><div><span class="dw-message-brand">DELLWOOD DIGITAL</span><h2 id="dw-message-title">Let’s talk about your project</h2></div><button class="dw-message-close" type="button" aria-label="Close message panel">×</button></div>
      <div class="dw-message-content">
        <p class="dw-greeting">Hi! What would you like to build or improve?</p>
        <p class="dw-message-intro">Send us a text or email. We’ll reply through the channel you choose.</p>
        <form id="dw-message-form">
          <label for="dw-contact-name">Your name<input id="dw-contact-name" name="name" autocomplete="name" maxlength="100" required placeholder="Full name"></label>
          <label for="dw-contact-service">I’m interested in<select id="dw-contact-service" name="service"><option>Power BI development</option><option>Full stack web development</option><option>CRM &amp; ERP integration</option><option>Custom software development</option><option>Multiple services</option></select></label>
          <label for="dw-contact-body">Your message<textarea id="dw-contact-body" name="message" rows="3" maxlength="1500" required placeholder="Tell us about your project…"></textarea></label>
          <div class="dw-message-actions"><button type="submit" name="channel" value="sms" class="dw-send-sms">Text message</button><button type="submit" name="channel" value="email" class="dw-send-email">Email</button></div>
          <p class="dw-message-note">Opens your SMS or email app. Review your message and press send there. This panel is not a live chat.</p>
          <p id="dw-message-feedback" class="dw-message-note" role="status"></p>
        </form>
        <div class="dw-direct-contact"><a href="sms:+16785512218">678-551-2218</a><a href="mailto:hello@dellwooddigital.com">hello@dellwooddigital.com</a></div>
      </div>
    </section>`;
  document.body.appendChild(container);

  const launcher = container.querySelector('#dw-message-launcher');
  const panel = container.querySelector('#dw-message-panel');
  const closeButton = container.querySelector('.dw-message-close');
  const form = container.querySelector('#dw-message-form');

  function closePanel() {
    panel.hidden = true;
    launcher.setAttribute('aria-expanded', 'false');
    launcher.focus();
  }

  launcher.addEventListener('click', () => {
    if (!panel.hidden) return closePanel();
    panel.hidden = false;
    launcher.setAttribute('aria-expanded', 'true');
    container.querySelector('#dw-contact-name').focus();
  });
  closeButton.addEventListener('click', closePanel);
  container.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !panel.hidden) {
      event.preventDefault();
      closePanel();
    }
  });

  form.addEventListener('submit', event => {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(form));
    if (!values.name.trim() || !values.message.trim()) {
      container.querySelector('#dw-message-feedback').textContent = 'Please add your name and a short message.';
      return;
    }
    const channel = event.submitter?.value === 'email' ? 'email' : 'sms';
    const body = `Hello Dellwood Digital,\n\nMy name is ${values.name.trim()}.\nService: ${values.service}\n\n${values.message.trim()}`;
    const url = channel === 'email'
      ? `mailto:hello@dellwooddigital.com?subject=${encodeURIComponent(`Project inquiry: ${values.service}`)}&body=${encodeURIComponent(body)}`
      : `sms:+16785512218${/iPad|iPhone|iPod/i.test(navigator.userAgent) ? '&' : '?'}body=${encodeURIComponent(body)}`;
    container.querySelector('#dw-message-feedback').textContent = channel === 'email'
      ? 'Continue in your email app to review and send.'
      : 'Continue in your messaging app to review and send.';
    window.location.href = url;
  });
})();
