"""Check customized Mermaid grids, autoplay and accessible static alternatives."""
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
        document = Path('dist') / item['path'].lstrip('/') / 'index.html'
        soup = BeautifulSoup(document.read_text('utf-8'), 'lxml')
        flows = soup.select('[data-business-flow]')
        assert len(flows) == 1, item['path']
        assert flows[0]['data-topic'] == item['topic']
        assert len(flows[0].select('[data-bf-fallback] li')) == 5
        assert len(flows[0].select('.bf-fallback-icon')) == 5
        assert not flows[0].select('button'), item['path']


def setup(page):
    use_built_site(page, ORIGIN)
    page.on('pageerror', lambda error: errors.append(str(error)))
    if static:
        root = Path('dist').resolve()
        def documents(route):
            if route.request.resource_type != 'document':
                route.fallback()
                return
            target = (root / unquote(urlparse(route.request.url).path).lstrip('/')).resolve()
            assert target.is_relative_to(root)
            if target.is_dir():
                target /= 'index.html'
            route.fulfill(path=str(target), content_type='text/html; charset=utf-8',
                          headers={'Content-Security-Policy': CSP})
        page.route(ORIGIN + '/**', documents)


def rendered(page):
    flow = page.locator('[data-business-flow]')
    flow.scroll_into_view_if_needed()
    flow.locator('[data-bf-card]').first.wait_for(timeout=45000)
    wait_for_condition(page, '()=>[...document.querySelectorAll("[data-bf-card]")].every(node=>getComputedStyle(node).opacity==="1")')
    page.mouse.move(0, 0)
    return flow


with sync_playwright() as p:
    browser = p.chromium.launch()
    errors = []
    routes = []
    for product in ['crm', 'erp', 'lojas', 'mail', 'cms', 'tms', 'engops', 'n8n']:
        routes.extend([('/' + product + '/', 1440), ('/en/' + product + '/', 390)])
    routes.extend([('/', 1440), ('/en/', 390), ('/servicos/', 768), ('/en/servicos/', 320)])
    article = next(item for item in coverage if item['kind'] == 'article'
                   and item['topic'] == 'mail' and not item['path'].startswith('/en/'))
    routes.extend([(article['path'] + '/', 1440), ('/en' + article['path'] + '/', 390)])
    for route, width in routes:
        page = browser.new_page(viewport={'width': width, 'height': 1000})
        setup(page)
        page.goto(ORIGIN + route, wait_until='networkidle')
        flow = rendered(page)
        assert flow.locator('[data-bf-card]').count() == 5, route
        assert flow.locator('.bf-card-icon').count() == 5, route
        assert flow.locator('button').count() == 0, route
        assert flow.locator('marker').count() > 0, route
        assert flow.locator('.bf-route').count() in [4, 5], route
        assert not flow.locator('[data-bf-fallback]').is_visible(), route
        assert flow.locator('[data-bf-readable]').count() == 1
        assert not page.evaluate('document.documentElement.scrollWidth>innerWidth'), (route, width)
        assert flow.evaluate('(el)=>{const s=el.querySelector("[data-bf-graph]>svg").getBoundingClientRect();return [...el.querySelectorAll(".bf-card")].every(c=>{const b=c.getBoundingClientRect();return b.left>=s.left-1&&b.right<=s.right+1&&b.top>=s.top-1&&b.bottom<=s.bottom+1})}'), route
        state = flow.evaluate('(el)=>({index:Number(el.dataset.bfActive),label:el.querySelector("[data-bf-label]").textContent,description:el.querySelector("[data-bf-description]").textContent,data:JSON.parse(el.querySelector("[data-bf-data]").textContent)})')
        assert state['label'] == state['data']['steps'][state['index']]['label']
        assert state['description'] == state['data']['steps'][state['index']]['description']

        if route == '/n8n/':
            page.evaluate('()=>{const r=document.querySelector("[data-business-flow]");window.__bfTestSequence=[Number(r.dataset.bfActive)];new MutationObserver(()=>{const n=Number(r.dataset.bfActive);if(window.__bfTestSequence.at(-1)!==n)window.__bfTestSequence.push(n)}).observe(r,{attributes:true,attributeFilter:["data-bf-active"]})}')
            wait_for_condition(page, '()=>window.__bfTestSequence.length>=6', timeout=15000)
            sequence = page.evaluate('window.__bfTestSequence.slice(0,6)')
            assert sequence == [(sequence[0] + i) % 5 for i in range(6)], sequence
            canvas = flow.locator('.bf-canvas')
            canvas.hover()
            assert flow.evaluate('(el)=>el.classList.contains("bf-paused")')
            frozen = flow.get_attribute('data-bf-active')
            clock = flow.locator('[data-bf-graph]>svg').evaluate('(svg)=>svg.getCurrentTime()')
            page.wait_for_timeout(1950)
            assert frozen == flow.get_attribute('data-bf-active')
            assert abs(flow.locator('[data-bf-graph]>svg').evaluate('(svg)=>svg.getCurrentTime()') - clock) < .1
            page.mouse.move(0, 0)
            wait_for_condition(page, '(previous)=>document.querySelector("[data-business-flow]").dataset.bfActive!==previous', frozen, timeout=4000)
            page.keyboard.press('Tab')
            canvas.focus()
            assert canvas.evaluate('(el)=>el.matches(":focus-visible")')
            assert flow.evaluate('(el)=>el.classList.contains("bf-paused")')
            page.set_viewport_size({'width':390,'height':1000})
            wait_for_condition(page, '()=>document.querySelector("[data-bf-graph]>svg").dataset.gridMode==="mobile"')
            assert flow.locator('[data-bf-card]').count() == 5
            assert flow.locator('marker').count() > 0
            page.set_viewport_size({'width':1440,'height':1000})
            wait_for_condition(page, '()=>document.querySelector("[data-bf-graph]>svg").dataset.gridMode==="desktop"')
            wait_for_condition(page, '()=>[...document.querySelectorAll("[data-bf-card]")].every(node=>getComputedStyle(node).opacity==="1")')
            assert flow.evaluate('(el)=>[...el.querySelectorAll(".bf-route-active")].every(route=>{const dot=route.querySelector("circle").getBoundingClientRect();const path=route.querySelector("path");const matrix=path.getScreenCTM();const x=dot.x+dot.width/2,y=dot.y+dot.height/2;let distance=Infinity;for(let i=0;i<=40;i++){const p=path.getPointAtLength(path.getTotalLength()*i/40);const s=new DOMPoint(p.x,p.y).matrixTransform(matrix);distance=Math.min(distance,Math.hypot(s.x-x,s.y-y))}return distance<8})')
            canvas.screenshot(path='reports/mermaid-grid-desktop.png', style='.site-header{visibility:hidden!important}')
            canvas.evaluate('(el)=>el.blur()')
        if route == '/en/crm/':
            flow.locator('.bf-canvas').screenshot(path='reports/mermaid-grid-mobile.png', style='.site-header{visibility:hidden!important}')
        page.close()

    page = browser.new_page(reduced_motion='reduce', viewport={'width':390,'height':1000})
    setup(page)
    page.goto(ORIGIN + '/n8n/', wait_until='networkidle')
    flow = rendered(page)
    assert flow.evaluate('(el)=>el.classList.contains("bf-static")')
    assert flow.locator('.bf-node-active').count() == 0
    assert flow.locator('.bf-node-complete').count() == 5
    assert flow.locator('[data-bf-graph]>svg').evaluate('(svg)=>svg.animationsPaused()')
    frozen = flow.get_attribute('data-bf-active')
    page.wait_for_timeout(1900)
    assert flow.get_attribute('data-bf-active') == frozen
    page.close()

    page = browser.new_page(java_script_enabled=False, viewport={'width':390,'height':844})
    setup(page)
    page.goto(ORIGIN + '/erp/', wait_until='networkidle')
    assert page.locator('[data-bf-fallback]').is_visible()
    assert page.locator('[data-bf-fallback] li').count() == 5
    assert page.locator('.bf-fallback-icon').count() == 5
    assert page.locator('[data-business-flow] button').count() == 0
    page.close()

    page = browser.new_page(has_touch=True, is_mobile=True, viewport={'width':390,'height':1000})
    setup(page)
    page.goto(ORIGIN + '/crm/', wait_until='networkidle')
    flow = rendered(page)
    canvas = flow.locator('.bf-canvas')
    canvas.dispatch_event('pointerdown', {'pointerType':'touch'})
    frozen = flow.get_attribute('data-bf-active')
    page.wait_for_timeout(1900)
    assert flow.get_attribute('data-bf-active') == frozen
    canvas.dispatch_event('pointerup', {'pointerType':'touch'})
    wait_for_condition(page, '(previous)=>document.querySelector("[data-business-flow]").dataset.bfActive!==previous', frozen, timeout=4000)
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
    blocked = []
    def unavailable(route):
        blocked.append(route.request.url)
        route.abort()
    page.route('**/*mermaid*.js*', unavailable)
    page.goto(ORIGIN + '/crm/', wait_until='networkidle')
    page.locator('[data-business-flow]').scroll_into_view_if_needed()
    for _ in range(50):
        if blocked:
            break
        page.wait_for_timeout(100)
    assert blocked
    wait_for_condition(page, '()=>document.querySelector("[data-bf-graph]").getAttribute("aria-busy")==="false"')
    assert page.locator('[data-bf-fallback]').is_visible()
    assert page.locator('[data-bf-fallback] li').count() == 5
    page.close()
    browser.close()
    assert not errors, errors

Path('reports/business-flow-validation.json').write_text(json.dumps({
    'builtDiagrams':len(coverage),'browserViews':len(routes),'autoplay':True,
    'customIcons':True,'buttons':0,'failures':[]},indent=2),'utf-8')
print(f'Mermaid grids: {len(coverage)} built diagrams, {len(routes)} bilingual views, complete automatic loop, custom icons, hover/keyboard/touch pause, resize, reduced motion and fallback passed.')
