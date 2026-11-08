import { readFile, writeFile, mkdir, access } from 'node:fs/promises';
import path from 'node:path';
import TurndownService from 'turndown';
import { gfm } from 'turndown-plugin-gfm';
import { normalizeBrandText } from './lib/brand.mjs';
const pages = JSON.parse(await readFile('reports/mdx-source.json', 'utf8'));
const markdown = new TurndownService({ headingStyle: 'atx', codeBlockStyle: 'fenced', bulletListMarker: '-' });
markdown.use(gfm);
const escapeText = markdown.escape.bind(markdown);
markdown.escape = text => escapeText(text).replaceAll('{', '\\{').replaceAll('}', '\\}');
markdown.addRule('section', { filter: 'section', replacement: (content, node) => `\n\n<Section variant=${JSON.stringify(node.getAttribute('class') || '')}${node.getAttribute('id') ? ` id=${JSON.stringify(node.getAttribute('id'))}` : ''}>\n\n${content}\n\n</Section>\n\n` });
markdown.addRule('hero', {
  filter: node => node.nodeName === 'HEADER' && (node.getAttribute('class') || '').includes('abertura'),
  replacement: content => `\n\n<Hero>\n\n${content}\n\n</Hero>\n\n`,
});
markdown.addRule('cards', {
  filter: node => (node.nodeName === 'UL' && (node.getAttribute('class') || '').includes('s-grade')) || (node.nodeName === 'DIV' && (node.getAttribute('class') || '').includes('editorial-roll-grid')),
  replacement: content => `\n\n<Cards>\n\n${content}\n\n</Cards>\n\n`,
});
markdown.addRule('card', {
  filter: node => (node.nodeName === 'LI' && (node.parentNode.getAttribute('class') || '').includes('s-grade')) || (node.nodeName === 'ARTICLE' && /(editorial-roll-card|cartao)/.test(node.getAttribute('class') || '')),
  replacement: content => `\n\n<Card>\n\n${content}\n\n</Card>\n\n`,
});
markdown.addRule('actions', {
  filter: node => node.nodeName === 'P' && (node.getAttribute('class') || '').includes('s-acoes'),
  replacement: content => `\n\n<Actions>\n\n${content}\n\n</Actions>\n\n`,
});
markdown.addRule('definition', { filter: ['dt', 'dd'], replacement: (content, node) => node.nodeName === 'DT' ? `\n\n### ${content}\n\n` : `\n\n${content}\n\n` });
markdown.addRule('pictureCaption', { filter: 'figcaption', replacement: content => `\n\n*${content}*\n\n` });
markdown.addRule('briefing', { filter: node => node.getAttribute('data-mdx-component') === 'BriefForm', replacement: () => '\n\n<BriefForm client:load />\n\n' });
markdown.addRule('embed', { filter: node => node.getAttribute('data-mdx-component') === 'Embed', replacement: (_, node) => `\n\n<Embed src=${JSON.stringify(node.getAttribute('data-src'))} title=${JSON.stringify(node.getAttribute('data-title'))} />\n\n` });
markdown.addRule('promptCard', {
  filter: node => node.nodeName === 'ARTICLE' && (node.getAttribute('class') || '').includes('prompt-card'),
  replacement: (content, node) => `\n\n<Section id=${JSON.stringify(node.getAttribute('id'))}>\n\n${content}\n\n</Section>\n\n`,
});
markdown.addRule('allCodeBlocks', {
  filter: 'pre',
  replacement: (_, node) => {
    const text = node.textContent.replace(/\n$/, '');
    const longest = Math.max(2, ...[...text.matchAll(/`+/g)].map(match => match[0].length));
    const fence = '`'.repeat(longest + 1);
    const anchor = node.getAttribute('id') ? `<span id=${JSON.stringify(node.getAttribute('id'))}></span>\n\n` : '';
    return `\n\n${anchor}${fence}\n${text}\n${fence}\n\n`;
  },
});
const imports = "import Section from '@components/mdx/Section.astro';\nimport Hero from '@components/mdx/Hero.astro';\nimport Cards from '@components/mdx/Cards.astro';\nimport Card from '@components/mdx/Card.astro';\nimport Actions from '@components/mdx/Actions.astro';\nimport BriefForm from '@components/BriefForm.jsx';\nimport Embed from '@components/mdx/Embed.astro';\n";
let written = 0;
for (const page of pages) {
  const filename = path.join('src/content/pages', page.path === '/' ? 'index.mdx' : `${page.path.slice(1)}.mdx`);
  if (!process.argv.includes('--force')) { try { await access(filename); continue; } catch {} }
  const { html, source, ...frontmatter } = page;
  let body = markdown.turndown(html).replace(/\n{3,}/g, '\n\n');
  if (page.path === '/') body = "import Home from '@components/Home.astro';\n\n<Home />";
  if (page.path === '/criar-meu-resumo') body = "# Vamos construir o próximo passo da sua empresa.\n\nConte o que você precisa. Organizamos suas informações e continuamos a conversa pelo WhatsApp.\n\n<BriefForm client:load />";
  if (!/<h1\b/i.test(html) && page.path !== '/' && page.path !== '/criar-meu-resumo') body = `# ${page.heading}\n\n${body}`;
  await mkdir(path.dirname(filename), { recursive: true });
  await writeFile(filename, normalizeBrandText(`---\n${Object.entries(frontmatter).map(([key, value]) => `${key}: ${JSON.stringify(value)}`).join('\n')}\n---\n\n${imports}\n${body}\n`));
  written++;
}
// The runtime library reads the MDX collection directly; no second index to keep in sync.
console.log(JSON.stringify({ pages: pages.length, written, preserved: pages.length - written }));
