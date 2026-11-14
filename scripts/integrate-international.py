"""Create missing MDX pages from the separately recovered production snapshot."""
import json
import shutil
import subprocess
from pathlib import Path
from bs4 import BeautifulSoup

root = Path('reports/international-source')
asset = Path('static/avila-ops-logo.webp')
if asset.exists() and asset.read_bytes() != (root / 'avila-ops-logo.webp').read_bytes():
    raise RuntimeError('Existing logo differs; compare before replacing.')
shutil.copyfile(root / 'avila-ops-logo.webp', asset)
for route, language, component, heading in [
    ('en', 'en-US', 'InternationalHome', 'Technology that works for your business.'),
    ('marca', 'pt-BR', 'BrandAssets', 'Marca Avila Ops'),
    ('en/brand', 'en-US', 'BrandAssets', 'Avila Ops brand'),
]:
    source = BeautifulSoup((root / route / 'index.html').read_text(encoding='utf-8'), 'lxml')
    description = source.select_one('meta[name=description]')['content']
    schema = {'@context': 'https://schema.org', '@type': 'Organization', 'name': 'Avila Ops', 'url': 'https://avilaops.com', 'logo': 'https://avilaops.com/avila-ops-logo.webp', 'email': 'comercial@avilaops.com'}
    data = dict(path='/' + route, title=source.title.get_text(), description=description, canonical='https://avilaops.com/' + route + '/', language=language, image='https://avilaops.com/avila-ops-logo.webp', kind='landing', category='Institutional' if language == 'en-US' else 'Institucional', heading=heading, words=len(source.get_text(' ', strip=True).split()), schemas=[schema])
    if route != 'en':
        data['schemas'].append({'@context': 'https://schema.org', '@type': 'ImageObject', 'name': 'Official Avila Ops logo' if language == 'en-US' else 'Logotipo oficial da Avila Ops', 'contentUrl': 'https://avilaops.com/avila-ops-logo.webp', 'encodingFormat': 'image/webp', 'creator': schema, 'creditText': 'Avila Ops Tecnologia', 'copyrightNotice': '© Avila Ops Tecnologia. All rights reserved.' if language == 'en-US' else '© Avila Ops Tecnologia. Todos os direitos reservados.', 'license': data['canonical'] + '#uso-da-marca', 'acquireLicensePage': 'https://avilaops.com/contato/', 'inLanguage': language})
    destination = Path('src/content/pages') / (route + '.mdx')
    if destination.exists():
        raise RuntimeError(f'Refusing to overwrite {destination}')
    destination.parent.mkdir(parents=True, exist_ok=True)
    header = '\n'.join(f'{key}: {json.dumps(value, ensure_ascii=False)}' for key, value in data.items())
    text = f'---\n{header}\n---\n\nimport {component} from \'@components/{component}.astro\';\n\n<{component} language="{language}" />\n'
    normalizer = "import { normalizeBrandText } from './scripts/lib/brand.mjs'; import { readFileSync } from 'node:fs'; process.stdout.write(normalizeBrandText(readFileSync(0, 'utf8')));"
    normalized = subprocess.run(['node', '--input-type=module', '-e', normalizer], input=text, capture_output=True, text=True, encoding='utf-8', check=True)
    destination.write_text(normalized.stdout, encoding='utf-8')
    print(destination)
