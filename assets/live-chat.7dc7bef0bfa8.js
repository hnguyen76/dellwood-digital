(() => {
  if (document.querySelector('#dw-chat-launcher')) return;
  // A single controller owns both the branded launcher and the provider.
  document.querySelector('.dw-contact-widget')?.remove();
  const root = document.createElement('div');
  root.className = 'dw-live-chat';
  root.innerHTML = `
    <button id="dw-chat-launcher" class="dw-chat-launcher" type="button" aria-label="Chat with Dellwood Digital" aria-haspopup="dialog" aria-expanded="false" title="Chat with Dellwood Digital">
      <svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4.5h12a2.5 2.5 0 0 1 2.5 2.5v8a2.5 2.5 0 0 1-2.5 2.5h-7l-4.5 3v-3H6A2.5 2.5 0 0 1 3.5 15V7A2.5 2.5 0 0 1 6 4.5Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M8 9h8M8 13h5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
      <span class="dw-chat-tooltip" aria-hidden="true">Chat with us</span>
    </button>
    <aside id="dw-chat-fallback" class="dw-chat-fallback" aria-label="Other ways to contact us" hidden>
      <button class="dw-chat-fallback-close" type="button" aria-label="Close contact options">Ã—</button>
      <p role="status">Chat is taking a little longer to connect. You can also reach us directly.</p>
      <a href="sms:+16785512218">Text 678-551-2218</a>
      <a href="mailto:hello@dellwooddigital.com">hello@dellwooddigital.com</a>
    </aside>`;
  document.body.appendChild(root);
  const launcher = root.querySelector('#dw-chat-launcher');
  const fallback = root.querySelector('#dw-chat-fallback');
  // The provider renders its footer in a separate frame; leave chat frames intact.
  function hideProviderFooter() {
    document.querySelectorAll('iframe[title="Visit tawk.to"]').forEach(frame => {
      if (frame.style.getPropertyValue('display') !== 'none' || frame.style.getPropertyPriority('display') !== 'important') {
        frame.style.setProperty('display', 'none', 'important');
      }
    });
  }
  const footerObserver = new MutationObserver(hideProviderFooter);
  footerObserver.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['title', 'style'] });
  hideProviderFooter();
  const api = window.Tawk_API = window.Tawk_API || {};
  let ready = typeof api.maximize === 'function';
  let loading = false;
  let wantsOpen = false;
  let timeout;

  function restoreLauncher() {
    launcher.hidden = false;
    launcher.disabled = false;
    launcher.removeAttribute('aria-busy');
    launcher.setAttribute('aria-expanded', 'false');
  }
  function openChat() {
    fallback.hidden = true;
    launcher.hidden = true;
    launcher.setAttribute('aria-expanded', 'true');
    api.showWidget();
    api.maximize();
  }
  function showContactOptions() {
    restoreLauncher();
    fallback.hidden = false;
  }
  api.onLoad = () => {
    ready = true;
    loading = false;
    clearTimeout(timeout);
    if (wantsOpen) openChat();
    else api.hideWidget();
  };
  api.onChatMaximized = () => {
    fallback.hidden = true;
    launcher.hidden = true;
    launcher.setAttribute('aria-expanded', 'true');
  };
  api.onChatMinimized = () => {
    wantsOpen = false;
    api.hideWidget();
    restoreLauncher();
    launcher.focus();
  };
  api.onChatHidden = restoreLauncher;

  launcher.addEventListener('click', () => {
    wantsOpen = true;
    if (ready) return openChat();
    if (loading) return showContactOptions();
    loading = true;
    launcher.disabled = true;
    launcher.setAttribute('aria-busy', 'true');
    window.Tawk_LoadStart = new Date();
    const script = document.createElement('script');
    script.id = 'dellwood-tawk-loader';
    script.async = true;
    script.src = 'https://embed.tawk.to/6b0b5d36fb23f33cbb5dd572/1k8i687o0';
    script.charset = 'UTF-8';
    script.setAttribute('crossorigin', '*');
    script.onerror = () => {
      loading = false;
      clearTimeout(timeout);
      script.remove();
      showContactOptions();
    };
    timeout = setTimeout(() => {
      if (!ready) showContactOptions();
    }, 15000);
    document.head.appendChild(script);
  });
  function closeOptions() {
    wantsOpen = false;
    fallback.hidden = true;
    launcher.focus();
  }
  root.querySelector('.dw-chat-fallback-close').addEventListener('click', closeOptions);
  root.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !fallback.hidden) closeOptions();
  });
  if (ready) api.hideWidget();
})();
