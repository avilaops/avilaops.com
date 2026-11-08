"""Exercise the real Mermaid integration, responsive layout and fallbacks."""
import os
from pathlib import Path
from urllib.parse import unquote, urlparse
from playwright.sync_api import sync_playwright
from browser_site import use_built_site, wait_for_condition

ORIGIN = os.environ.get('DESIGN_ORIGIN', 'http://localhost:3000').rstrip('/')
CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'"


def setup(page):
    use_built_site(page, ORIGIN)
    if os.environ.get('DESIGN_STATIC_DIST') == '1':
        root = Path('dist').resolve()
        def document(route):
            if route.request.resource_type != 'document':
                route.fallback()
                return
            target = (root / unquote(urlparse(route.request.url).path).lstrip('/')).resolve()
            assert target.is_relative_to(root)
            if target.is_dir():
                target /= 'index.html'
            route.fulfill(path=str(target), content_type='text/html; charset=utf-8', headers={'Content-Security-Policy': CSP})
        page.route(ORIGIN + '/**', document)


with sync_playwright() as p:
    browser = p.chromium.launch()
    errors = []
    checked = 0
    for language, route in [('pt', '/exemplo-landing/'), ('en', '/en/exemplo-landing/')]:
        for width in [320, 390, 768, 1440]:
            page = browser.new_page(viewport={'width': width, 'height': 960})
            setup(page)
            page.on('pageerror', lambda error: errors.append(str(error)))
            page.goto(ORIGIN + route, wait_until='networkidle')
            page.locator('[data-flow-diagram] svg').wait_for(timeout=45000)
            assert page.locator('main h1').count() == 1
            assert page.locator('meta[name="robots"]').get_attribute('content') == 'noindex, follow'
            for flow in ['orders', 'support', 'sales']:
                button = page.locator(f'[data-flow-choice="{flow}"]')
                button.click()
                wait_for_condition(page, '(key)=>document.querySelector(`[data-flow-choice="${key}"]`).getAttribute("aria-pressed")==="true"', flow)
                assert page.locator('[data-flow-diagram] svg').count() == 1
                assert page.locator('[data-flow-diagram] .node').count() == 5
                assert button.evaluate('(el)=>el===document.activeElement')
            assert not page.evaluate('document.documentElement.scrollWidth > innerWidth'), (language, width)
            for element in page.locator('[data-reveal]').all():
                element.scroll_into_view_if_needed()
                wait_for_condition(page, '(el)=>getComputedStyle(el).opacity === "1"', element.element_handle())
            if language == 'pt' and width in [390, 1440]:
                page.evaluate('scrollTo({top:0,behavior:"instant"})')
                page.screenshot(path=f'reports/landing-example-{width}.png', full_page=True)
            if width == 390:
                page.locator('[data-flow-choice="orders"]').focus()
                page.keyboard.press('Enter')
                wait_for_condition(page, '()=>document.querySelector("[data-flow-choice=orders]").getAttribute("aria-pressed")==="true"')
                page.locator('.cl-flow-code summary').click()
                assert 'flowchart TD' in page.locator('[data-flow-source]').inner_text()
                assert page.locator('[data-flow-source]').is_visible()
            checked += 1
            page.close()

    page = browser.new_page(reduced_motion='reduce', viewport={'width':390, 'height':844})
    setup(page)
    page.goto(ORIGIN + '/exemplo-landing/', wait_until='networkidle')
    page.locator('[data-flow-diagram] svg').wait_for()
    assert page.locator('.cl-workspace').evaluate('(el)=>getComputedStyle(el).animationName') == 'none'
    assert page.locator('.cl-feature').first.evaluate('(el)=>getComputedStyle(el).opacity') == '1'
    page.close()

    page = browser.new_page(java_script_enabled=False, viewport={'width':390, 'height':844})
    setup(page)
    page.goto(ORIGIN + '/exemplo-landing/', wait_until='networkidle')
    assert page.locator('[data-flow-fallback]').is_visible()
    assert page.locator('[data-flow-fallback] li').count() == 5
    assert page.locator('.cl-feature').first.evaluate('(el)=>getComputedStyle(el).opacity') == '1'
    assert page.locator('.cl-cta a').get_attribute('href').startswith('/criar-meu-resumo/')
    page.close()

    page = browser.new_page()
    setup(page)
    page.route('**/*mermaid*.js*', lambda route: route.abort())
    page.goto(ORIGIN + '/exemplo-landing/', wait_until='networkidle')
    page.locator('[data-flow-choice="orders"]').wait_for(state='visible')
    page.locator('[data-flow-choice="orders"]').click()
    wait_for_condition(page, '()=>document.querySelector("[data-flow-choice=orders]").getAttribute("aria-pressed")==="true"')
    assert page.locator('[data-flow-fallback]').is_visible()
    assert 'E-Commerce' in page.locator('[data-flow-fallback]').inner_text()
    page.close()
    browser.close()
    assert not errors, errors
    print(f'Landing example: {checked} bilingual responsive views, 24 workflow switches, keyboard, reduced motion, no-JS and unavailable-Mermaid fallbacks passed.')
