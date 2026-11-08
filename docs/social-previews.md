# Capas de compartilhamento

As capas desta atualização usam fotos editoriais geradas por IA e a identidade
visual da Avila, com o símbolo original e tipografia Manrope. Os cenários são
ilustrativos. A foto do autor é a fotografia original, preservada do site.

As páginas equivalentes compartilham a foto temática, com uma capa própria por
idioma e título. As fotos ficam em `static/media/previews/`; as capas JPEG de
1200 × 630 ficam em `static/og/brand-2026/`.

`image` contém a foto editorial. `socialImage` contém a capa com marca e título,
usada nos metadados Open Graph e Twitter. Sem `socialImage`, permanece o fallback
para `image`. Assim, os textos da capa não viram texto sobreposto nas imagens
editoriais do site. As imagens existentes dos artigos permanecem preservadas.

O inventário em `config/social-previews.json` registra as 68 páginas que estavam
sem imagem, incluindo seis sem o campo cadastrado e as duas novas páginas do n8n,
e a atualização de outras 26
páginas principais, incluindo início, produtos,
serviços, segmentos, comparativos e marca, nos dois idiomas.

Para reconstruir as capas com as mesmas fotos:

```powershell
python scripts/generate-social-previews.py
npm run build
python scripts/check-social-previews.py
```

O gerador usa Chromium via Playwright e a fonte instalada pelo npm. Ele verifica
que os títulos cabem e reutiliza o manifesto para reconstruir todas as capas.
O verificador confere cobertura, arquivos, dimensões e metadados do build.
