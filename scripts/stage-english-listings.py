"""Build English indexes from the exact source membership and translated MDX metadata."""
import json
import re
from pathlib import Path

manifest = json.loads(Path('reports/english/manifest.json').read_text(encoding='utf-8'))
category_names = {'atendimento':'Customer service', 'crescimento':'Growth', 'inteligencia-artificial':'Artificial intelligence', 'marketing':'Marketing', 'operacao':'Operations', 'presenca-digital':'Online presence', 'presenca':'Digital presence', 'vendas':'Sales'}
def encode(value): return json.dumps(value, ensure_ascii=False)
count = 0
for page in manifest['pages']:
    if page['kind'] != 'listing': continue
    text = Path('src/content/pages', page['source']).read_text(encoding='utf-8')
    header, body = text.split('---', 2)[1:]
    fields = {key: json.loads(value.strip()) for key,value in (line.split(':',1) for line in header.splitlines() if ':' in line)}
    paths = re.findall(r'^#{2,3} \[[^\n]+\]\((/[^)]+)\)', body, re.M)
    paths = list(dict.fromkeys('/en' + path.rstrip('/') for path in paths))
    counts = re.search(r'(\d+) artigos? · página (\d+) de (\d+)', body)
    if counts:
        total, number, pages = map(int, counts.groups())
    else:
        legacy_page = re.search(r'Página (\d+) de (\d+)',body)
        number, pages = map(int,legacy_page.groups()) if legacy_page else (1,1)
        category_match = re.search(r'/categoria/([^/]+)',page['path'])
        source_category = {'crescimento':'Crescimento','vendas':'Vendas','presenca':'Presença','operacao':'Operação'}.get(category_match[1]) if category_match else None
        total = sum(item['kind']=='article' and (not source_category or item['category']==source_category) for item in manifest['pages'])
    pagination = [{'label':label,'href':'/en'+href} for label,href in re.findall(r'\[(\d+)\]\((/[^)]+)\)',body)]
    for href in re.findall(r'\[Mais antigos →\]\((/[^)]+)\)',body):
        pagination.append({'label':'Older articles →','href':'/en'+href})
    if not paths: raise ValueError('Index has no source article links: '+page['source'])
    category_match = re.search(r'/categoria/([^/]+)', page['path'])
    heading = category_names[category_match[1]] if category_match else 'Less uncertainty. More clarity to decide.'
    title = category_names[category_match[1]] if category_match else 'B2B library'
    if number > 1: title += f', page {number}'
    fields.update(path=page['targetPath'], language='en-US', translationOf=page['path'], canonical='https://avilaops.com'+page['targetPath']+'/', category=page['englishCategory'], title=title+' | Avila Ops', heading=heading, description='Practical guides to help you make better decisions about websites, customer service, marketing and automation for your small business.', author='Avila Ops Team', schemas=[])
    translated = "import EnglishListing from '@components/EnglishListing.astro';\n\n<EnglishListing "
    for name,value in dict(paths=paths, heading=heading, total=total, page=number, pages=pages, pagination=pagination).items():
        translated += name+'={'+encode(value)+'} '
    translated += '/>\n'
    destination = Path('reports/english/staged/listings', page['source'])
    destination.parent.mkdir(parents=True, exist_ok=True)
    destination.write_text('---\n'+'\n'.join(key+': '+encode(value) for key,value in fields.items())+'\n---\n\n'+translated, encoding='utf-8')
    count += 1
print(f'Staged {count} English indexes with original article membership and pagination.')
