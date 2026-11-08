"""Stage reviewed English page bodies with metadata inherited from the source."""
import argparse
import json
from pathlib import Path

parser = argparse.ArgumentParser()
parser.add_argument('input', help='JSON array of source, title, description, heading, body')
args = parser.parse_args()
manifest = json.loads(Path('reports/english/manifest.json').read_text(encoding='utf-8'))
pages = {page['source']: page for page in manifest['pages']}
for translation in json.loads(Path(args.input).read_text(encoding='utf-8')):
    source = translation['source']
    page = pages[source]
    original = Path('src/content/pages', source).read_text(encoding='utf-8')
    header, original_body = original.split('---', 2)[1:]
    fields = {key: json.loads(value.strip()) for key, value in (line.split(':', 1) for line in header.splitlines() if ':' in line)}
    fields.update({key: translation[key] for key in ('title', 'description', 'heading')})
    fields.update(path=page['targetPath'], language='en-US', translationOf=page['path'], canonical='https://avilaops.com'+page['targetPath']+'/', category=page['englishCategory'], schemas=[])
    if fields['author'] == 'Equipe Avila Ops': fields['author'] = 'Avila Ops Team'
    imports = '\n'.join(line for line in original_body.splitlines() if line.startswith('import '))
    translated_body = Path(translation['bodyFile']).read_text(encoding='utf-8') if 'bodyFile' in translation else translation['body']
    body = imports + '\n\n' + translated_body.strip() + '\n'
    destination = Path('reports/english/staged/root', source)
    destination.parent.mkdir(parents=True, exist_ok=True)
    destination.write_text('---\n'+'\n'.join(key+': '+json.dumps(value, ensure_ascii=False) for key,value in fields.items())+'\n---\n\n'+body, encoding='utf-8')
print('Staged reviewed translations.')
