"""Validate sitemap indexability and private application links in built HTML."""
import json
import xml.etree.ElementTree as ET
from pathlib import Path
from bs4 import BeautifulSoup

root = Path('dist')
sitemaps = {
    file.name: {node.text for node in ET.parse(file).findall('.//{http://www.sitemaps.org/schemas/sitemap/0.9}loc')}
    for file in root.glob('sitemap*.xml')
    if ET.parse(file).getroot().tag == '{http://www.sitemaps.org/schemas/sitemap/0.9}urlset'
}
urls = set().union(*sitemaps.values())
excluded = []
for file in root.rglob('*.html'):
    # Indexability lives in the head; large article bodies need not be parsed.
    head = file.read_text(encoding='utf-8').partition('</head>')[0]
    soup = BeautifulSoup(head, 'html.parser')
    robots = soup.find('meta', attrs={'name': 'robots'})
    canonical = soup.find('link', rel='canonical')
    refresh = soup.find('meta', attrs={'http-equiv': 'refresh'})
    route = '/' + file.relative_to(root).as_posix().removesuffix('index.html')
    noindex = robots and 'noindex' in robots.get('content', '').lower()
    if canonical and not refresh and not noindex and file.name == 'index.html':
        assert canonical['href'] == 'https://avilaops.com' + route, f'Canonical must use the final public URL: {canonical["href"]} != {route}'
    # Redirect documents point at an indexable destination, not at themselves.
    if noindex and not refresh:
        page_url = 'https://avilaops.com' + route
        excluded.append(page_url)
        assert page_url not in urls, f'Noindex page included in sitemap: {page_url}'

for route in ['lojas', 'tms', 'en/lojas', 'en/tms']:
    soup = BeautifulSoup((root / route / 'index.html').read_text(encoding='utf-8'), 'html.parser')
    host = route.split('/')[-1]
    link = soup.find('a', href=f'https://{host}.avilaops.com')
    assert link and 'nofollow' in link.get('rel', []), f'Private app access must be marked nofollow: {route}'
    assert 'noindex' not in soup.find('meta', attrs={'name': 'robots'})['content'], route

result = {'sitemapUrls': len(urls), 'sitemapFiles': list(sitemaps), 'noindexExcluded': excluded, 'privateAccessLinksPassed': True}
Path('reports/seo-validation.json').write_text(json.dumps(result, indent=2), encoding='utf-8')
print(json.dumps(result, indent=2))
