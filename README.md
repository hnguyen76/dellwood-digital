# Dellwood Digital

Business marketing website for Power BI development, full stack web development, CRM and ERP integration, and custom software.

## Hosting

Static HTML, CSS and JavaScript. GitHub Pages publishes the root of the main branch.

Contact actions open the visitor's SMS or email app; there is no server-side message delivery.

Live website: https://dellwooddigital.com/

Custom domain registered with Spaceship. GitHub Pages enforces HTTPS.

Google Business Profile: https://maps.app.goo.gl/AbLF3cds9xkMJNgp6

The page uses a Content Security Policy and SHA-384 resource integrity checks. Recalculate the matching integrity value in index.html whenever style.css or script.js changes, using LF-normalized file bytes.

robots.txt and sitemap.xml are published. Search Console ownership verification and sitemap submission still require the owner account.


## Portfolio

`portfolio.html` catalogs 26 case studies in `projects/`. The five business examples use anonymized, adapted images; Daily Operations and Investor Flash use explicitly labeled illustrative reconstructions. Public analytics repositories are independent portfolio projects. No private source repositories or original client screenshots are included.

Portfolio CSS and JavaScript are served from content-versioned files in `assets/` with integrity hashes. Update URLs and integrity attributes when changing the source files `portfolio.css` or `portfolio.js`. Extend sitemap.xml when adding case studies.


## Floating contact panel

A self-contained Message us panel is loaded on every page. It opens the visitor's SMS or email app; it is not a real-time chat service. No messages are stored by this static site. Source: contact-widget.css and contact-widget.js. Production files use content-versioned paths and integrity hashes.

To activate live chat, obtain the site owner's Tawk.to Property/Widget ID or embed snippet from Administration > Chat Widget. Review the vendor resources required by the Content Security Policy before integrating; do not broadly disable the policy. Never put dashboard credentials or private API keys in the site.


## Live chat

Tawk.to live chat is enabled on all pages via live-chat.js and its versioned asset. The loader uses the owner-provided public widget ID. Once the Tawk API reports loaded, the SMS/email fallback panel is removed to avoid duplicate launchers. If Tawk is blocked, the fallback remains available. The CSP allows Tawk HTTPS and WebSocket resources; inline styles are allowed for the vendor widget, while inline executable scripts and eval remain blocked.

Chat availability and replies are managed from the owner's Tawk.to dashboard or mobile app. No private account credentials are stored in this repository.


## Navigation and portfolio search

All pages include desktop/mobile navigation and a skip-to-content link. Mobile navigation uses native details with Escape/outside-click dismissal in navigation.js. The project catalog search combines keywords with category filters; full technology keywords are in data-keywords attributes. Update content-versioned assets and their integrity hashes when changing navigation or portfolio source files.
