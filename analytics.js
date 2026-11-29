(() => {
  const id = window.DELLWOOD_CONFIG?.ga4MeasurementId || '';
  if (!/^G-[A-Z0-9]+$/.test(id)) return;
  const key = 'dellwood-analytics-consent';
  let consent = null;
  try { consent = localStorage.getItem(key); } catch { /* Storage may be blocked. */ }
  if (!['accepted', 'declined'].includes(consent)) consent = null;
  const blocked = navigator.globalPrivacyControl === true || navigator.doNotTrack === '1';
  let started = false;
  let active = consent === 'accepted' && !blocked;
  const safeLocation = location.origin + location.pathname;
  const safeReferrer = (() => { try { return new URL(document.referrer).origin + '/'; } catch { return ''; } })();
  function start() {
    if (started || !active) return;
    started = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', {analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied'});
    window.gtag('js', new Date());
    const config = {send_page_view: false, page_location: safeLocation, page_referrer: safeReferrer, allow_google_signals: false, allow_ad_personalization_signals: false};
    // Retain campaign attribution while omitting URL queries and form data from events.
    const query = new URLSearchParams(location.search);
    for (const [param, field] of [['utm_source', 'campaign_source'], ['utm_medium', 'campaign_medium'], ['utm_campaign', 'campaign_name']]) {
      const value = query.get(param);
      if (value && /^[a-zA-Z0-9_-]{1,80}$/.test(value)) config[field] = value;
    }
    window.gtag('config', id, config);
    window.gtag('event', 'page_view', {page_location: safeLocation, page_referrer: safeReferrer});
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
    document.head.append(tag);
  }
  function track(name, params = {}) {
    if (active && started) window.gtag('event', name, {page_location: safeLocation, ...params});
  }
  const panel = document.createElement('section');
  panel.className = 'analytics-panel';
  panel.setAttribute('aria-label', 'Analytics preferences');
  panel.hidden = consent !== null || blocked;
  panel.innerHTML = '<p>Allow anonymous usage statistics to help improve this website? Analytics loads only if you accept. <a href="/privacy.html">Privacy details</a>.</p><div><button type="button" data-consent="accepted">Accept analytics</button><button type="button" data-consent="declined">Decline</button></div>';
  document.body.append(panel);
  let opener = null;
  document.querySelectorAll('.analytics-preferences').forEach(button => {
    button.hidden = false;
    button.addEventListener('click', () => {
      opener = button;
      panel.hidden = false;
      panel.querySelector('button').focus();
    });
  });
  panel.addEventListener('click', event => {
    const button = event.target.closest('[data-consent]');
    if (!button) return;
    consent = button.dataset.consent;
    try { localStorage.setItem(key, consent); } catch { /* Keep the choice for this page. */ }
    panel.hidden = true;
    active = consent === 'accepted' && !blocked;
    if (!active && started) {
      // Stop this document before another automatic GA event can fire.
      window['ga-disable-' + id] = true;
      location.reload();
      return;
    }
    start();
    opener?.focus();
  });
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link) return;
    const href = link.getAttribute('href');
    if (href.startsWith('tel:')) track('contact_click', {contact_method: 'phone'});
    else if (href.startsWith('mailto:')) track('contact_click', {contact_method: 'email'});
    else if (href.startsWith('sms:')) track('contact_click', {contact_method: 'sms'});
    else {
      const url = new URL(link.href, location.href);
      if (url.origin === location.origin && /^\/projects\/[a-z0-9-]+\.html$/.test(url.pathname)) {
        track('select_content', {content_type: 'project', item_id: url.pathname});
      }
    }
  });
  document.addEventListener('dellwood:inquiry-sent', () => track('generate_lead', {contact_method: 'web_form'}));
  document.querySelector('#contact-message')?.addEventListener('submit', event => {
    const method = event.submitter?.value;
    if (method === 'email' || method === 'sms') track('contact_click', {contact_method: method});
  });
  start();
})();
