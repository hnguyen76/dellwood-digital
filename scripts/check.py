"""Validate generated pages, local links, asset integrity and sitemap coverage."""
import base64
import hashlib
from html.parser import HTMLParser
from pathlib import Path
import re
import sys
from urllib.parse import unquote, urlsplit
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]


class Page(HTMLParser):
    def __init__(self, source):
        super().__init__()
        self.elements = []
        self.ids = []
        self.feed(source)

    def handle_starttag(self, tag, attributes):
        attributes = dict(attributes)
        self.elements.append((tag, attributes))
        if 'id' in attributes:
            self.ids.append(attributes['id'])


def check(root=ROOT):
    root = Path(root).resolve()
    paths = [root / 'index.html', root / 'portfolio.html', root / 'privacy.html', root / '404.html', *sorted((root / 'projects').glob('*.html'))]
    errors = []
    pages = {path: Page(path.read_text()) for path in paths}
    for path, page in pages.items():
        label = path.relative_to(root).as_posix()
        if len(page.ids) != len(set(page.ids)):
            errors.append(f'{label}: duplicate IDs')
        if sum(tag == 'h1' for tag, _ in page.elements) != 1:
            errors.append(f'{label}: expected one h1')
        expected_canonical = 'https://dellwooddigital.com/' + ('' if label == 'index.html' else label)
        if label != '404.html' and not any(tag == 'link' and a.get('rel') == 'canonical' and a.get('href') == expected_canonical for tag, a in page.elements):
            errors.append(f'{label}: incorrect canonical URL')
        for tag, attributes in page.elements:
            for key in ['href', 'src']:
                ref = attributes.get(key)
                if not ref:
                    continue
                url = urlsplit(ref)
                if url.scheme or url.netloc:
                    continue
                target = ((root / unquote(url.path).lstrip('/')) if url.path.startswith('/') else (path.parent / unquote(url.path))).resolve() if url.path else path
                if not target.is_relative_to(root):
                    errors.append(f'{label}: path escapes site root: {ref}')
                    continue
                if target.is_dir():
                    target /= 'index.html'
                if not target.is_file():
                    errors.append(f'{label}: missing target {ref}')
                    continue
                if url.fragment and target in pages and unquote(url.fragment) not in pages[target].ids:
                    errors.append(f'{label}: missing anchor {ref}')
                if attributes.get('integrity'):
                    algorithm, wanted = attributes['integrity'].split('-', 1)
                    actual = base64.b64encode(hashlib.new(algorithm, target.read_bytes()).digest()).decode()
                    if wanted != actual:
                        errors.append(f'{label}: integrity mismatch {ref}')
                if '/assets/' in ref and target.suffix in {'.js', '.css'}:
                    if not attributes.get('integrity'):
                        errors.append(f'{label}: missing SRI {ref}')
                    digest = hashlib.sha256(target.read_bytes()).hexdigest()[:12]
                    if f'.{digest}.' not in target.name:
                        errors.append(f'{label}: incorrect content version {ref}')
            if tag == 'img' and not all(attributes.get(key) for key in ['width', 'height']):
                errors.append(f'{label}: image dimensions missing')
        source = path.read_text()
        for script in re.findall(r'<script>([\s\S]*?)</script>', source):
            digest = base64.b64encode(hashlib.sha256(script.encode()).digest()).decode()
            if 'sha256-' + digest not in source:
                errors.append(f'{label}: inline script missing CSP hash')
    urls = [node.text for node in ET.parse(root / 'sitemap.xml').iter('{http://www.sitemaps.org/schemas/sitemap/0.9}loc')]
    expected = {'https://dellwooddigital.com/' + ('' if p.name == 'index.html' else p.relative_to(root).as_posix()) for p in paths if p.name != '404.html'}
    if len(urls) != len(set(urls)) or set(urls) != expected:
        errors.append('Sitemap does not match public pages')
    if 'Sitemap: https://dellwooddigital.com/sitemap.xml' not in (root / 'robots.txt').read_text():
        errors.append('robots.txt sitemap declaration missing')
    return errors


if __name__ == '__main__':
    errors = check()
    if errors:
        print('\n'.join(errors), file=sys.stderr)
        raise SystemExit(1)
    print('Passed: page structure, links, anchors, asset versions, SRI, inline CSP and sitemap.')
