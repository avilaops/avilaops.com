"""Validate complete translation coverage, then integrate the reviewed English MDX.

Without --integrate this only writes a coverage report. It never publishes partial
English content or creates a Portuguese fallback under an English URL.
"""
import argparse
import hashlib
import json
import re
from pathlib import Path
from urllib.parse import urlsplit, urlunsplit

parser = argparse.ArgumentParser()
parser.add_argument('--integrate', action='store_true')
args = parser.parse_args()
root = Path('src/content/pages')
manifest = json.loads(Path('reports/english/manifest.json').read_text(encoding='utf-8'))
mapping = json.loads(Path('config/translations.json').read_text(encoding='utf-8'))
redirects = json.loads(Path('config/redirects.json').read_text(encoding='utf-8'))
normalize = lambda path: path.rstrip('/') or '/'
redirects = {normalize(key): value for key,value in redirects.items()}

def read(path):
    header, body = path.read_text(encoding='utf-8').split('---',2)[1:]
    return {key: json.loads(value.strip()) for key,value in (line.split(':',1) for line in header.splitlines() if ':' in line)}, body

def english_href(href):
    url = urlsplit(href)
    if url.netloc and url.netloc != 'avilaops.com': return href
    if url.scheme and url.scheme not in ('http','https'): return href
    if not url.path.startswith('/'): return href
    path = normalize(url.path)
    seen = set()
    while path not in mapping and path in redirects and path not in seen:
        seen.add(path)
        path = normalize(urlsplit(redirects[path]).path)
    if path not in mapping and path.startswith('/guias/'):
        candidate = '/blog/' + path[len('/guias/'):]
        if candidate in mapping: path = candidate
    if path not in mapping: return href
    translated = mapping[path] + '/'
    return urlunsplit(('', '', translated, url.query, url.fragment))

def rewrite_links(body):
    # Executable code and prompt text remain untouched by route rewriting.
    chunks = re.split(r'(^```[^\n]*\n.*?^```[^\n]*$)', body, flags=re.M|re.S)
    for index in range(0,len(chunks),2):
        chunks[index] = re.sub(r'(\]\()([^\s)]+)(\))', lambda m:m[1]+english_href(m[2])+m[3], chunks[index])
        chunks[index] = re.sub(r'(\bhref=["\'])([^"\']+)(["\'])', lambda m:m[1]+english_href(m[2])+m[3], chunks[index])
    return ''.join(chunks)

staged = {}
errors = []
for source in Path('reports/english/staged').rglob('*.mdx'):
    fields, body = read(source)
    path = fields.get('translationOf')
    if path in staged: errors.append('Duplicate staged translation: '+str(path))
    staged[path] = (fields,body,source)
existing = {}
for source in root.rglob('*.mdx'):
    fields, body = read(source)
    if fields.get('language') == 'en-US': existing[fields['path']] = (fields,body,source)
missing = []
prepared = []
for page in manifest['pages']:
    original = root/page['source']
    if hashlib.sha256(original.read_bytes()).hexdigest() != page['sourceHash']:
        errors.append('Source changed after translation began: '+page['source'])
    entry = staged.get(page['path']) or existing.get(page['targetPath'])
    if not entry:
        missing.append(page['source'])
        continue
    fields, body, source = entry
    if fields['path'] != page['targetPath'] or fields.get('language') != 'en-US':
        errors.append('Wrong target path or language: '+str(source))
    if re.search('[\u2013\u2014]', body+fields['title']+fields['description']):
        errors.append('Prohibited dash: '+str(source))
    if fields['kind'] == 'article' and not re.search(r'^# ', body, re.M):
        errors.append('Article heading missing: '+str(source))
    fields.update(translationOf=page['path'], canonical='https://avilaops.com'+page['targetPath']+'/')
    body = rewrite_links(body)
    body = re.sub(r'(?m)^[ \t]+$', '', body)
    body = re.sub(r'<BriefForm\s+client:load\s*/>', '<BriefForm client:load language="en-US" />',body)
    if fields['kind'] != 'listing':
        visible = re.sub(r'^import .*$', '',body,flags=re.M)
        visible = re.sub(r'<[^>]+>|\]\([^)]*\)', ' ',visible)
        fields['words'] = len(re.findall(r"\b[\w'-]+\b",visible))
    destination = source if source.is_relative_to(root) else root/('en'+page['source'][len('index'):] if page['source']=='index.mdx' else 'en/'+page['source'])
    prepared.append((destination,fields,body))
report = {'sourcePages':len(manifest['pages']), 'ready':len(prepared), 'missing':missing, 'errors':errors, 'integrated':False}
if args.integrate:
    if missing or errors:
        print(json.dumps({'ready':len(prepared),'missing':len(missing),'errors':errors}))
        raise SystemExit('Full English coverage is required before integration.')
    for destination,fields,body in prepared:
        destination.parent.mkdir(parents=True,exist_ok=True)
        destination.write_text('---\n'+'\n'.join(key+': '+json.dumps(value,ensure_ascii=False) for key,value in fields.items())+'\n---\n'+body,encoding='utf-8')
    report['integrated'] = True
Path('reports/english/coverage.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({'sourcePages':report['sourcePages'],'ready':report['ready'],'missing':len(missing),'errors':errors,'integrated':report['integrated']}))
