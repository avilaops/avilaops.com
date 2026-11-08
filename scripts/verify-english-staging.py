"""Review structural fidelity of every completed English article before integration."""
import json
import re
from pathlib import Path

root = Path('src/content/pages')
manifest = json.loads(Path('reports/english/manifest.json').read_text(encoding='utf-8'))
sources = {page['path']:page for page in manifest['pages']}

def read(path):
    header,body = path.read_text(encoding='utf-8').split('---',2)[1:]
    return {key:json.loads(value.strip()) for key,value in (line.split(':',1) for line in header.splitlines() if ':' in line)},body

def headings(body):
    outside_code = re.sub(r'^```[^\n]*\n.*?^```[^\n]*$', '',body,flags=re.M|re.S)
    return re.findall(r'^(#{1,6}) ',outside_code,re.M)

issues = []
reviewed = []
for target in Path('reports/english/staged').rglob('*.mdx'):
    fields,body = read(target)
    if fields['kind'] != 'article': continue
    page = sources[fields['translationOf']]
    original_fields,original_body = read(root/page['source'])
    if headings(original_body) != headings(body): issues.append({'source':page['source'],'issue':'Heading structure differs'})
    images = lambda content:re.findall(r'!\[[^\]]*\]\(([^)]+)\)',content)
    if images(original_body) != images(body): issues.append({'source':page['source'],'issue':'Image destinations or order differ'})
    for key in ('author','published','modified','image'):
        expected = original_fields.get(key,'')
        if key=='author' and expected=='Equipe Avila Ops': expected='Avila Ops Team'
        if fields.get(key,'') != expected: issues.append({'source':page['source'],'issue':'Changed '+key})
    original_tables = len(re.findall(r'^\|.*\|$',original_body,re.M))
    if original_tables != len(re.findall(r'^\|.*\|$',body,re.M)): issues.append({'source':page['source'],'issue':'Table row count differs'})
    if len(re.findall(r'^```',original_body,re.M)) != len(re.findall(r'^```',body,re.M)): issues.append({'source':page['source'],'issue':'Code fence count differs'})
    reviewed.append(page['source'])
report = {'articlesReviewed':len(reviewed),'issues':issues}
Path('reports/english/structure-review.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(report))
raise SystemExit(bool(issues))
