"""Compare screenshots before/after a structural refactor (Pillow required)."""
import json
from pathlib import Path
from PIL import Image, ImageChops

results = []
for before in sorted(Path('reports/refactor-before').glob('*.png')):
    after = Path('reports/design') / before.name
    if not after.exists():
        continue
    with Image.open(before).convert('RGB') as a, Image.open(after).convert('RGB') as b:
        same_size = a.size == b.size
        bounds = ImageChops.difference(a, b).getbbox() if same_size else None
        results.append({'image': before.name, 'beforeSize': a.size, 'afterSize': b.size, 'freshCapture': after.stat().st_mtime > before.stat().st_mtime, 'identical': same_size and bounds is None, 'differenceBounds': bounds})
report = {'compared': len(results), 'images': results}
Path('reports/refactor-visual-comparison.json').write_text(json.dumps(report, indent=2), encoding='utf-8')
print(json.dumps(report, indent=2))
raise SystemExit(not results or any(not entry['identical'] or not entry['freshCapture'] for entry in results))
