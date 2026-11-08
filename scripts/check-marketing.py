"""Verify contextual CTAs and briefing recovery without sending messages."""
import json
import os
from pathlib import Path
from urllib.parse import urlparse, parse_qs
from playwright.sync_api import sync_playwright
from browser_site import use_built_site, wait_for_condition

origin = os.environ.get('DESIGN_ORIGIN', 'http://127.0.0.1:3000')
errors = []
with sync_playwright() as p:
    browser = p.chromium.launch()
    context = browser.new_context(permissions=['clipboard-read', 'clipboard-write'])
    context.route('https://wa.me/**', lambda route: route.fulfill(body='WhatsApp intercepted'))
    page = context.new_page()
    use_built_site(page, origin)
    page.on('pageerror', lambda error: errors.append(str(error)))
    for width in [390, 768, 1440]:
        page.set_viewport_size({'width': width, 'height': 900})
        page.goto(origin + '/', wait_until='networkidle')
        assert page.locator('h1').inner_text().replace('\n', ' ').strip() == 'Sua empresa tem muito para mostrar.'
        assert page.get_by_role('link', name='Descrever meu projeto').first.get_attribute('href') == '/criar-meu-resumo/'
        assert not page.evaluate('document.documentElement.scrollWidth > innerWidth')
        page.goto(origin + '/criar-meu-resumo/?interesse=crm', wait_until='networkidle')
        wait_for_condition(page, 'document.querySelector("select[name=solution]").value === "crm"')
        page.locator('[name=name]').fill('Pessoa Teste')
        page.locator('[name=company]').fill('Empresa Teste')
        assert page.locator('form :required').count() == 3
        # Simulate a blocked popup: the native fallback link must still work.
        page.evaluate('window.open = () => null')
        page.get_by_role('button', name='Continuar pelo WhatsApp').click()
        fallback = page.get_by_role('link', name='Abrir WhatsApp', exact=True)
        fallback.wait_for()
        text = parse_qs(urlparse(fallback.get_attribute('href')).query)['text'][0]
        assert 'CRM e atendimento' in text and 'Empresa Teste' in text
        assert all(term not in text for term in ['undefined', 'null', 'E-mail:'])
        page.get_by_text('Revisar resumo', exact=True).click()
        assert page.locator('.form-preview pre').inner_text() == text
        page.get_by_role('button', name='Copiar resumo').click()
        page.get_by_text('Resumo copiado.', exact=True).wait_for()
        copied = page.evaluate('navigator.clipboard.readText()')
        assert copied.replace('\r\n', '\n') == text
        with context.expect_page() as popup:
            fallback.click()
        popup.value.wait_for_load_state()
        assert popup.value.url.startswith('https://wa.me/')
        popup.value.close()
        assert not page.evaluate('document.documentElement.scrollWidth > innerWidth')
        page.screenshot(path=f'reports/design/marketing-brief-{width}.png', full_page=True)
        page.locator('[name=company]').fill('Empresa atualizada')
        assert page.locator('.form-follow-up').count() == 0
        page.locator('[name=email]').fill('invalido')
        page.get_by_role('button', name='Continuar pelo WhatsApp').click()
        assert page.locator('.form-follow-up').count() == 0
        assert not page.locator('[name=email]').evaluate('(el) => el.validity.valid')
    for slug, resource, topic in [
        ('o-que-e-crm-cadastro-de-clientes-que-trabalha', '/crm/', 'crm'),
        ('whatsapp-clonado-como-evitar-e-o-que-fazer', '/servicos/', 'orientacao'),
    ]:
        page.goto(origin + '/blog/' + slug + '/', wait_until='networkidle')
        cta = page.locator('.article-cta')
        assert cta.locator(f'a[href="{resource}"]').count() == 1
        assert cta.locator(f'a[href="/criar-meu-resumo/?interesse={topic}"]').count() == 1
    assert not errors, errors
    browser.close()
Path('reports/marketing-browser.json').write_text(json.dumps({'passed': True, 'widths': [390, 768, 1440], 'errors': errors}, indent=2))
print('Marketing: briefing, fallback, clipboard, validation and contextual links passed.')
