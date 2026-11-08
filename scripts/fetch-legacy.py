"""Read-only retrieval of HTML from the legacy production release."""
import io
import subprocess
import tarfile
from pathlib import Path

command = "cd /var/www/avilaops.com && find -L . -type f -name '*.html' -print0 | tar --null -T - -czf -"
result = subprocess.run(['ssh', '-o', 'BatchMode=yes', '-o', 'ConnectTimeout=15', 'applications', command], capture_output=True, check=True)
with tarfile.open(fileobj=io.BytesIO(result.stdout)) as archive:
    archive.extractall(Path('reports/legacy-source'), filter='data')
    print(f'Retrieved {len(archive.getmembers())} HTML files ({len(result.stdout):,} compressed bytes).')
