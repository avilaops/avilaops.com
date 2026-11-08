"""Prepare independent translation batches without changing published content."""
import argparse
import hashlib
import json
import sys
from pathlib import Path
sys.stdout.reconfigure(encoding='utf-8')

parser = argparse.ArgumentParser()
parser.add_argument('command', choices=['prepare', 'show'])
parser.add_argument('source', nargs='?')
args = parser.parse_args()
root = Path('src/content/pages')
categories = {
    'Vendas': 'Sales', 'Presença': 'Digital presence', 'Operação': 'Operations',
    'Presença digital': 'Digital presence', 'Gestão e operação': 'Management and operations',
    'Institucional': 'Company', 'Gestão': 'Management', 'Tecnologia': 'Technology',
    'Geral': 'General', 'Biblioteca B2B': 'B2B library',
    'Crescimento': 'Growth', 'Mais antigos →': 'Older articles',
}
def read(source):
    text = source.read_text(encoding='utf-8')
    header, body = text.split('---', 2)[1:]
    fields = {key: json.loads(value.strip()) for key, value in (line.split(':', 1) for line in header.splitlines() if ':' in line)}
    return fields, body

if args.command == 'show':
    source = (root / args.source).resolve()
    if not source.is_relative_to(root.resolve()): raise ValueError('Invalid source path')
    fields, body = read(source)
    fields.pop('schemas', None)
    fields['targetPath'] = '/en' + fields['path']
    fields['targetCategory'] = categories.get(fields['category'], fields['category'])
    print(json.dumps(fields, ensure_ascii=False, indent=2))
    print(body)
else:
    pages = []
    for source in root.rglob('*.mdx'):
        fields, body = read(source)
        if fields['path'] == '/en' or fields['path'].startswith('/en/'): continue
        pages.append({
            'source': source.relative_to(root).as_posix(), 'path': fields['path'], 'kind': fields['kind'],
            'words': fields['words'], 'category': fields['category'],
            'englishCategory': categories.get(fields['category'], fields['category']),
            'targetPath': '/en' if fields['path'] == '/' else '/en/brand' if fields['path'] == '/marca' else '/en' + fields['path'],
            'sourceHash': hashlib.sha256(source.read_bytes()).hexdigest(),
        })
    batches = [[], [], []]
    weights = [0, 0, 0]
    for page in sorted((page for page in pages if page['kind'] == 'article'), key=lambda page: -page['words']):
        index = min(range(3), key=lambda index: weights[index])
        page['staging'] = 'reports/english/staged/' + chr(97 + index) + '/' + page['source']
        batches[index].append(page)
        weights[index] += page['words']
    destination = Path('reports/english')
    destination.mkdir(parents=True, exist_ok=True)
    (destination / 'manifest.json').write_text(json.dumps({'pages': pages, 'batches': dict(zip(['a','b','c'],batches)), 'categories': categories}, ensure_ascii=False, indent=2), encoding='utf-8')
    print(json.dumps({'pages': len(pages), 'articleBatchCounts': list(map(len,batches)), 'articleBatchWords': weights, 'categories': sorted(set(page['category'] for page in pages))}, ensure_ascii=False))
