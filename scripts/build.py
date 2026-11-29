"""Rebuild public pages and versioned assets using only Python's standard library."""
import argparse
import base64
import hashlib
import html
import json
from pathlib import Path
import re
import tempfile
from xml.sax.saxutils import escape

ROOT = Path(__file__).resolve().parents[1]
BASE = 'https://dellwooddigital.com'


def configuration():
    config = json.loads((ROOT / 'site.config.json').read_text())
    if set(config) != {'formspreeEndpoint', 'ga4MeasurementId'}:
        raise ValueError('site.config.json must contain only the two documented public settings')
    endpoint, measurement = config['formspreeEndpoint'], config['ga4MeasurementId']
    if not isinstance(endpoint, str) or (endpoint and not re.fullmatch(r'https://formspree\.io/f/[a-zA-Z0-9]+', endpoint)):
        raise ValueError('Use an HTTPS Formspree /f/ endpoint or an empty string')
    if not isinstance(measurement, str) or (measurement and not re.fullmatch(r'G-[A-Z0-9]+', measurement)):
        raise ValueError('Use a GA4 G- measurement ID or an empty string')
    return config


def build(output):
    output = Path(output)
    output.mkdir(parents=True, exist_ok=True)
    config = configuration()
    # Keep images, icons and prior versioned assets available for cached pages.
    files = {p.relative_to(ROOT).as_posix(): p.read_bytes() for p in (ROOT / 'assets').rglob('*') if p.is_file()}
    for name in ['robots.txt', 'CNAME', '.nojekyll']:
        files[name] = (ROOT / name).read_bytes()
    assets = {}
    sources = {p.name: p.read_text().replace('\r\n', '\n').encode() for p in ROOT.glob('*') if p.suffix in {'.css', '.js'}}
    sources['site-config.js'] = ('window.DELLWOOD_CONFIG = Object.freeze(' + json.dumps(config, separators=(',', ':')) + ');\n').encode()
    for name, data in sorted(sources.items()):
        stem, ext = name.rsplit('.', 1)
        digest = hashlib.sha256(data).hexdigest()[:12]
        url = f'/assets/{stem}.{digest}.{ext}'
        integrity = 'sha384-' + base64.b64encode(hashlib.sha384(data).digest()).decode()
        assets[name] = (url, integrity)
        files[url.lstrip('/')] = data

    def asset_tag(name):
        url, integrity = assets[name]
        return f'<script defer src="{url}" integrity="{integrity}" crossorigin="anonymous"></script>'

    integrations = ''.join(asset_tag(name) for name in ['site-config.js', 'analytics.js'])
    projects = json.loads((ROOT / 'src/projects.json').read_text())
    slugs = [project['slug'] for project in projects]
    if len(set(slugs)) != len(slugs):
        raise ValueError('Duplicate project slug')
    for slug in slugs:
        if not re.fullmatch(r'[a-z0-9-]+', slug) or not (ROOT / 'src/pages/projects' / f'{slug}.html').exists():
            raise ValueError(f'Missing project template: {slug}')
    partials = {p.stem: p.read_text().strip() for p in (ROOT / 'src/partials').glob('*.html')}
    partials.update({
        'featured': ''.join(p['card'] for p in projects if p['featured']),
        'catalog': ''.join(p['card'] for p in projects),
        'integration-head': integrations,
        'form-privacy': ('<p>The direct inquiry form is enabled. It sends your name, email, selected service and message to Formspree for delivery and processing. See <a href="https://formspree.io/legal/privacy-policy/" target="_blank" rel="noopener noreferrer">Formspree’s privacy policy</a>.</p>' if config['formspreeEndpoint'] else '<p>Direct form submission through Formspree is not currently enabled. Use the email, text or chat contact options.</p>'),
        'analytics-privacy': ('<p>Google Analytics 4 is available only after you choose Accept analytics. You can decline or change your choice using Analytics preferences in the footer. We store that choice in your browser. Accepted analytics may use Google Analytics cookies. We honor Do Not Track and Global Privacy Control by keeping analytics off. See <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Google’s privacy policy</a>.</p>' if config['ga4MeasurementId'] else '<p>Google Analytics is not currently enabled. No Google Analytics tag is loaded by this website.</p>'),
    })
    for template in sorted((ROOT / 'src/pages').rglob('*.html')):
        page = template.read_text()
        for key, value in partials.items():
            page = page.replace('{{' + key + '}}', value)
        if '{{' in page:
            raise ValueError(f'Unresolved template marker: {template}')
        # Existing public asset references become references to current source bytes.
        def version_tag(match):
            tag = match.group()
            ref = re.search(r'(?:src|href)="/?assets/([^"/]+)\.[a-f0-9]{12}\.(css|js)"', tag)
            if not ref:
                return tag
            name = ref[1] + '.' + ref[2]
            url, integrity = assets[name]
            tag = re.sub(r'((?:src|href)=")[^"]+"', lambda m: m[1] + url + '"', tag, count=1)
            tag = re.sub(r' integrity="[^"]*"', '', tag)
            tag = re.sub(r' crossorigin="[^"]*"', '', tag)
            if tag.startswith('<script') and ' defer' not in tag:
                tag = tag.replace('<script ', '<script defer ', 1)
            return tag[:-1] + f' integrity="{integrity}" crossorigin="anonymous">'
        page = re.sub(r'<(?:script|link)\b[^>]*>', version_tag, page)
        def policy(match):
            content = html.unescape(match[1])
            if config['formspreeEndpoint']:
                content = content.replace('connect-src ', 'connect-src https://formspree.io ')
            if config['ga4MeasurementId']:
                content = content.replace('script-src ', 'script-src https://www.googletagmanager.com ')
                content = content.replace('connect-src ', 'connect-src https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com ')
                content = content.replace('img-src ', 'img-src https://*.google-analytics.com https://www.googletagmanager.com ')
            return 'http-equiv="Content-Security-Policy" content="' + html.escape(content, quote=True) + '"'
        page = re.sub(r'http-equiv="Content-Security-Policy" content="([^"]*)"', policy, page)
        files[template.relative_to(ROOT / 'src/pages').as_posix()] = page.encode()
    urls = [BASE + ('/' if name == 'index.html' else '/' + name) for name in sorted(files) if name.endswith('.html') and name != '404.html']
    files['sitemap.xml'] = ('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'  <url><loc>{escape(url)}</loc></url>\n' for url in urls) + '</urlset>\n').encode()
    for name, data in files.items():
        path = output / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(data)
    return files


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='Fail if tracked generated output is stale')
    parser.add_argument('--output', type=Path, default=ROOT, help='Output directory, default: repository root')
    args = parser.parse_args()
    if args.check:
        with tempfile.TemporaryDirectory() as temp:
            files = build(temp)
            stale = [name for name, data in files.items() if not (ROOT / name).exists() or (ROOT / name).read_bytes() != data]
        if stale:
            raise SystemExit('Run python3 scripts/build.py; stale output: ' + ', '.join(stale))
        print(f'Generated output is current ({len(files)} files).')
    else:
        files = build(args.output)
        print(f'Built {len(files)} files into {args.output}.')
