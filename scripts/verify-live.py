"""Read-only validation of every current MDX page on the public origin."""
import concurrent.futures
import html
import json
import re
import urllib.request
from pathlib import Path

pages = []
for source in Path('src/content/pages').rglob('*.mdx'):
    header = source.read_text(encoding='utf-8').split('---', 2)[1]
    fields = dict(line.split(':', 1) for line in header.splitlines() if ':' in line)
    pages.append({key: json.loads(fields[key].strip()) for key in ['path', 'title', 'canonical']})

def check(page):
    url = 'https://avilaops.com' + (page['path'].rstrip('/') + '/' if page['path'] != '/' else '/')
    try:
        request = urllib.request.Request(url, headers={'User-Agent': 'AvilaOpsDeployCheck/1.0'})
        with urllib.request.urlopen(request, timeout=30) as response:
            body = response.read().decode('utf-8')
            title = re.search(r'<title>(.*?)</title>', body, re.S)
            canonical = re.search(r'<link\b(?=[^>]*\brel="canonical")(?=[^>]*\bhref="([^"]+)")[^>]*>', body)
            errors = []
            if response.status != 200: errors.append('HTTP ' + str(response.status))
            if not title or html.unescape(title[1]) != page['title']: errors.append('Title mismatch')
            if not canonical or html.unescape(canonical[1]) != page['canonical']: errors.append('Canonical mismatch')
            if not response.headers.get('Content-Security-Policy'): errors.append('Missing CSP')
            return {'path': page['path'], 'errors': errors}
    except Exception as error:
        return {'path': page['path'], 'errors': [str(error)]}

with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
    results = list(pool.map(check, pages))
failures = [result for result in results if result['errors']]
report = {'routesChecked': len(results), 'failures': failures}
Path('reports/live-validation.json').write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
print(json.dumps(report, ensure_ascii=False, indent=2))
raise SystemExit(bool(failures))
