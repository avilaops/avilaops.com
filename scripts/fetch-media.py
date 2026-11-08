"""Retrieve only missing image files from the legacy release over read-only SSH."""
import io
import json
import subprocess
import tarfile
from pathlib import Path
names = json.loads(Path('reports/media-needed.json').read_text(encoding='utf-8'))
missing = [name for name in names if not (Path('static') / name).is_file()]
if missing:
    assert all(not Path(name).is_absolute() and '..' not in Path(name).parts and not name.startswith('-') for name in missing)
    result = subprocess.run(['ssh', '-o', 'BatchMode=yes', 'applications', 'tar -czf - -C /var/www/avilaops.com --ignore-failed-read --null -T -'], input=('\0'.join(missing) + '\0').encode(), capture_output=True, check=True)
    with tarfile.open(fileobj=io.BytesIO(result.stdout)) as archive:
        archive.extractall('static', filter='data')
    print(result.stderr.decode(errors='replace')[:1500])
remaining = [name for name in names if not (Path('static') / name).is_file()]
Path('reports/media-migration.json').write_text(json.dumps({'retrieved': len(missing) - len(remaining), 'remaining': remaining}, indent=2), encoding='utf-8')
print(json.dumps({'requested': len(missing), 'remaining': remaining}))
raise SystemExit(bool(remaining))
