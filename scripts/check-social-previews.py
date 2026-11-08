"""Verify generated previews, published metadata and image coverage in the build."""
import json
import re
from pathlib import Path
from urllib.parse import urlparse
from bs4 import BeautifulSoup
from PIL import Image

items = json.loads(Path('config/social-previews.json').read_text('utf-8'))
assert sum(item['completedMissingImage'] for item in items) == 68
assert len({item['socialImage'] for item in items}) == len(items)
for source in Path('src/content/pages').rglob('*.mdx'):
    match = re.search(r'^image: (.*)$', source.read_text('utf-8'), re.M)
    assert match and json.loads(match[1]), str(source)
for item in items:
    relative = urlparse(item['socialImage']).path.lstrip('/')
    asset = Path('dist') / relative
    assert asset.is_file(), item['path']
    with Image.open(asset) as image:
        assert image.size == (1200, 630), item['path']
        assert image.format == 'JPEG', item['path']
    assert asset.stat().st_size < 350_000, item['path']
    document = Path('dist') / item['path'].lstrip('/') / 'index.html'
    soup = BeautifulSoup(document.read_text('utf-8'), 'lxml')
    assert soup.select_one('meta[property="og:image"]')['content'] == item['socialImage'], item['path']
    assert soup.select_one('meta[name="twitter:image"]')['content'] == item['socialImage'], item['path']
    assert soup.select_one('meta[property="og:image:width"]')['content'] == '1200'
    assert soup.select_one('meta[property="og:image:height"]')['content'] == '630'
    assert soup.select_one('meta[property="og:image:alt"]')['content'] == soup.title.get_text()
    assert soup.select_one('meta[name="twitter:image:alt"]')['content'] == soup.title.get_text()
print(json.dumps({'validatedPreviews': len(items), 'completedMissingImages': 68,
                  'pagesWithoutImage': 0, 'dimensions': '1200x630'}, indent=2))
