"""Functional checks for reading navigation and shareable library state."""
import json
import os
from pathlib import Path
from urllib.parse import urlparse, parse_qs
from playwright.sync_api import sync_playwright
from browser_site import use_built_site, wait_for_condition

origin = os.environ.get('DESIGN_ORIGIN', 'http://127.0.0.1:3000')
output = Path('reports/design')
output.mkdir(exist_ok=True, parents=True)
checks, errors = [], []
with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page()
    use_built_site(page, origin)
    page.on('pageerror', lambda error: errors.append(str(error)))
    def click_fixed(locator):
        # Use a real pointer click: automatic scroll-into-view can move a sticky target.
        box = locator.bounding_box()
        assert box and box['y'] >= 0 and box['y'] + box['height'] <= page.viewport_size['height']
        page.mouse.click(box['x'] + box['width'] / 2, box['y'] + box['height'] / 2)
    for width in [390, 1440]:
        page.set_viewport_size({'width': width, 'height': 900})
        page.goto(origin + '/blog/abertura-caiu-o-que-investigar/', wait_until='networkidle')
        toc = page.locator('.mobile-toc')
        if width == 390:
            assert toc.is_visible()
            toc.locator('summary').click()
            page.screenshot(path=str(output / 'reading-toc-390.png'))
            href = toc.locator('nav a').first.get_attribute('href')
            toc.locator('nav a').first.click()
            assert not toc.evaluate('(el) => el.open')
            wait_for_condition(page, '''id => {
                const target = document.getElementById(id);
                const top = target.getBoundingClientRect().top;
                const bottom = document.querySelector('.site-header').getBoundingClientRect().bottom;
                const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
                const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
                return top >= bottom && Math.abs(top - padding - margin) < 2;
            }''', arg=href[1:])
        else:
            assert not toc.is_visible()
            page.evaluate('''() => {
                const box = document.querySelector('.reading-content').getBoundingClientRect();
                window.scrollTo(0, box.top + scrollY + box.height - innerHeight);
            }''')
            wait_for_condition(page, 'document.querySelector(".reading-progress").value >= 95')
        assert abs(page.locator('.site-header').bounding_box()['y']) <= 1
        assert page.locator('.site-header').evaluate('(el) => el.classList.contains("is-scrolled")')
        assert page.locator('.reading-progress').evaluate('(el) => el.value > 0')
        assert page.get_by_role('link', name='Voltar ao início do artigo').is_visible()
        page.screenshot(path=str(output / f'reading-progress-{width}.png'))
        if width == 390:
            previous_scroll = page.evaluate('window.scrollY')
            click_fixed(page.get_by_role('button', name='Abrir menu'))
            dialog = page.get_by_role('dialog', name='Navegação')
            page.keyboard.press('Shift+Tab')
            assert dialog.evaluate('(el) => document.activeElement === [...el.querySelectorAll("a[href],button")].at(-1)')
            page.keyboard.press('Tab')
            assert dialog.get_by_role('button', name='Voltar', exact=True).evaluate('(el) => el === document.activeElement')
            page.keyboard.press('Escape')
            assert abs(page.evaluate('window.scrollY') - previous_scroll) < 3
        click_fixed(page.get_by_role('link', name='Voltar ao início do artigo'))
        wait_for_condition(page, 'window.scrollY < 150')
        assert not page.evaluate('document.documentElement.scrollWidth > innerWidth')
        checks.append(f'Reading navigation at {width}px')

    page.set_viewport_size({'width': 760, 'height': 920})
    page.goto(origin + '/blog/?q=whatsapp&tema=Vendas&mostrar=24&utm_source=teste', wait_until='networkidle')
    search = page.get_by_role('searchbox', name='Buscar na biblioteca')
    wait_for_condition(page, 'document.getElementById("content-search").value === "whatsapp"')
    assert page.get_by_role('button', name='Vendas', exact=True).get_attribute('aria-pressed') == 'true'
    assert 0 < page.locator('.resource-card').count() <= 24
    page.get_by_role('button', name='Limpar filtros', exact=True).click()
    assert search.input_value() == ''
    assert parse_qs(urlparse(page.url).query) == {'utm_source': ['teste']}
    assert search.evaluate('(el) => el === document.activeElement')
    search.fill('whatsapp')
    page.get_by_role('button', name='Vendas', exact=True).click()
    assert parse_qs(urlparse(page.url).query)['tema'] == ['Vendas']
    page.go_back()
    wait_for_condition(page, 'document.querySelector(".category-filters button[aria-pressed=true]").textContent.startsWith("Todos")')
    assert search.input_value() == 'whatsapp'
    page.go_forward()
    wait_for_condition(page, 'document.querySelector(".category-filters button[aria-pressed=true]").textContent.startsWith("Vendas")')
    page.reload(wait_until='networkidle')
    assert search.input_value() == 'whatsapp'
    assert page.get_by_role('button', name='Vendas', exact=True).get_attribute('aria-pressed') == 'true'
    page.get_by_role('button', name='Limpar filtros', exact=True).click()
    page.get_by_role('button', name='Explorar mais guias').click()
    assert page.locator('.resource-card').count() == 24
    assert parse_qs(urlparse(page.url).query)['mostrar'] == ['24']
    page.reload(wait_until='networkidle')
    wait_for_condition(page, 'document.querySelectorAll(".resource-card").length === 24')
    search.fill('atendimento whatsapp')
    assert page.locator('.resource-card').count() > 0
    page.screenshot(path=str(output / 'library-shared-search-760.png'), full_page=True)
    search.fill('zzzzzznenhumguia')
    assert page.get_by_text('Vamos tentar por outro caminho?').is_visible()
    page.get_by_role('button', name='Mostrar todos os guias').click()
    assert page.locator('.resource-card').count() == 12
    assert not errors, errors
    checks.append('Library shared links, category history, reload, pagination, multiword search and clear state')
    browser.close()

report = {'checks': checks, 'browserErrors': errors, 'passed': True}
Path('reports/reading-search-validation.json').write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
print(json.dumps(report, ensure_ascii=False, indent=2))
