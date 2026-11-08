"""Read-only snapshot of the international production additions."""
import io
import subprocess
import tarfile
from pathlib import Path
from bs4 import BeautifulSoup

files = ['index.html', 'en/index.html', 'marca/index.html', 'en/brand/index.html', 'avila-ops-logo.webp', 'sitemap-paginas.xml', 'sitemap-imagens.xml']
command = 'cd /var/www/avilaops-site-20261107 && tar -czf - ' + ' '.join(files)
result = subprocess.run(['ssh', '-o', 'BatchMode=yes', '-o', 'ConnectTimeout=15', 'applications', command], capture_output=True, check=True)
root = Path('reports/international-source')
with tarfile.open(fileobj=io.BytesIO(result.stdout)) as archive:
    archive.extractall(root, filter='data')
for filename in files[:4]:
    soup = BeautifulSoup((root / filename).read_text(encoding='utf-8'), 'lxml')
    for tag in soup(['script', 'style', 'nav', 'header', 'footer']):
        tag.decompose()
    print(filename + '\n' + soup.get_text(' ', strip=True)[-14000:])
