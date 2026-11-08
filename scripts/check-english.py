"""Check every English counterpart and exercise translated interfaces in a browser."""
import json
import os
from pathlib import Path
from urllib.parse import urlsplit, unquote
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
from browser_site import use_built_site, wait_for_condition

mapping = json.loads(Path('config/translations.json').read_text(encoding='utf-8'))
origin = os.environ.get('DESIGN_ORIGIN','http://127.0.0.1:3000')
errors = []
failures = []
normalize = lambda path:path.rstrip('/') or '/'
known = set(mapping) | set(mapping.values())
for original, target in mapping.items():
    file = Path('dist',target.lstrip('/'),'index.html')
    if not file.exists():
        failures.append({'path':target,'error':'Missing English page'})
        continue
    soup = BeautifulSoup(file.read_text(encoding='utf-8'),'lxml')
    canonical = 'https://avilaops.com'+target+'/'
    if soup.html.get('lang') != 'en-US': failures.append({'path':target,'error':'Wrong document language'})
    if soup.select_one('link[rel="canonical"]')['href'] != canonical: failures.append({'path':target,'error':'Wrong canonical'})
    alternates = {node['hreflang']:node['href'] for node in soup.select('link[hreflang]')}
    expected_pt = 'https://avilaops.com'+('/' if original=='/' else original+'/')
    if alternates != {'en-US':canonical,'pt-BR':expected_pt,'x-default':expected_pt}: failures.append({'path':target,'error':'Wrong alternates'})
    if len(soup.select('main h1')) != 1: failures.append({'path':target,'error':'Expected one heading'})
    for link in soup.select('main a[href], footer a[href]'):
        url = urlsplit(link['href'])
        if url.scheme or url.netloc or not url.path.startswith('/'): continue
        if normalize(url.path) in mapping: failures.append({'path':target,'error':'Link leaves English content','href':link['href']})
        path = Path('dist',unquote(url.path).lstrip('/'))
        if not path.is_file() and not (path/'index.html').is_file(): failures.append({'path':target,'error':'Missing link target','href':link['href']})
    for schema in soup.select('script[type="application/ld+json"]'):
        data = json.loads(schema.string or schema.get_text())
        if isinstance(data,dict) and data.get('@type') in ['Article','WebPage'] and data.get('inLanguage')!='en-US': failures.append({'path':target,'error':'Wrong schema language'})

assert not failures, failures[:30]
print(f'All {len(mapping)} English pages passed route, locale, metadata and link checks.',flush=True)
with sync_playwright() as p:
    browser = p.chromium.launch()
    context = browser.new_context(locale='en-US', reduced_motion='no-preference', permissions=['clipboard-read','clipboard-write'])
    page = context.new_page()
    use_built_site(page,origin)
    page.on('pageerror',lambda error:errors.append(str(error)))
    for width in [320,390,768,1440]:
        page.set_viewport_size({'width':width,'height':950})
        for path in ['/en/','/en/crm/','/en/contato/','/en/blog/','/en/guias/ia/prompts-para-ia/','/en/blog/categoria/vendas/']:
            page.goto(origin+path,wait_until='networkidle')
            assert not page.evaluate('document.documentElement.scrollWidth > innerWidth'), (path,width)
            assert page.locator('html').get_attribute('lang')=='en-US'
        page.goto(origin+'/en/',wait_until='networkidle')
        page.get_by_role('button',name='Open menu' if width < 1024 else 'Products',exact=True).click()
        menu=page.get_by_role('dialog',name='Navigation',exact=True)
        assert menu.is_visible()
        assert menu.get_by_role('link',name='E-Commerce',exact=False).get_attribute('href')=='/en/lojas/'
        page.keyboard.press('Escape')
        assert not menu.is_visible()
        print(f'English responsive navigation passed at {width}px.',flush=True)
    page.goto(origin+'/en/blog/',wait_until='networkidle')
    search=page.get_by_role('searchbox',name='Search the library')
    search.fill('CRM')
    wait_for_condition(page,'document.querySelectorAll(".resource-card").length > 0')
    assert all(href.startswith('/en/') for href in page.locator('.resource-card').evaluate_all('(els)=>els.map(el=>el.getAttribute("href"))'))
    page.locator('.resource-card').first.click()
    page.wait_for_load_state('networkidle')
    assert page.locator('.reading-progress').get_attribute('aria-label')=='Reading progress'
    english_url=page.url
    page.locator('header .language-link').click()
    page.wait_for_load_state('networkidle')
    assert page.locator('html').get_attribute('lang')=='pt-BR'
    page.locator('header .language-link').click()
    page.wait_for_url(english_url)
    page.goto(origin+'/en/criar-meu-resumo/?interesse=crm',wait_until='networkidle')
    assert page.locator('select[name=solution]').input_value()=='crm'
    page.get_by_label('Your name',exact=True).fill('Taylor Example')
    page.get_by_label('Company',exact=True).fill('Example Company')
    # Capture the prepared destination without opening WhatsApp or sending anything.
    page.evaluate('window.open=(url)=>{window.__preparedWhatsApp=url;return null}')
    page.get_by_role('button',name='Continue on WhatsApp',exact=True).click()
    page.get_by_text('Summary ready.',exact=False).wait_for()
    page.get_by_text('Review summary',exact=True).click()
    summary=page.locator('.form-preview pre').inner_text()
    assert "Hello! I'm Taylor Example from Example Company." in summary
    assert 'I need: CRM and customer service' in summary
    assert 'wa.me/' in page.evaluate('window.__preparedWhatsApp')
    page.goto(origin+'/en/guias/ia/prompts-para-ia/',wait_until='networkidle')
    page.locator('[data-copy-code]').first.click()
    wait_for_condition(page, 'document.querySelector("[data-copy-code]").textContent.trim() === "Copied!"')
    assert 'Transform this image' in page.evaluate('navigator.clipboard.readText()')
    page.goto(origin+'/en/',wait_until='networkidle')
    page.mouse.move(0,0)
    wait_for_condition(page,'document.querySelector("product-carousel").dataset.motion === "running"')
    assert page.locator('.rail-items:not(.rail-copy) a').first.get_attribute('href')=='/en/mail/'
    page.get_by_role('button',name='Pause application strip',exact=True).click()
    assert page.get_by_role('button',name='Resume application strip',exact=True).is_visible()
    assert not errors,errors
    browser.close()
report={'englishPagesChecked':len(mapping),'responsiveRoutes':24,'browserErrors':errors,'failures':failures}
Path('reports/english-validation.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
print(json.dumps(report))
