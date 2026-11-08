"""Collect existing content without modifying the source snapshots."""
import json
import re
import shutil
from pathlib import Path
from urllib.parse import urlparse, unquote
from bs4 import BeautifulSoup

manifest = json.loads(Path('reports/route-manifest.json').read_text(encoding='utf-8'))
caddy = Path('reports/avilaops-caddy.txt').read_text(encoding='utf-8')
redirects = dict(re.findall(r'redir (/\S+) (/\S+) permanent', caddy))
sources = {urlparse(r['url']).path.rstrip('/') or '/': Path(r['destination']) for r in manifest['routes']}
for source in Path('reports/legacy-source').rglob('index.html'):
    pathname = '/' + source.parent.relative_to('reports/legacy-source').as_posix().strip('.')
    if pathname in sources or pathname.rstrip('/') in redirects or pathname in ['/404', '/_not-found']:
        continue
    if pathname.startswith('/guias/') and not pathname.startswith('/guias/ia'):
        continue
    sources[pathname] = source
static = Path('static')
static.mkdir(exist_ok=True)
shutil.copytree('public/midia', static / 'midia', dirs_exist_ok=True)
for source in Path('public').glob('*'):
    if source.is_file() and source.suffix in ['.png', '.ico', '.txt'] and source.name != '_headers':
        shutil.copy2(source, static / source.name)
pages, media, forms = [], set(), []
for pathname, source in sorted(sources.items()):
    soup = BeautifulSoup(source.read_text(encoding='utf-8'), 'html.parser')
    article = soup.select_one('main') if source.is_relative_to(Path('reports/legacy-source')) else (soup.select_one('main > .faixa > article:not(.cartao)') or soup.select_one('main'))
    if not article:
        raise RuntimeError(f'No content found: {source}')
    description = soup.find('meta', attrs={'name': 'description'})
    image = soup.find('meta', attrs={'property': 'og:image'})
    title = soup.title.get_text(strip=True) if soup.title else pathname
    schemas = []
    for script in soup.select('script[type="application/ld+json"]'):
        try:
            schemas.append(json.loads(script.string or script.get_text()))
        except (ValueError, TypeError):
            pass
    crumb = soup.select_one('a[href*="/blog/categoria/"]')
    category = crumb.get_text(' ', strip=True) if crumb else 'Gestão e operação'
    canonical = soup.select_one('link[rel="canonical"]')
    article_schema = next((s for s in schemas if isinstance(s, dict) and 'Article' in str(s.get('@type', ''))), {})
    author = article_schema.get('author', {})
    author = author.get('name', 'Equipe Avila Ops') if isinstance(author, dict) else 'Equipe Avila Ops'
    image_url = image.get('content', '') if image else ''
    parsed_image = urlparse(image_url)
    if parsed_image.netloc in ['avilaops.com', 'www.avilaops.com']:
        name = unquote(parsed_image.path).lstrip('/')
        alternative = str(Path(name).with_suffix('.webp')).replace('\\', '/')
        if not (static / name).is_file() and (static / alternative).is_file():
            image_url = 'https://avilaops.com/' + alternative
        elif name and (static / name).is_file():
            media.add(name)
    for node in article.select('script, style, noscript, nav.trilha, nav.breadcrumbs, header.site-header, footer.site-footer, .autor:not(.sobre), .datas, input[type="hidden"], button.prompt-copy'):
        node.decompose()
    for picture in article.select('picture'):
        img = picture.find('img')
        if img:
            picture.replace_with(img)
        else:
            picture.decompose()
    for node in article.select('img'):
        url = urlparse(node.get('src', ''))
        if url.scheme in ['', 'http', 'https'] and (not url.netloc or url.netloc in ['avilaops.com', 'www.avilaops.com']):
            name = unquote(url.path).lstrip('/')
            if name and '..' not in Path(name).parts:
                media.add(name)
                node['src'] = '/' + name
        for attribute in ['srcset', 'sizes', 'style', 'onload', 'onerror']:
            node.attrs.pop(attribute, None)
    for frame in article.select('iframe[src]'):
        url = urlparse(frame['src'])
        if url.path.startswith('/') and not url.netloc and Path(url.path).suffix:
            media.add(unquote(url.path).lstrip('/'))
        replacement = soup.new_tag('div', attrs={'data-mdx-component': 'Embed', 'data-src': frame['src'], 'data-title': frame.get('title', 'Conteúdo incorporado')})
        replacement.string = frame.get('title', 'Conteúdo incorporado')
        frame.replace_with(replacement)
    for link in article.select('a[href]'):
        url = urlparse(link['href'])
        if url.path.startswith('/') and Path(url.path).suffix.lower() in ['.png', '.svg', '.jpg', '.jpeg', '.webp', '.pdf', '.vcf', '.ico'] and (not url.netloc or url.netloc in ['avilaops.com', 'www.avilaops.com']):
            media.add(unquote(url.path).lstrip('/'))
        if url.scheme in ['', 'http', 'https'] and (not url.netloc or url.netloc in ['avilaops.com', 'www.avilaops.com']):
            new = redirects.get(url.path.rstrip('/'), url.path)
            if new.startswith('/guias/') and not new.startswith('/guias/ia'):
                new = '/blog/' + new[len('/guias/'):]
            if new and new != '/' and not Path(new).suffix:
                new = new.rstrip('/') + '/'
            link['href'] = new + (('?' + url.query) if url.query else '') + (('#' + url.fragment) if url.fragment else '')
    if image_url and urlparse(image_url).netloc in ['avilaops.com', 'www.avilaops.com'] and not (static / unquote(urlparse(image_url).path).lstrip('/')).is_file():
        fallback = next((i.get('src') for i in article.select('img[src]') if i['src'].startswith('/') and (static / i['src'].lstrip('/')).is_file()), '/midia/avila-ops-logo-oficial-c8369715-512.webp')
        image_url = 'https://avilaops.com' + fallback
    form_count = len(article.select('form'))
    if form_count:
        forms.append({'path': pathname, 'count': form_count})
        for form in article.select('form'):
            replacement = soup.new_tag('div', attrs={'data-mdx-component': 'BriefForm'})
            replacement.string = 'Formulário de contato'
            form.replace_with(replacement)
    kind = 'article' if pathname.startswith('/blog/') and '/pagina/' not in pathname and '/categoria/' not in pathname else 'landing'
    if pathname.startswith('/blog') and kind != 'article':
        kind = 'listing'
    if pathname in ['/politica-de-privacidade', '/termos-de-servico', '/exclusao-de-dados', '/editorial']:
        kind = 'legal'
    heading = article.find('h1')
    pages.append({
        'path': pathname, 'title': title,
        'description': description.get('content', '') if description else '',
        'image': image_url,
        'canonical': canonical.get('href') if canonical else 'https://avilaops.com' + (pathname if pathname == '/' else pathname.rstrip('/') + '/'),
        'kind': kind, 'category': category, 'schemas': schemas,
        'author': author, 'published': article_schema.get('datePublished', ''), 'modified': article_schema.get('dateModified', ''),
        'heading': heading.get_text(' ', strip=True) if heading else title,
        'words': len(article.get_text(' ', strip=True).split()),
        'source': str(source), 'html': article.decode_contents(),
    })
Path('reports/mdx-source.json').write_text(json.dumps(pages, ensure_ascii=False, indent=2), encoding='utf-8')
Path('reports/media-needed.json').write_text(json.dumps(sorted(media), ensure_ascii=False, indent=2), encoding='utf-8')
Path('reports/migration-inventory.json').write_text(json.dumps({
    'localPages': len(manifest['routes']), 'legacyAdditional': len(pages) - len(manifest['routes']),
    'totalPages': len(pages), 'kinds': {k: sum(p['kind'] == k for p in pages) for k in ['article', 'landing', 'listing', 'legal']},
    'redirects': redirects, 'formsToReplace': forms,
}, ensure_ascii=False, indent=2), encoding='utf-8')
print(json.dumps({'pages': len(pages), 'media': len(media), 'forms': forms}, ensure_ascii=False))
