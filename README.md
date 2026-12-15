# Dellwood Digital

Business website for Power BI development, websites, CRM/ERP integration and custom software. Live at https://dellwooddigital.com/. GitHub Pages serves the repository root from `main`; no application server or production package install is needed.

## Edit, build and verify

Requirements: Python 3.10+ for the build and checks; Node.js 22+ for interaction tests. No third-party packages are required.

```sh
python3 scripts/build.py
python3 scripts/build.py --check
python3 scripts/check.py
python3 -m unittest discover -s tests -p 'test_*.py'
node --test tests/*.test.cjs
```

Edit source files, run the build, review the generated diff, and commit both source and generated output. Do not edit generated root HTML or versioned assets directly. To create a separate, complete static preview folder:

```sh
python3 scripts/build.py --output /tmp/dellwood-preview
python3 -m http.server 3000 --bind 0.0.0.0 --directory /tmp/dellwood-preview
```

The GitHub Actions workflow runs build freshness, links, anchors, asset hashes, sitemap and interaction checks on pushes and pull requests. GitHub Pages retains its existing branch-based deployment; this validation workflow does not gate that automatic deployment. Use pull requests and make the validation check required in repository rules to enforce review before changes reach `main`.

## Source layout

- `src/pages/`: public page templates, including the 26 case studies, privacy page and custom 404.
- `src/partials/`: shared header and footer. Internal shared links are root-relative.
- `src/projects.json`: project-card content, catalog order and featured-project flags. A new entry requires a matching project template.
- Root CSS/JS files: editable asset sources. `about-faq.css` is now included as source as well.
- `site.config.json`: the two public integration settings; never add credentials here.
- `scripts/build.py`: generates pages, SHA-256 versioned CSS/JS filenames, SHA-384 integrity attributes, optional provider CSP permissions, public config JS and sitemap.
- `scripts/check.py`: checks generated public pages and their local dependencies.

The generator was reconstructed from the already-public website; no private repositories, client source, original screenshots or private build scripts were imported. It replaces the earlier dependency on a build script outside this repo. Shared page edits now live here and can be reproduced from a clean checkout.

Old versioned assets are retained so visitors with cached HTML can still load them. A root CSS/JS source must match the current version the generated pages load. LF-normalized bytes are used for hashes. Executable inline scripts require an exact CSP hash; the custom 404 redirect has one.

## Contact form: activation pending

Email and SMS contact options are active. They open the visitor's own app, where the visitor reviews and sends the message. Tawk.to remains available separately.

The direct inquiry form is implemented but disabled until the owner supplies a real Formspree endpoint. To activate it:

1. Create a form in the owner's Formspree account, choose the recipient address and complete its verification. Review plan limits and spam settings. Domain restrictions should allow `dellwooddigital.com` and `www.dellwooddigital.com`.
2. Copy its public endpoint, such as `https://formspree.io/f/FORM_ID`, into `formspreeEndpoint` in `site.config.json`. Use the real ID; no API key or dashboard password belongs in the repo.
3. Run the build and checks, then deploy the generated output.
4. Send a real test inquiry from the live website and confirm receipt in the recipient inbox and Formspree dashboard. Automated tests mock responses and do not establish real delivery.

Activation reveals a reply-email field and Send project inquiry button. Success is shown only after an HTTP success response; failure preserves the message, offers email/SMS alternatives and permits retry. The form includes a honeypot, input limits, duplicate-submit protection and a 20-second timeout. Provider acceptance is not a guarantee of inbox delivery.

Official AJAX integration: https://help.formspree.io/articles/building-your-form/submit-forms-with-javascript-ajax/

## Analytics: activation pending

GA4 is prepared but disabled until a real measurement ID is supplied. No GA tag or analytics consent panel appears while the ID is empty.

1. Create a GA4 web data stream for `https://dellwooddigital.com/` in the owner's Google Analytics account.
2. Disable Enhanced Measurement for that stream. This implementation sends explicit events, sanitizes page URLs and avoids collecting form values; automatic events should not bypass those controls.
3. Set the public `ga4MeasurementId` to the real `G-...` ID in `site.config.json`, rebuild, verify and deploy.
4. Accept analytics on a test visit and confirm events in GA4 Realtime. Declining should make no GA requests. Use footer Analytics preferences to change the choice. Do Not Track and Global Privacy Control keep analytics off.
5. Mark `generate_lead` as a key event if desired. `contact_click` measures an intent to call/email/text; it does not confirm a sent message or completed call.

Events: `page_view`, `select_content` (project selection), `contact_click` (phone/email/SMS), and `generate_lead` (successful direct inquiry). Names, email addresses and message bodies are not event parameters. URL queries/fragments are excluded from page-location data; referrers are reduced to their origin. Advertising features are disabled. Visitors must accept before the tag loads; their choice is stored locally.

After updating the Google Business Profile website URL, use a campaign link for attribution if desired:
`https://dellwooddigital.com/?utm_source=google&utm_medium=organic&utm_campaign=gbp`

GA4 configuration reference: https://developers.google.com/analytics/devguides/collection/ga4/reference/config

## Domain, Google Maps and 404s

The domain is registered with Spaceship. GitHub Pages enforces HTTPS. Preserve `CNAME` and `.nojekyll`.

Google Business Profile: https://maps.app.goo.gl/AbLF3cds9xkMJNgp6

The profile website URL should be `https://dellwooddigital.com/` (or the campaign URL above), without `/%23`. The custom 404 recovers `/%23` and `/%23/` in JavaScript by redirecting to `/`, preserving any query and actual fragment. Other missing paths retain a page-not-found message and homepage link. Without JavaScript, the homepage link remains available. GitHub Pages still returns HTTP 404 for the malformed request before the client redirect; correcting the Maps URL remains the preferred fix.

## Search and content

Search Console ownership is verified by the `google-site-verification` meta tag in the homepage template. Keep it. The sitemap has already been submitted; the build now includes all indexable page templates automatically and excludes `404.html`. Indexing status must be checked in the owner's Search Console account.

The portfolio contains anonymized business examples and independent public projects. Daily Operations and Investor Flash are labeled illustrative reconstructions. Preserve these disclosures. Do not invent client endorsements, measured savings or performance claims. Featured case studies describe supported capabilities and business value without presenting unverified numerical results.

## Images and branding

Portfolio previews use WebP under `assets/portfolio/`; card versions are 800px wide. Keep new images under roughly 150 KB and include dimensions and appropriate alt text.

The header logo is an inline SVG mark (same D and gold bars as `favicon.svg`) beside a Manrope wordmark, set in `src/partials/header.html` and styled by `.logo-*` in `style.css`. `dellwood-digital-logo-200.png` is kept for cached pages. The 512px logo is used in structured data, `apple-touch-icon.png` is the 180px home-screen icon, and `og-image.png` is the 1200×630 link-preview image.

## Live chat and privacy

The owner-provided Tawk.to widget loads only after clicking the custom launcher. Opening chat hides that launcher; minimizing restores it. Connection failures show SMS/email alternatives. Replies and availability are managed through the owner's Tawk.to account. Never store dashboard credentials or private API keys in this repo.

`privacy.html` is generated with the actual enabled/disabled state of Formspree and GA4. Keep it accurate when changing providers or data handling. Contact messages are not written to local storage. Google Fonts and GitHub Pages remain external service dependencies.
