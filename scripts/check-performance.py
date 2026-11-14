"""Check the home page's JS budget and navigation in the compiled artifact."""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
from browser_site import use_built_site

origin = os.environ.get('DESIGN_ORIGIN', 'http://127.0.0.1:3000')
results = []
with sync_playwright() as p:
    browser = p.chromium.launch()
    for route, language, menu, dialog_name in [
        ('/', 'pt-BR', 'Abrir menu', 'Navegação'),
        ('/en/', 'en-US', 'Open menu', 'Navigation'),
    ]:
        # Keep the workflow below the viewport and its 200px lazy-load margin.
        page = browser.new_page(locale=language, viewport={'width': 390, 'height': 600})
        use_built_site(page, origin)
        scripts, errors = [], []
        page.on('response', lambda response: scripts.append(response) if '/_astro/' in response.url and response.url.endswith('.js') else None)
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.goto(origin + route, wait_until='networkidle')
        assert page.locator('[data-consent-preferences]').count() == 0, 'Cookie notices must not be rendered'
        total = sum(len(response.body()) for response in scripts)
        assert total < 50_000, f'{route}: initial JavaScript {total:,} bytes exceeds the 50 KB budget'
        trigger = page.get_by_role('button', name=menu, exact=True)
        trigger.click()
        dialog = page.get_by_role('dialog', name=dialog_name, exact=True)
        assert dialog.is_visible()
        assert trigger.get_attribute('aria-expanded') == 'true'
        assert dialog.locator('a[href="/crm/"],a[href="/en/crm/"]').count() == 1
        page.keyboard.press('Shift+Tab')
        assert dialog.evaluate('(el) => document.activeElement === [...el.querySelectorAll("a[href],button")].at(-1)')
        page.keyboard.press('Tab')
        assert dialog.evaluate('(el) => document.activeElement === el.querySelector("button")')
        page.keyboard.press('Shift+Tab')
        page.keyboard.press('Escape')
        assert not dialog.is_visible()
        assert trigger.evaluate('(el) => el === document.activeElement')
        trigger.click()
        assert dialog.evaluate('(el) => el.scrollTop') == 0, 'Reopening must reveal the focused first control'
        page.mouse.click(2, 2)
        assert not dialog.is_visible()
        assert page.evaluate('document.body.style.overflow') == ''
        assert not errors, errors
        results.append({'route': route, 'initialJavaScriptBytes': total, 'navigationPassed': True})
        page.close()
    browser.close()
Path('reports/performance-validation.json').write_text(json.dumps(results, indent=2), encoding='utf-8')
print(json.dumps(results, indent=2))
