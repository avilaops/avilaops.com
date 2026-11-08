"""Validate real business pages, progressive enhancement and Mermaid controls."""
import json
import os
from pathlib import Path
from urllib.parse import unquote, urlparse
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
from browser_site import use_built_site, wait_for_condition

ORIGIN = os.environ.get('DESIGN_ORIGIN', 'http://localhost:3000').rstrip('/')
CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; connect-src 'self'; object-src 'none'"
coverage = json.loads(Path('reports/business-flow-coverage.json').read_text('utf-8'))
static = os.environ.get('DESIGN_STATIC_DIST') == '1'
if static:
    for item in coverage:
        file = Path('dist') / item['path'].lstrip('/') / 'index.html'
        soup = BeautifulSoup(file.read_text('utf-8'), 'lxml')
        flows = soup.select('[data-business-flow]')
        assert len(flows) == 1, (item['path'], len(flows))
        assert flows[0]['data-topic'] == item['topic'], item['path']
        assert len(flows[0].select('[data-bf-fallback] li')) == 5, item['path']


def setup(page):
    use_built_site(page, ORIGIN)
    if static:
        root = Path('dist').resolve()
        def documents(route):
            if route.request.resource_type != 'document':
                route.fallback()
                return
            target = (root / unquote(urlparse(route.request.url).path).lstrip('/')).resolve()
            assert target.is_relative_to(root)
            if target.is_dir(): target /= 'index.html'
            route.fulfill(path=str(target), content_type='text/html; charset=utf-8', headers={'Content-Security-Policy': CSP})
        page.route(ORIGIN + '/**', documents)


with sync_playwright() as p:
    browser = p.chromium.launch()
    errors = []
    routes = []
    for product in ['crm', 'erp', 'lojas', 'mail', 'cms', 'tms', 'engops', 'n8n']:
        routes.extend([('/' + product + '/', 1440), ('/en/' + product + '/', 390)])
    routes.extend([('/', 1440), ('/en/', 390), ('/servicos/', 768), ('/en/servicos/', 320)])
    article = next(item for item in coverage if item['kind'] == 'article' and item['topic'] == 'mail' and not item['path'].startswith('/en/'))
    routes.extend([(article['path'] + '/', 1440), ('/en' + article['path'] + '/', 390)])
    for route, width in routes:
        page = browser.new_page(viewport={'width':width, 'height':900})
        setup(page)
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.goto(ORIGIN + route, wait_until='networkidle')
        flow = page.locator('[data-business-flow]')
        assert flow.count() == 1, route
        flow.scroll_into_view_if_needed()
        flow.locator('svg').wait_for(timeout=45000)
        assert flow.locator('.node').count() == 5, route
        assert not flow.locator('[data-bf-fallback]').is_visible(), route
        assert flow.locator('[data-bf-controls]').is_visible(), route
        flow.locator('[data-bf-step="4"]').click()
        data = json.loads(flow.locator('[data-bf-data]').text_content())
        assert flow.locator('[data-bf-description]').inner_text() == data['steps'][4]['description']
        assert flow.locator('.bf-node-active').count() == 1
        assert flow.locator('[data-bf-step="4"]').evaluate('(el)=>el===document.activeElement')
        assert not page.evaluate('document.documentElement.scrollWidth>innerWidth'), (route, width)
        if route == '/n8n/':
            flow.locator('[data-bf-play]').click()
            wait_for_condition(page, '()=>document.querySelector("[data-bf-status]").textContent.length > 0')
            assert flow.locator('[data-bf-step="4"]').get_attribute('aria-pressed') == 'true'
            assert not flow.evaluate('(el)=>el.classList.contains("bf-running")')
            page.set_viewport_size({'width':390,'height':844})
            wait_for_condition(page, '()=>{const v=document.querySelector("[data-bf-graph] svg").viewBox.baseVal;return v.height>v.width}')
            assert not page.evaluate('document.documentElement.scrollWidth>innerWidth')
            page.set_viewport_size({'width':1440,'height':1000})
            wait_for_condition(page, '()=>{const v=document.querySelector("[data-bf-graph] svg").viewBox.baseVal;return v.width>v.height}')
            flow.screenshot(path='reports/mermaid-n8n-desktop.png')
        if route == '/en/crm/':
            flow.locator('[data-bf-step="1"]').focus()
            page.keyboard.press('Enter')
            assert flow.locator('[data-bf-step="1"]').get_attribute('aria-pressed') == 'true'
            flow.screenshot(path='reports/mermaid-crm-mobile.png')
        page.close()

    page = browser.new_page(reduced_motion='reduce', viewport={'width':390,'height':844})
    setup(page)
    page.goto(ORIGIN + '/n8n/', wait_until='networkidle')
    page.locator('[data-business-flow]').scroll_into_view_if_needed()
    page.locator('[data-bf-graph] svg').wait_for()
    page.locator('[data-bf-play]').click()
    assert page.locator('[data-bf-status]').inner_text()
    assert page.locator('[data-bf-graph]').evaluate('(el)=>getComputedStyle(el).animationName') == 'none'
    page.close()

    page = browser.new_page(java_script_enabled=False, viewport={'width':390,'height':844})
    setup(page)
    page.goto(ORIGIN + '/erp/', wait_until='networkidle')
    assert page.locator('[data-bf-fallback]').is_visible()
    assert page.locator('[data-bf-fallback] li').count() == 5
    assert not page.locator('[data-bf-controls]').is_visible()
    page.close()

    page = browser.new_page()
    setup(page)
    requests = []
    page.on('request', lambda request: requests.append(request.url))
    page.goto(ORIGIN + '/politica-de-privacidade/', wait_until='networkidle')
    assert page.locator('[data-business-flow]').count() == 0
    assert not any('mermaid' in url.lower() and '.js' in url for url in requests)
    page.close()

    page = browser.new_page()
    setup(page)
    page.route('**/*mermaid*.js*', lambda route: route.abort())
    page.goto(ORIGIN + '/crm/', wait_until='networkidle')
    page.locator('[data-business-flow]').scroll_into_view_if_needed()
    wait_for_condition(page, '()=>document.querySelector("[data-bf-graph]").getAttribute("aria-busy")==="false"')
    assert page.locator('[data-bf-fallback]').is_visible()
    assert page.locator('[data-bf-fallback] li').count() == 5
    page.close()
    browser.close()
    assert not errors, errors
Path('reports/business-flow-validation.json').write_text(json.dumps({'builtDiagrams':len(coverage),'browserViews':len(routes),'failures':[]},indent=2),'utf-8')
print(f'Mermaid: {len(coverage)} built diagrams, {len(routes)} bilingual responsive views, playback, keyboard, resize, reduced motion, no-JS and network fallback passed.')
