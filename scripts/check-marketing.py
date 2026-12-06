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
        assert page.locator('h1').inner_text().replace('\n', ' ').strip() == 'Software sob medida para sua empresa.'
        direct = page.locator('.hero a[data-whatsapp-contact="project"]').first
        href = direct.get_attribute('href')
        assert urlparse(href).netloc == 'wa.me'
        assert 'software sob medida' in parse_qs(urlparse(href).query)['text'][0]
        assert page.locator('header .header-contact').is_visible()
        assert page.locator('header .header-contact').bounding_box()['y'] < 100
        assert direct.bounding_box()['y'] + direct.bounding_box()['height'] <= 900
        page.screenshot(path=f'reports/design/marketing-home-{width}.png')
        with context.expect_page() as popup:
            direct.click()
        popup.value.wait_for_load_state()
        assert popup.value.url.startswith('https://wa.me/5517997811471')
        popup.value.close()
        assert not page.evaluate('document.documentElement.scrollWidth > innerWidth')
        page.goto(origin + '/criar-meu-resumo/?interesse=crm', wait_until='networkidle')
        wait_for_condition(page, 'document.querySelector("select[name=solution]").value === "crm"')
        page.locator('[name=name]').fill('Pessoa Teste')
        page.locator('[name=company]').fill('Empresa Teste')
        assert page.locator('form :required').count() == 3
        # Simulate a blocked popup: the native fallback link must still work.
        page.evaluate('window.open = () => null')
        page.get_by_role('button', name='Solicitar meu protótipo grátis').click()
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
        page.locator('.prototype-optional summary').click()
        page.locator('[name=email]').fill('invalido')
        page.get_by_role('button', name='Solicitar meu protótipo grátis').click()
        assert page.locator('.form-follow-up').count() == 0
        assert not page.locator('[name=email]').evaluate('(el) => el.validity.valid')
        page.goto(origin + '/criar-meu-resumo/?solucao=erp&utm_source=teste', wait_until='networkidle')
        wait_for_condition(page, 'document.querySelector("select[name=solution]").value === "erp"')
        assert page.locator('.prototype-context').is_visible()
        assert not page.locator('.prototype-optional').evaluate('(el) => el.open')
        page.locator('.prototype-optional summary').click()
        page.locator('[name=reference]').fill('https://example.com/')
        page.locator('[name=name]').fill('Pessoa Teste')
        page.locator('[name=company]').fill('Empresa Teste')
        page.evaluate('window.open = () => null')
        page.get_by_role('button', name='Solicitar meu protótipo grátis').click()
        message = parse_qs(urlparse(page.get_by_role('link', name='Abrir WhatsApp', exact=True).get_attribute('href')).query)['text'][0]
        assert 'utm_source=teste' in message and 'https://example.com/' in message and 'ERP e gestão' in message
    for slug, resource, topic in [
        ('o-que-e-crm-cadastro-de-clientes-que-trabalha', '/crm/', 'crm'),
        ('whatsapp-clonado-como-evitar-e-o-que-fazer', '/servicos/', 'orientacao'),
    ]:
        page.goto(origin + '/blog/' + slug + '/', wait_until='networkidle')
        cta = page.locator('.article-cta')
        assert cta.locator(f'a[href="{resource}"]').count() == 1
        assert cta.locator('a[data-whatsapp-contact="project"]').count() == 1
        if topic == 'crm':
            assert 'CRM' in parse_qs(urlparse(cta.locator('a[data-whatsapp-contact]').get_attribute('href')).query)['text'][0]
    for path, phrase in [
        ('/parceiros/', 'agência ou consultoria'),
        ('/en/partners/', 'agency or consultancy'),
        ('/solucoes/software-sob-medida/', 'software sob medida'),
        ('/en/solutions/custom-software/', 'custom software'),
    ]:
        page.goto(origin + path, wait_until='networkidle')
        direct = page.locator('main a[data-whatsapp-contact]').first
        assert phrase.casefold() in parse_qs(urlparse(direct.get_attribute('href')).query)['text'][0].casefold(), path
        assert not page.evaluate('document.documentElement.scrollWidth > innerWidth')
    page.goto(origin + '/crm/', wait_until='networkidle')
    assert page.locator('.content-actions a[href*="wa.me"]').count() > 0
    assert page.locator('.content-actions a[href*="criar-meu-resumo"]').count() == 0
    for width in [320, 1024, 1250]:
        page.set_viewport_size({'width': width, 'height': 900})
        for path in ['/', '/en/']:
            page.goto(origin + path, wait_until='networkidle')
            assert page.locator('header .header-contact').is_visible()
            assert not page.evaluate('document.documentElement.scrollWidth > innerWidth'), (width, path)
            page.screenshot(path=f'reports/design/marketing-home-{path.strip("/") or "pt"}-{width}.png')
    native = browser.new_context(java_script_enabled=False)
    native_page = native.new_page()
    use_built_site(native_page, origin)
    native_page.goto(origin + '/', wait_until='networkidle')
    assert native_page.locator('.hero a[href^="https://wa.me/"]').count() == 2
    native.close()
    assert not errors, errors
    browser.close()
Path('reports/marketing-browser.json').write_text(json.dumps({'passed': True, 'widths': [390, 768, 1440], 'errors': errors}, indent=2))
print('Marketing: briefing, fallback, clipboard, validation and contextual links passed.')
