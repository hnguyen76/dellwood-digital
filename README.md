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

Versioned asset names use the first 12 hex characters of the SHA-256 of the LF-normalized source file. Keep each root source file identical to the asset the pages load.


## Images

Portfolio previews are WebP: `assets/portfolio/<name>.webp` (full size, used on project pages) and `<name>-card.webp` (800px wide, used on cards). Keep new images under roughly 150 KB.

The header uses `dellwood-digital-logo-200.png`, a transparent version of the logo. `dellwood-digital-logo.png` (512px) is the structured-data logo, `apple-touch-icon.png` is the 180px home-screen icon, and `og-image.png` (1200×630) is the link preview image on every page.


## Floating contact panel

Every page uses one compact 48px branded chat launcher. SMS and email contact options appear if live chat cannot connect. The old Message us widget and its files have been removed.

The owner-provided Tawk.to widget is configured. Never put dashboard credentials or private API keys in the site.


## Live chat

Tawk.to live chat is enabled on all pages via live-chat.js, live-chat.css and their versioned assets. The provider loads only when a visitor clicks the custom launcher. Opening chat hides the launcher; minimizing chat hides the provider widget and restores the launcher, preventing overlapping buttons. Connection failures expose compact SMS/email contact options. The CSP allows Tawk HTTPS and WebSocket resources; inline styles are allowed for the vendor widget, while inline executable scripts and eval remain blocked.

Chat availability and replies are managed from the owner's Tawk.to dashboard or mobile app. No private account credentials are stored in this repository.


## Navigation and portfolio search

All pages include desktop/mobile navigation and a skip-to-content link. Mobile navigation uses native details with Escape/outside-click dismissal in navigation.js. The project catalog search combines keywords with category filters; full technology keywords are in data-keywords attributes. Update content-versioned assets and their integrity hashes when changing navigation or portfolio source files.
