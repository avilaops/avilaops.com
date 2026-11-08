"""Publish a verified static build as a separate release, with Caddy rollback."""
import argparse
import hashlib
import json
import re
import subprocess
import tarfile
from datetime import datetime, timezone
from pathlib import Path

parser = argparse.ArgumentParser()
parser.add_argument('--publish', action='store_true', required=True)
args = parser.parse_args()
root = Path('dist').resolve()
for page in ['index.html', 'en/index.html', 'marca/index.html', 'en/brand/index.html', 'criar-meu-resumo/index.html']:
    if not (root / page).is_file():
        raise RuntimeError('Build incompleto: ' + page)
validation = json.loads(Path('reports/migration-validation.json').read_text(encoding='utf-8'))
if validation['failures'] or validation['unresolvedLinks']:
    raise RuntimeError('Corrija a auditoria antes de publicar.')
sha = subprocess.check_output(['git', 'rev-parse', '--short=12', 'HEAD'], text=True).strip()
if not re.fullmatch('[0-9a-f]{12}', sha):
    raise RuntimeError('Commit inválido')
tag = 'avilaops-site-' + datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%SZ') + '-' + sha
directory = Path('reports/deploy')
directory.mkdir(parents=True, exist_ok=True)
archive = directory / (tag + '.tar.gz')
with tarfile.open(archive, 'w:gz') as tar:
    for item in root.iterdir():
        tar.add(item, arcname=item.name)
digest = hashlib.sha256(archive.read_bytes()).hexdigest()
staging = '/var/www/.avilaops-site-deploy'
subprocess.run(['ssh', '-o', 'BatchMode=yes', '-o', 'ConnectTimeout=15', 'applications', 'install -d -m 700 ' + staging], check=True)
remote_archive = staging + '/' + archive.name
subprocess.run(['scp', '-o', 'BatchMode=yes', '-o', 'ConnectTimeout=15', str(archive), 'applications:' + remote_archive], check=True)
remote = '''
import hashlib, json, os, re, shutil, subprocess, tarfile
from pathlib import Path
tag = TAG
archive = Path(ARCHIVE)
if hashlib.sha256(archive.read_bytes()).hexdigest() != DIGEST:
    raise RuntimeError('Archive checksum mismatch')
release = Path('/var/www') / tag
release.mkdir(exist_ok=False)
with tarfile.open(archive) as tar:
    tar.extractall(release, filter='data')
archive.unlink()
for relative in ['index.html','en/index.html','en/brand/index.html','marca/index.html']:
    if not (release / relative).is_file(): raise RuntimeError('Missing page: ' + relative)
caddy = Path('/etc/caddy/Caddyfile')
original = caddy.read_text()
backup = caddy.with_name('Caddyfile.before-' + tag)
shutil.copy2(caddy, backup)
candidate, count = re.subn(r'(?m)^(\\troot \\* )/var/www/avilaops-site-[^\\r\\n]+$', lambda m: m[1] + str(release), original)
if count != 1: raise RuntimeError('Expected exactly one site root')
old = '\\t@legado path /guias/ia /guias/ia/* /editorial /editorial/* /_next/*'
new = '\\t# Astro: prioriza os arquivos do novo release antes do legado.\\n\\t@legado {\\n\\t\\tpath /guias/ia /guias/ia/* /editorial /editorial/* /_next/*\\n\\t\\tnot file {path} {path}/index.html {path}.html\\n\\t}'
if old in candidate: candidate = candidate.replace(old, new, 1)
elif '# Astro: prioriza' not in candidate: raise RuntimeError('Unrecognized legacy routing')
branch = '\\thandle @exportado {\\n'
if branch + '\\t\\timport avilaops_site\\n' not in candidate:
    if candidate.count(branch) != 1: raise RuntimeError('Unrecognized exported routing')
    candidate = candidate.replace(branch, branch + '\\t\\timport avilaops_site\\n', 1)
pending = caddy.with_name('Caddyfile.candidate-' + tag)
pending.write_text(candidate)
subprocess.run(['caddy','validate','--config',str(pending),'--adapter','caddyfile'], check=True)
if caddy.read_text() != original: raise RuntimeError('Caddy changed concurrently; stopped')
os.replace(pending,caddy)
try:
    subprocess.run(['systemctl','reload','caddy'], check=True)
    html = subprocess.check_output(['curl','--fail','--silent','--show-error','--max-time','30','--resolve','avilaops.com:443:127.0.0.1','https://avilaops.com/'], text=True)
    if 'Sua empresa tem' not in html or 'auth.avilaops.com/login' not in html: raise RuntimeError('Health check failed')
except Exception:
    shutil.copy2(backup,caddy)
    subprocess.run(['systemctl','reload','caddy'], check=True)
    raise
print(json.dumps({'release':str(release),'backup':str(backup),'sha256':DIGEST,'health':'passed'}))
'''.replace('TAG', repr(tag)).replace('ARCHIVE', repr(remote_archive)).replace('DIGEST', repr(digest))
result = subprocess.run(['ssh', '-o', 'BatchMode=yes', '-o', 'ConnectTimeout=15', 'applications', 'python3 -'], input=remote, text=True, capture_output=True)
(directory / (tag + '.log')).write_text(result.stdout + '\n' + result.stderr, encoding='utf-8')
print(result.stdout)
if result.returncode:
    print(result.stderr[-3000:])
    raise SystemExit(result.returncode)
