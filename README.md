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
