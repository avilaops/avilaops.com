"""Compose localized social cards from generated editorial photos and real brand assets.

Run from the repository root after the photo sources are installed in
static/media/previews. Reuses the first run's manifest for reproducible updates.
"""
import base64
import html
import json
import re
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
CONTENT = ROOT / 'src/content/pages'
OUT = ROOT / 'static/og/brand-2026'
MANIFEST = ROOT / 'config/social-previews.json'
MAIN = {'/', '/en', '/mail', '/crm', '/erp', '/lojas', '/cms', '/tms',
        '/servicos', '/segmentos', '/comparativos', '/marca', '/en/brand',
        '/comanda-digital', '/jornada', '/criar-meu-resumo', '/n8n'}


def field(text, key):
    match = re.search(r'^' + re.escape(key) + r': (.*)$', text, re.M)
    if not match:
        return ''
    return json.loads(match[1])


def theme_for(route):
    if '/autor/' in route:
        return 'author'
    if any(s in route for s in ['automac', 'automatiz', 'n8n']):
        return 'automation'
    if any(s in route for s in ['whatsapp', 'mail']):
        return 'communication'
    if any(s in route for s in ['dominio', 'hospedagem', 'dns', 'privacidade', 'dados', 'termos']):
        return 'infrastructure'
    if any(s in route for s in ['crm', 'funil', 'contato', 'vendas']):
        return 'crm'
    if any(s in route for s in ['lojas', 'comanda', 'instagram', 'pixel', 'crescimento']):
        return 'commerce'
    if any(s in route for s in ['erp', 'tms', 'jornada', 'operacao', 'servicos', 'segmentos']):
        return 'operations'
    if any(s in route for s in ['blog', 'faq', 'glossario']):
        return 'knowledge'
    return 'business'


def data_uri(path, mime):
    return f'data:{mime};base64,' + base64.b64encode(path.read_bytes()).decode()


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    previous = json.loads(MANIFEST.read_text('utf-8')) if MANIFEST.exists() else []
    known = {item['path'] for item in previous}
    items = []
    logo = data_uri(ROOT / 'static/brand/simbolo-128.png', 'image/png')
    font = data_uri(ROOT / 'node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2', 'font/woff2')
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={'width': 1200, 'height': 630}, device_scale_factor=1)
        for source in sorted(CONTENT.rglob('*.mdx')):
            text = source.read_text('utf-8')
            route = field(text, 'path')
            base = route.removeprefix('/en') or '/'
            missing = not field(text, 'image')
            if not (missing or route in known or route in MAIN or base in MAIN):
                continue
            theme = theme_for(route)
            photo = (ROOT / 'static/midia/foto-nicolas-851a1569-565.webp' if theme == 'author'
                     else ROOT / f'static/media/previews/{theme}.webp')
            if not photo.is_file():
                raise RuntimeError(f'Missing photo: {photo}')
            title = field(text, 'title').split(' | ')[0]
            if route in ['/', '/en']:
                title = ('Tecnologia que acompanha sua empresa.' if route == '/'
                         else 'Technology that grows with your business.')
            english = field(text, 'language') == 'en-US'
            label = 'YOUR NEXT STEP STARTS HERE' if english else 'O PRÓXIMO PASSO COMEÇA AQUI'
            slug = route.strip('/').replace('/', '-') or 'home'
            target = OUT / (slug + '.jpg')
            image = data_uri(photo, 'image/webp')
            size = 58 if len(title) < 55 else 50 if len(title) < 85 else 44
            markup = f'''<!doctype html><html lang="{'en' if english else 'pt-BR'}"><meta charset="utf-8">
            <style>
            @font-face{{font-family:Manrope;src:url({font})}}*{{box-sizing:border-box}}
            body{{margin:0;background:#f7f9fc;color:#0c2944;font-family:Manrope,sans-serif}}
            main{{width:1200px;height:630px;position:relative;overflow:hidden}}
            .photo{{position:absolute;right:0;top:0;width:540px;height:630px;object-fit:cover}}
            .panel{{position:absolute;inset:0;background:#fff;clip-path:polygon(0 0,64% 0,54% 100%,0 100%)}}
            .content{{position:absolute;left:64px;top:52px;width:580px;height:526px}}
            .brand{{display:flex;align-items:center;gap:12px;font-size:32px;letter-spacing:-1.5px}}
            .brand img{{width:47px;height:47px}}.brand strong{{font-weight:800}}.brand span{{font-weight:450}}
            .label{{margin-top:65px;color:#0054fe;font-size:13px;font-weight:750;letter-spacing:2px}}
            h1{{font-size:{size}px;line-height:1.14;letter-spacing:-2.6px;font-weight:750;margin:22px 0 0;
            width:555px;text-wrap:balance;max-height:275px}}
            .footer{{position:absolute;bottom:0;display:flex;align-items:center;gap:15px;font-size:16px;color:#4a6278}}
            .line{{height:4px;width:58px;background:#0054fe;box-shadow:17px 0 #f82926,34px 0 #fdc401;margin-right:32px}}
            .accent{{position:absolute;bottom:0;left:0;height:7px;width:1200px;background:linear-gradient(90deg,#0054fe 0 55%,#f82926 55% 80%,#fdc401 80%)}}
            </style><main><img class="photo" src="{image}" alt=""><div class="panel"></div>
            <div class="content"><div class="brand"><img src="{logo}" alt=""><div><strong>Avila</strong><span>Ops</span></div></div>
            <div class="label">{label}</div><h1>{html.escape(title)}</h1>
            <div class="footer"><span class="line"></span>avilaops.com</div></div><div class="accent"></div></main></html>'''
            page.set_content(markup)
            page.evaluate('document.fonts.ready')
            page.locator('.photo').evaluate('(img)=>img.decode()')
            assert page.locator('h1').evaluate('(el)=>el.scrollHeight <= 275 && el.getBoundingClientRect().bottom < 535'), (route, page.locator('h1').evaluate('(el)=>({height:el.clientHeight,scroll:el.scrollHeight,bottom:el.getBoundingClientRect().bottom})'))
            page.screenshot(path=str(target), type='jpeg', quality=90)
            url = 'https://avilaops.com/og/brand-2026/' + target.name
            if missing or route in MAIN or base in MAIN:
                photo_url = 'https://avilaops.com/' + photo.relative_to(ROOT / 'static').as_posix()
                if re.search(r'^image:', text, re.M):
                    text = re.sub(r'^image: .*$', 'image: ' + json.dumps(photo_url), text, count=1, flags=re.M)
                else:
                    text = text.replace('---\n', '---\nimage: ' + json.dumps(photo_url) + '\n', 1)
            if re.search(r'^socialImage:', text, re.M):
                text = re.sub(r'^socialImage: .*$', 'socialImage: ' + json.dumps(url), text, count=1, flags=re.M)
            else:
                text = re.sub(r'^(image: .*\n)', lambda m: m[1] + 'socialImage: ' + json.dumps(url) + '\n', text, count=1, flags=re.M)
            source.write_text(text, encoding='utf-8', newline='\n')
            items.append({'path': route, 'source': source.relative_to(ROOT).as_posix(),
                          'title': title, 'theme': theme, 'socialImage': url,
                          'completedMissingImage': missing or next((x.get('completedMissingImage', False) for x in previous if x['path'] == route), False)})
        browser.close()
    MANIFEST.write_text(json.dumps(items, ensure_ascii=False, indent=2) + '\n', 'utf-8')
    print(json.dumps({'cards': len(items), 'completedMissingImages': sum(x['completedMissingImage'] for x in items)}, indent=2))


if __name__ == '__main__':
    main()
