"""Browser regression checks for the local redesign; Python Playwright required."""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
from browser_site import use_built_site, wait_for_condition

origin = os.environ.get('DESIGN_ORIGIN', 'http://127.0.0.1:3000')
output = Path('reports/design')
output.mkdir(parents=True, exist_ok=True)
results = []
with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page()
    use_built_site(page, origin)
    for width in [390, 768, 1440]:
        page.set_viewport_size({'width': width, 'height': 960})
        for route in ['/', '/servicos/', '/blog/', '/contato/', '/crm/', '/blog/abertura-caiu-o-que-investigar/', '/blog/pagina/2/', '/guias/ia/prompts-para-ia/']:
            response = page.goto(origin + route, wait_until='networkidle', timeout=90000)
            page.locator('img').evaluate_all("imgs => imgs.forEach(i => i.loading = 'eager')")
            wait_for_condition(page, 'Array.from(document.images).every(i => i.complete)')
            data = page.evaluate('''() => ({
                overflow: document.documentElement.scrollWidth > innerWidth,
                brokenImages: Array.from(document.images).filter(i => !i.naturalWidth).map(i => i.currentSrc),
                title: document.title,
                headingWidth: document.querySelector('h1')?.getBoundingClientRect().width
            })''')
            data.update(width=width, route=route, status=response.status)
            results.append(data)
            if route == '/':
                page.screenshot(path=str(output / f'home-{width}.png'), full_page=True)
                if width == 768:
                    page.screenshot(path=str(output / 'home-reference-viewport.png'))
            if route == '/blog/abertura-caiu-o-que-investigar/' and width in [390, 1440]:
                page.set_viewport_size({'width': width, 'height': 844 if width == 390 else 960})
                page.screenshot(path=str(output / f'article-{width}.png'))
                page.set_viewport_size({'width': width, 'height': 960})
            if route == '/contato/' and width == 390:
                page.set_viewport_size({'width': 390, 'height': 844})
                page.screenshot(path=str(output / 'contact-390.png'))
                page.set_viewport_size({'width': width, 'height': 960})
    page.set_viewport_size({'width': 768, 'height': 960})
    page.goto(origin, wait_until='networkidle')
    toggle = page.get_by_role('button', name='Abrir menu', exact=True)
    menu_ok = False
    if toggle.count():
        toggle.click()
        panel = page.get_by_role('dialog', name='Navegação')
        menu_ok = panel.is_visible()
        page.screenshot(path=str(output / 'menu-768.png'))
        page.keyboard.press('Escape')
        menu_ok = menu_ok and not panel.is_visible() and toggle.evaluate('(e) => e === document.activeElement')
        toggle.click()
        page.get_by_role('dialog').get_by_role('link', name='CRM', exact=True).click()
        page.wait_for_url('**/crm/')
        menu_ok = menu_ok and '/crm/' in page.url
    page.goto(origin + '/blog/', wait_until='networkidle')
    search = page.get_by_role('searchbox', name='Buscar na biblioteca')
    search.fill('whatsapp')
    page.wait_for_timeout(150)
    search_ok = page.locator('.resource-card').count() > 0 and 'whatsapp' in page.locator('.resource-card').first.inner_text().lower()
    search.fill('zzzzzzzzsemresultado')
    search_ok = search_ok and page.get_by_text('Vamos tentar por outro caminho?').is_visible()
    page.get_by_role('button', name='Mostrar todos os guias').click()
    search_ok = search_ok and page.locator('.resource-card').count() == 12
    page.get_by_role('button', name='Explorar mais guias').click()
    search_ok = search_ok and page.locator('.resource-card').count() == 24
    page.screenshot(path=str(output / 'library-768.png'), full_page=True)
    page.goto(origin + '/guias/ia/prompts-para-ia/', wait_until='networkidle')
    copy_ok = page.get_by_role('button', name='Copiar', exact=True).count() == 7
    anchors_ok = page.locator('#efeito-vazio-cromatico').count() == 1 and page.locator('#poster-de-perfil-grafico').count() == 1
    if copy_ok:
        page.context.grant_permissions(['clipboard-read', 'clipboard-write'], origin=origin)
        page.get_by_role('button', name='Copiar', exact=True).first.click()
        page.get_by_role('button', name='Copiado!', exact=True).wait_for()
        copy_ok = 'edição de moda surreal premium' in page.evaluate('navigator.clipboard.readText()')
    page.goto(origin + '/criar-meu-resumo/', wait_until='networkidle')
    page.get_by_label('Seu nome').fill('Teste de validação')
    page.get_by_label('Empresa', exact=True).fill('Empresa de teste')
    page.locator('.prototype-optional summary').click()
    page.get_by_label('E-mail profissional').fill('teste@example.com')
    page.get_by_label('Como podemos ajudar?').select_option(label='Automação e integrações')
    page.get_by_label('Conte um pouco sobre a sua ideia').fill('Teste local da navegação. Nenhuma mensagem enviada.')
    page.context.route('https://wa.me/**', lambda route: route.fulfill(status=200, body='Preview intercepted locally'))
    with page.expect_popup() as popup_info:
        page.get_by_role('button', name='Solicitar meu protótipo grátis').click()
    popup = popup_info.value
    popup.wait_for_load_state()
    form_ok = 'wa.me/5517997811471?text=' in popup.url and 'Empresa%20de%20teste' in popup.url
    popup.close()
    page.set_viewport_size({'width': 751, 'height': 852})
    page.goto(origin, wait_until='networkidle')
    page.screenshot(path=str(output / 'home-reference-751.png'))
    browser.close()
report = {'pages': results, 'menuKeyboardAndNavigation': menu_ok, 'librarySearchAndPagination': search_ok, 'briefingLocalPopup': form_ok, 'promptCopy': copy_ok, 'historicalAnchors': anchors_ok}
(output / 'checks.json').write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
failures = [r for r in results if r['overflow'] or r['brokenImages'] or r['status'] != 200 or (r['route'] == '/' and r['headingWidth'] < 280)]
print(json.dumps({'checks': len(results), 'failures': failures, 'menuPassed': menu_ok, 'searchPassed': search_ok, 'formPassed': form_ok, 'promptCopyPassed': copy_ok, 'anchorsPassed': anchors_ok}, ensure_ascii=False, indent=2))
raise SystemExit(1 if failures or not all([menu_ok, search_ok, form_ok, copy_ok, anchors_ok]) else 0)
