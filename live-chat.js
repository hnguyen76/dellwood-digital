(() => {
  if (document.querySelector('#dellwood-tawk-loader')) return;
  window.Tawk_API = window.Tawk_API || {};
  window.Tawk_LoadStart = new Date();

  const previousLoad = window.Tawk_API.onLoad;
  window.Tawk_API.onLoad = function () {
    // Keep SMS/email available if the provider fails to load. Once live chat
    // is ready, show only the provider's launcher to avoid duplicate controls.
    document.querySelector('.dw-contact-widget')?.remove();
    if (typeof previousLoad === 'function') previousLoad.apply(this, arguments);
  };

  const script = document.createElement('script');
  script.id = 'dellwood-tawk-loader';
  script.async = true;
  script.src = 'https://embed.tawk.to/6b0b5d36fb23f33cbb5dd572/1k8i687o0';
  script.charset = 'UTF-8';
  script.setAttribute('crossorigin', '*');
  document.head.appendChild(script);
})();
