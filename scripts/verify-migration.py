"""Validate every built route against the migration inventory and local assets."""
import json
import re
import unicodedata
from functools import cache
from pathlib import Path
from urllib.parse import urlparse, unquote
from bs4 import BeautifulSoup

pages = json.loads(Path('reports/mdx-source.json').read_text(encoding='utf-8'))
migrated_count = len(pages)
known = {p['path'] for p in pages}
for mdx in Path('src/content/pages').rglob('*.mdx'):
    header = mdx.read_text(encoding='utf-8').split('---', 2)[1]
    data = {line.split(':', 1)[0]: json.loads(line.split(':', 1)[1].strip()) for line in header.splitlines() if ':' in line}
    if data['path'] not in known:
        pages.append(data)
def approved_brand(text):
    text = re.sub(r'(?<!\w)(?:[\u00c1\u00e1]|[Aa]\u0301)vila(?!\w)', lambda m: unicodedata.normalize('NFD', m.group()).replace('\u0301', ''), text, flags=re.IGNORECASE)
    text = re.sub(r'\bAvila Lojas\b', 'Avila E-Commerce', text, flags=re.IGNORECASE)
    names = {'mail': 'Mail', 'crm': 'CRM', 'erp': 'ERP', 'e-commerce': 'E-Commerce', 'cms': 'CMS', 'tms': 'TMS'}
    text = re.sub(r'\bAvila\s+(Mail|CRM|ERP|E-Commerce|CMS|TMS)\b', lambda m: names[m.group(1).lower()], text, flags=re.IGNORECASE)
    return re.sub(r'[ \t]*[\u2013\u2014][ \t]*', ', ', text)

def normalize(text):
    return ' '.join(approved_brand(text).replace('“', '"').replace('”', '"').replace('‘', "'").replace('’', "'").split())
failures, missing_links, checked_images = [], {}, set()
@cache
def image_exists(pathname):
    return (Path('dist') / unquote(pathname).lstrip('/')).is_file()
@cache
def link_exists(pathname):
    target = Path('dist') / unquote(pathname).lstrip('/')
    return target.is_file() or (target / 'index.html').is_file()
for page in pages:
    dest = Path('dist') / page['path'].lstrip('/') / 'index.html'
    if not dest.is_file():
        failures.append({'path': page['path'], 'error': 'Missing built page'})
        continue
    soup = BeautifulSoup(dest.read_text(encoding='utf-8'), 'lxml')
    canonical = soup.select_one('link[rel="canonical"]')
    if not soup.title or soup.title.get_text() != approved_brand(page['title']):
        failures.append({'path': page['path'], 'error': 'Title changed'})
    if not canonical or canonical.get('href') != page['canonical']:
        failures.append({'path': page['path'], 'error': 'Canonical changed'})
    if len(soup.select('main h1')) != 1:
        failures.append({'path': page['path'], 'error': f'Expected one h1, found {len(soup.select("main h1"))}'})
    if len(soup.select('.site-header')) != 1 or len(soup.select('.site-footer')) != 1:
        failures.append({'path': page['path'], 'error': 'Duplicate or missing site chrome'})
    for script in soup.select('script[type="application/ld+json"]'):
        try:
            json.loads(script.string or script.get_text())
        except ValueError:
            failures.append({'path': page['path'], 'error': 'Invalid structured data'})
    for image in soup.select('img[src]'):
        src = image['src']
        parsed = urlparse(src)
        if src.startswith('/') or parsed.netloc == 'avilaops.com':
            target = Path('dist') / unquote(parsed.path).lstrip('/')
            checked_images.add(str(target))
            if not image_exists(parsed.path):
                failures.append({'path': page['path'], 'error': f'Missing image: {src}'})
    for link in soup.select('a[href]'):
        parsed = urlparse(link['href'])
        if not parsed.path.startswith('/') or parsed.netloc or parsed.scheme:
            continue
        target = Path('dist') / unquote(parsed.path).lstrip('/')
        if not link_exists(parsed.path):
            missing_links.setdefault(parsed.path, []).append(page['path'])
    if page['kind'] == 'article' and 'html' in page:
        source = BeautifulSoup(page['html'], 'lxml')
        old_text = approved_brand(source.get_text(' ', strip=True))
        old_h2 = [h.get_text(' ', strip=True) for h in source.select('h2')]
        new_text = soup.select_one('main article').get_text(' ', strip=True)
        for heading in old_h2:
            if normalize(heading) not in normalize(new_text):
                failures.append({'path': page['path'], 'error': f'Lost heading: {heading}'})
        if len(new_text.split()) < len(old_text.split()) * .9:
            failures.append({'path': page['path'], 'error': 'Article lost more than 10% of its words'})

report = {'routesChecked': len(pages), 'migratedRoutes': migrated_count, 'newRoutes': len(pages) - migrated_count, 'imagesChecked': len(checked_images), 'failures': failures,
          'unresolvedLinks': [{'path': k, 'references': len(v), 'samplePages': v[:3]} for k, v in sorted(missing_links.items())]}
Path('reports/migration-validation.json').write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
print(json.dumps({'routesChecked': len(pages), 'imagesChecked': len(checked_images), 'failures': failures, 'unresolvedLinks': report['unresolvedLinks']}, ensure_ascii=False, indent=2))
raise SystemExit(bool(failures))
