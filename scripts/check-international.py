"""Check production additions in the refactored static artifact."""
import json
import os
from pathlib import Path
import xml.etree.ElementTree as ET
from playwright.sync_api import sync_playwright
from browser_site import use_built_site, wait_for_condition

origin = os.environ.get('DESIGN_ORIGIN', 'http://127.0.0.1:3000')
errors = []
with sync_playwright() as p:
    browser = p.chromium.launch()
    context = browser.new_context(locale='en-US')
    page = context.new_page()
    use_built_site(page, origin)
    page.on('pageerror', lambda error: errors.append(str(error)))
    for width in [320, 390, 768, 1024, 1440]:
        page.set_viewport_size({'width': width, 'height': 900})
        for path, lang, counterpart in [('/en/', 'en-US', '/'), ('/marca/', 'pt-BR', '/en/brand/'), ('/en/brand/', 'en-US', '/marca/')]:
            page.goto(origin + path, wait_until='networkidle')
            assert page.locator('html').get_attribute('lang') == lang
            assert page.locator('main h1').count() == 1
            assert page.locator('link[rel=canonical]').get_attribute('href') == 'https://avilaops.com' + path
            assert page.locator('link[hreflang]').count() == 3
            assert page.locator('header .language-link').get_attribute('href') == counterpart
            assert not page.evaluate('document.documentElement.scrollWidth > innerWidth'), (width, path)
            assert not page.locator('main img').evaluate_all('(images) => images.some(img => !img.complete || !img.naturalWidth)')
            if lang == 'en-US':
                assert page.get_by_role('link', name='Skip to content').count() == 1
                assert page.locator('meta[property="og:locale"]').get_attribute('content') == 'en_US'
            page.screenshot(path=f'reports/design/international-{path.strip("/").replace("/", "-")}-{width}.png')
    page.goto(origin + '/', wait_until='networkidle')
    suggestion = page.get_by_role('complementary', name='Language suggestion')
    suggestion.wait_for()
    assert page.url == origin + '/'
    page.evaluate('window.scrollTo(0, 650)')
    wait_for_condition(page, 'document.querySelector(".site-header").classList.contains("is-scrolled")')
    box = suggestion.bounding_box()
    assert box['y'] > 100 and box['y'] + box['height'] <= 900
    page.get_by_role('button', name='Dismiss language suggestion').click()
    page.reload(wait_until='networkidle')
    assert page.locator('.language-suggestion').count() == 0
    assert 'avila-language-choice=pt-BR' in page.evaluate('document.cookie')
    page.goto(origin + '/marca/', wait_until='networkidle')
    page.locator('header .language-link').click()
    page.wait_for_url('**/en/brand/')
    assert 'avila-language-choice=en-US' in page.evaluate('document.cookie')
    # Existing production localStorage preference is still respected.
    context.clear_cookies()
    page.evaluate("localStorage.setItem('avila-language-choice', 'pt')")
    page.goto(origin + '/', wait_until='networkidle')
    assert page.locator('.language-suggestion').count() == 0
    page.goto(origin + '/crm/', wait_until='networkidle')
    assert page.locator('link[hreflang]').count() == 3
    assert page.locator('header .language-link').get_attribute('href') == '/en/crm/'
    page.locator('header .language-link').click()
    page.wait_for_url('**/en/crm/')
    assert page.locator('main h1').inner_text() == 'Bring your company closer to every customer.'
    # Storage restrictions must not break the links or trigger redirects.
    restricted = browser.new_context(locale='en-US')
    restricted.add_init_script("Object.defineProperty(window, 'localStorage', {get() {throw new Error('blocked')}})")
    blocked = restricted.new_page()
    use_built_site(blocked, origin)
    blocked.on('pageerror', lambda error: errors.append(str(error)))
    blocked.goto(origin + '/marca/', wait_until='networkidle')
    blocked.locator('header .language-link').click()
    blocked.wait_for_url('**/en/brand/')
    nojs = browser.new_context(java_script_enabled=False)
    plain = nojs.new_page()
    use_built_site(plain, origin)
    plain.goto(origin + '/en/brand/')
    assert plain.locator('header .language-link').get_attribute('href') == '/marca/'
    assert plain.locator('a[download]').get_attribute('href') == '/avila-ops-logo.webp'
    assert not errors, errors
    browser.close()

sitemaps = [ET.parse(file) for file in Path('dist').glob('sitemap*.xml')]
urls = {element.text for sitemap in sitemaps if sitemap.getroot().tag.endswith('urlset') for element in sitemap.findall('.//{http://www.sitemaps.org/schemas/sitemap/0.9}loc')}
assert all('https://avilaops.com' + path in urls for path in ['/en/', '/marca/', '/en/brand/'])
assert not any('/us/demo/' in url for url in urls)
assert any(sitemap.findall('.//{http://www.w3.org/1999/xhtml}link') for sitemap in sitemaps)
assert Path('static/avila-ops-logo.webp').read_bytes() == Path('reports/international-source/avila-ops-logo.webp').read_bytes()
Path('reports/international-validation.json').write_text(json.dumps({'passed': True, 'responsiveChecks': 15, 'browserErrors': errors, 'logoPreserved': True}, indent=2))
print('International integration: 15 responsive checks, language preferences, fallback, SEO and original logo passed.')
